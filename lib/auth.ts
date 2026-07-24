import { z } from "zod";

const localPart = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i;

export function validateOrganizationEmail(
  value: string | null,
  allowedDomain = process.env.ALLOWED_EMAIL_DOMAIN ?? "zuora.com"
): string | null {
  if (!value || value.length > 254) return null;
  const normalized = value.trim().toLowerCase();
  const parsed = z.string().email().safeParse(normalized);
  if (!parsed.success) return null;
  const [name, domain] = normalized.split("@");
  if (!name || !localPart.test(name) || domain !== allowedDomain.toLowerCase()) {
    return null;
  }
  return normalized;
}

export function requireUser(headers: Headers): string {
  const user = validateOrganizationEmail(headers.get("x-forwarded-user"));
  if (!user) {
    throw new UnauthorizedError();
  }
  return user;
}

export class UnauthorizedError extends Error {
  constructor() {
    super("Authentication required");
    this.name = "UnauthorizedError";
  }
}
