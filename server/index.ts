import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { ZodError } from "zod";
import { validateOrganizationEmail } from "../lib/auth";
import { createProject, findOwnedProject } from "../lib/database";
import { extractClaims } from "../lib/services/llm-gateway";
import { queueIsolatedRun } from "../lib/services/isolated-runner";
import {
  analysisSchema,
  intakeSchema,
  isApprovedSourceUrl,
  runSchema
} from "../lib/validation";

const port = parsePort(process.env.PORT);
const distDirectory = fileURLToPath(new URL("../dist", import.meta.url));
const maximumBodyBytes = 60_000;
const securityHeaders = {
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
} as const;

const mimeTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon"
};

createServer(async (request, response) => {
  const correlationId = randomUUID();
  try {
    const method = request.method ?? "GET";
    const requestUrl = new URL(request.url ?? "/", "http://localhost");

    if (method === "GET" && requestUrl.pathname === "/health") {
      return sendJson(response, 200, { status: "ok" }, { "Cache-Control": "no-store" });
    }

    const user = authenticatedUser(request);
    if (!user) {
      return requestUrl.pathname.startsWith("/api/")
        ? sendJson(response, 401, { error: "Authentication required", correlationId })
        : sendText(response, 401, "Authentication required");
    }

    if (method === "POST" && requestUrl.pathname === "/api/projects") {
      const input = intakeSchema.parse(await readJsonBody(request));
      if (
        !isApprovedSourceUrl(input.paperUrl) ||
        !isApprovedSourceUrl(input.repositoryUrl)
      ) {
        return sendJson(response, 400, {
          error: "Paper and repository URLs must use an approved HTTPS host",
          correlationId
        });
      }
      const project = await createProject({
        ...input,
        id: `rgp_${randomUUID().replaceAll("-", "").slice(0, 12)}`,
        ownerEmail: user
      });
      return sendJson(response, 201, { project, correlationId });
    }

    if (method === "POST" && requestUrl.pathname === "/api/analyze") {
      const input = analysisSchema.parse(await readJsonBody(request));
      const project = await findOwnedProject(input.projectId, user);
      if (!project) {
        return sendJson(response, 404, { error: "Project not found", correlationId });
      }
      const result = await extractClaims(input.paperText);
      return sendJson(response, 200, { ...result, correlationId });
    }

    if (method === "POST" && requestUrl.pathname === "/api/runs") {
      const input = runSchema.parse(await readJsonBody(request));
      const project = await findOwnedProject(input.projectId, user);
      if (!project) {
        return sendJson(response, 404, { error: "Project not found", correlationId });
      }
      const job = await queueIsolatedRun({ ...input, requestedBy: user });
      return sendJson(response, 202, { job, correlationId });
    }

    if (requestUrl.pathname.startsWith("/api/")) {
      return sendJson(response, 404, { error: "Not found", correlationId });
    }
    if (method !== "GET" && method !== "HEAD") {
      return sendJson(response, 405, { error: "Method not allowed", correlationId });
    }
    return serveApplication(requestUrl.pathname, user, response, method === "HEAD");
  } catch (error) {
    if (error instanceof PayloadTooLargeError) {
      return sendJson(response, 413, { error: "Request body is too large", correlationId });
    }
    if (error instanceof SyntaxError || error instanceof ZodError) {
      return sendJson(response, 400, {
        error: "Invalid request",
        fields: error instanceof ZodError ? error.flatten().fieldErrors : undefined,
        correlationId
      });
    }
    console.error("Request failed", {
      correlationId,
      error: error instanceof Error ? error.name : "UnknownError"
    });
    return sendJson(response, 500, {
      error: "The request could not be completed",
      correlationId
    });
  }
}).listen(port, "0.0.0.0", () => {
  console.log(`Replication Grid listening on port ${port}`);
});

function parsePort(value: string | undefined): number {
  const parsed = Number(value ?? "3000");
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65_535) {
    throw new Error("PORT must be a valid TCP port");
  }
  return parsed;
}

function authenticatedUser(request: IncomingMessage): string | null {
  const forwarded = Array.isArray(request.headers["x-forwarded-user"])
    ? request.headers["x-forwarded-user"][0]
    : request.headers["x-forwarded-user"];
  let user = validateOrganizationEmail(forwarded ?? null);
  if (!user && process.env.NODE_ENV !== "production") {
    user = validateOrganizationEmail(process.env.DEV_AUTH_USER ?? null);
  }
  return user;
}

async function readJsonBody(request: IncomingMessage): Promise<unknown> {
  const declaredLength = Number(request.headers["content-length"] ?? "0");
  if (declaredLength > maximumBodyBytes) throw new PayloadTooLargeError();
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > maximumBodyBytes) throw new PayloadTooLargeError();
    chunks.push(buffer);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

async function serveApplication(
  pathname: string,
  user: string,
  response: ServerResponse,
  headOnly: boolean
): Promise<void> {
  const relative = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, "");
  let filePath = join(distDirectory, relative === "/" ? "index.html" : relative);
  try {
    if (!(await stat(filePath)).isFile()) filePath = join(distDirectory, "index.html");
  } catch {
    filePath = join(distDirectory, "index.html");
  }
  if (!filePath.startsWith(distDirectory)) {
    return sendText(response, 404, "Not found");
  }
  let content = await readFile(filePath);
  if (extname(filePath) === ".html") {
    const escapedUser = user.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
    content = Buffer.from(
      content
        .toString("utf8")
        .replace("</head>", `<meta name="replication-grid-user" content="${escapedUser}" /></head>`)
    );
  }
  response.writeHead(200, {
    ...securityHeaders,
    "Content-Type": mimeTypes[extname(filePath)] ?? "application/octet-stream",
    "Cache-Control": extname(filePath) === ".html" ? "no-store" : "public, max-age=31536000, immutable",
    "Content-Length": content.length
  });
  response.end(headOnly ? undefined : content);
}

function sendJson(
  response: ServerResponse,
  status: number,
  value: unknown,
  extraHeaders: Record<string, string> = {}
): void {
  const body = Buffer.from(JSON.stringify(value));
  response.writeHead(status, {
    ...securityHeaders,
    ...extraHeaders,
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": body.length
  });
  response.end(body);
}

function sendText(response: ServerResponse, status: number, value: string): void {
  const body = Buffer.from(value);
  response.writeHead(status, {
    ...securityHeaders,
    "Content-Type": "text/plain; charset=utf-8",
    "Content-Length": body.length
  });
  response.end(body);
}

class PayloadTooLargeError extends Error {}
