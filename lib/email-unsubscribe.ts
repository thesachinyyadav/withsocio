import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const getSecret = () => process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export const normalizeEmailAddress = (email: string) => email.trim().toLowerCase();
export const hashEmailAddress = (email: string) =>
  createHash("sha256").update(normalizeEmailAddress(email)).digest("hex");

export function createUnsubscribeToken(email: string) {
  const normalizedEmail = normalizeEmailAddress(email);
  const encodedEmail = Buffer.from(normalizedEmail, "utf8").toString("base64url");
  const signature = createHmac("sha256", getSecret()).update(normalizedEmail).digest("base64url");
  return `${encodedEmail}.${signature}`;
}

export function readUnsubscribeToken(token: string) {
  if (!getSecret()) return null;
  const [encodedEmail, signature, extra] = token.split(".");
  if (!encodedEmail || !signature || extra) return null;

  let email = "";
  try {
    email = Buffer.from(encodedEmail, "base64url").toString("utf8");
  } catch {
    return null;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email !== normalizeEmailAddress(email)) return null;

  const expected = createHmac("sha256", getSecret()).update(email).digest();
  let supplied: Buffer;
  try {
    supplied = Buffer.from(signature, "base64url");
  } catch {
    return null;
  }
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return null;
  return email;
}
