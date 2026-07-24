import { createHmac, timingSafeEqual } from "node:crypto";
import type { ReportManifest } from "@/lib/types";

function canonicalManifest(manifest: Omit<ReportManifest, "signature">): string {
  return JSON.stringify(
    Object.fromEntries(
      Object.entries(manifest).sort(([left], [right]) =>
        left.localeCompare(right)
      )
    )
  );
}

export function signReport(
  manifest: Omit<ReportManifest, "signature">,
  key = process.env.REPORT_SIGNING_KEY
): ReportManifest {
  if (!key || key.length < 32) {
    throw new Error("REPORT_SIGNING_KEY must contain at least 32 characters");
  }
  const signature = createHmac("sha256", key)
    .update(canonicalManifest(manifest))
    .digest("base64url");
  return { ...manifest, signature };
}

export function verifyReport(manifest: ReportManifest, key: string): boolean {
  const { signature, ...unsigned } = manifest;
  const expected = signReport(unsigned, key).signature;
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  return (
    actualBuffer.length === expectedBuffer.length &&
    timingSafeEqual(actualBuffer, expectedBuffer)
  );
}
