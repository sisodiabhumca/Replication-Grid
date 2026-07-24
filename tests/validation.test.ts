import { describe, expect, it } from "vitest";
import { intakeSchema, isApprovedSourceUrl } from "@/lib/validation";

describe("paper intake", () => {
  it("accepts explicit supported fields and approved sources", () => {
    const parsed = intakeSchema.parse({
      title: "A reproducible benchmark analysis",
      paperUrl: "https://arxiv.org/abs/2501.00001",
      repositoryUrl: "https://github.com/example/research",
      field: "machine-learning"
    });
    expect(parsed.notes).toBe("");
    expect(isApprovedSourceUrl(parsed.paperUrl)).toBe(true);
    expect(isApprovedSourceUrl(parsed.repositoryUrl)).toBe(true);
  });

  it("rejects internal, insecure, and unapproved URLs", () => {
    expect(isApprovedSourceUrl("http://github.com/example/research")).toBe(false);
    expect(isApprovedSourceUrl("https://localhost/paper")).toBe(false);
    expect(isApprovedSourceUrl("https://169.254.169.254/latest/meta-data")).toBe(
      false
    );
    expect(isApprovedSourceUrl("https://untrusted.example/paper")).toBe(false);
  });

  it("rejects extra fields to prevent mass assignment", () => {
    const result = intakeSchema.safeParse({
      title: "A reproducible benchmark analysis",
      paperUrl: "https://arxiv.org/abs/2501.00001",
      repositoryUrl: "https://github.com/example/research",
      field: "machine-learning",
      ownerEmail: "attacker@zuora.com"
    });
    expect(result.success).toBe(false);
  });
});
