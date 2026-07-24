import { describe, expect, it } from "vitest";
import { signReport, verifyReport } from "@/lib/report-signing";

const key = "test-only-key-with-at-least-thirty-two-characters";

describe("report manifests", () => {
  it("signs and verifies an unchanged manifest", () => {
    const report = signReport(
      {
        reportId: "rgr_123",
        projectId: "rgp_12345678",
        version: "1.0.0",
        generatedAt: "2025-06-17T14:42:00.000Z",
        claimCount: 18,
        reproducedCount: 14,
        sensitiveCount: 3,
        artifactDigest: "sha256:abc123"
      },
      key
    );
    expect(verifyReport(report, key)).toBe(true);
  });

  it("rejects a modified manifest", () => {
    const report = signReport(
      {
        reportId: "rgr_123",
        projectId: "rgp_12345678",
        version: "1.0.0",
        generatedAt: "2025-06-17T14:42:00.000Z",
        claimCount: 18,
        reproducedCount: 14,
        sensitiveCount: 3,
        artifactDigest: "sha256:abc123"
      },
      key
    );
    expect(verifyReport({ ...report, reproducedCount: 18 }, key)).toBe(false);
  });
});
