import { z } from "zod";

export const intakeSchema = z
  .object({
    title: z.string().trim().min(5).max(240),
    paperUrl: z.string().url().max(2048),
    repositoryUrl: z.string().url().max(2048),
    field: z.enum([
      "machine-learning",
      "computational-biology",
      "genomics",
      "epidemiology",
      "quantitative-social-science"
    ]),
    notes: z.string().trim().max(2000).optional().default("")
  })
  .strict();

export const analysisSchema = z
  .object({
    projectId: z.string().regex(/^rgp_[a-z0-9]{8,32}$/),
    paperText: z.string().trim().min(100).max(50_000)
  })
  .strict();

export const runSchema = z
  .object({
    projectId: z.string().regex(/^rgp_[a-z0-9]{8,32}$/),
    action: z.enum(["reproduce", "sensitivity", "independent"])
  })
  .strict();

export function isApprovedSourceUrl(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    const hostname = url.hostname.toLowerCase();
    if (
      hostname === "localhost" ||
      hostname.endsWith(".local") ||
      hostname === "0.0.0.0" ||
      hostname === "127.0.0.1" ||
      hostname === "::1"
    ) {
      return false;
    }
    const approved = [
      "arxiv.org",
      "doi.org",
      "github.com",
      "gitlab.com",
      "zenodo.org",
      "osf.io",
      "nature.com",
      "science.org"
    ];
    return approved.some(
      (domain) => hostname === domain || hostname.endsWith(`.${domain}`)
    );
  } catch {
    return false;
  }
}
