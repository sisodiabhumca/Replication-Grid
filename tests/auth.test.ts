import { describe, expect, it } from "vitest";
import { validateOrganizationEmail } from "@/lib/auth";

describe("validateOrganizationEmail", () => {
  it("normalizes a valid organization identity", () => {
    expect(validateOrganizationEmail(" Researcher@Zuora.com ")).toBe(
      "researcher@zuora.com"
    );
  });

  it("rejects missing, malformed, and non-organization identities", () => {
    expect(validateOrganizationEmail(null)).toBeNull();
    expect(validateOrganizationEmail("not-an-email")).toBeNull();
    expect(validateOrganizationEmail("researcher@example.com")).toBeNull();
  });
});
