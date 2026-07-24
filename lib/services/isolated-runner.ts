import { z } from "zod";

const runnerResponseSchema = z.object({
  jobId: z.string().min(1).max(200),
  status: z.enum(["queued", "accepted"])
});

export async function queueIsolatedRun(input: {
  projectId: string;
  action: "reproduce" | "sensitivity" | "independent";
  requestedBy: string;
}): Promise<z.infer<typeof runnerResponseSchema>> {
  const endpoint = process.env.RUNNER_API_ENDPOINT;
  const apiKey = process.env.RUNNER_API_KEY;
  const allowedHost = process.env.ALLOWED_RUNNER_HOST;
  if (!endpoint || !apiKey || !allowedHost) {
    throw new Error("Isolated runner configuration is incomplete");
  }
  const url = new URL(endpoint);
  if (url.protocol !== "https:" || url.hostname !== allowedHost) {
    throw new Error("Runner endpoint is not allowlisted");
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      projectId: input.projectId,
      action: input.action,
      requestedBy: input.requestedBy,
      networkPolicy: "deny-by-default",
      cpuLimit: "4",
      memoryLimitMb: 8192,
      timeoutSeconds: 3600,
      readOnlyRootFilesystem: true
    }),
    signal: AbortSignal.timeout(10_000)
  });
  if (!response.ok) {
    throw new Error(`Runner control plane returned status ${response.status}`);
  }
  return runnerResponseSchema.parse(await response.json());
}
