import type { Request } from "express";
import { OAuth2Client } from "google-auth-library";

export const serviceEmail = () =>
  (process.env.AI_SERVICE_EMAIL?.trim() || "adminaibatch6@gmail.com").toLowerCase();

export function isAdminEmail(email: string): boolean {
  return (process.env.ADMIN_EMAILS ?? "").split(",")
    .map((item) => item.trim().toLowerCase()).filter(Boolean).includes(email.toLowerCase());
}

// Read on each request, rather than freezing missing configuration at import.
export function isGoogleConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID?.trim() &&
    process.env.GOOGLE_CLIENT_SECRET?.trim() && process.env.SESSION_SECRET?.trim());
}

export function publicOrigin(req: Request): string {
  // Host comes from the same-origin request; the OAuth provider additionally
  // enforces its configured redirect URI allowlist.
  const host = req.get("host");
  if (!host || !/^[a-zA-Z0-9.:[\]-]+$/.test(host)) throw new Error("Invalid request host");
  return `https://${host}`;
}

export function googleClient(redirectUri: string): OAuth2Client {
  return new OAuth2Client(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET, redirectUri);
}
