import type { RequestHandler } from "express";

const allowedWhileConsentIsRequired = new Set([
  "GET /api/auth/me",
  "POST /api/auth/logout",
  "GET /api/legal/active",
  "POST /api/legal/consent",
]);

export const consentGate: RequestHandler = (req, res, next) => {
  if (!req.session?.consentRequired) {
    next();
    return;
  }
  const route = `${req.method.toUpperCase()} ${req.originalUrl.split("?")[0]}`;
  if (allowedWhileConsentIsRequired.has(route)) {
    next();
    return;
  }
  res.status(403).json({ error: "consent_required" });
};
