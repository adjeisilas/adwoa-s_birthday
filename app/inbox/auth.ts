import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

export const COOKIE = "inbox_auth";

export function tokenFor(password: string) {
  return createHash("sha256").update(`birthday-inbox:${password}`).digest("hex");
}

export function isValid(token: string | undefined) {
  const pw = process.env.INBOX_PASSWORD;
  if (!pw || !token) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(tokenFor(pw));
  return a.length === b.length && timingSafeEqual(a, b);
}
