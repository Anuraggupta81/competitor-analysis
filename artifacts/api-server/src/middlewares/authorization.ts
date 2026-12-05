import type { Request, RequestHandler } from "express";
import { DbContextError, withUserContext, type User } from "@workspace/db";
import { serviceEmail } from "../lib/auth-config";

type AuthLocals = { authUser?: User };

export async function getSessionUser(req: Request) {
  if (!req.session?.userId) return null;
  try {
    const { user } = await withUserContext(req.session.userId, async (_tx, user) => ({ user }));
    if (user.email.toLowerCase() === serviceEmail()) return null;
    return user;
  } catch (error) {
    if (error instanceof DbContextError) return null;
    throw error;
  }
}

// Every request re-reads the account row under its own RLS context. The
// session contains only userId, so permission changes take effect immediately.
export const requireSignedIn: RequestHandler = async (req, res, next) => {
  const user = await getSessionUser(req);
  if (!user) { res.status(401).json({ error: "Sign in required." }); return; }
  (res.locals as AuthLocals).authUser = user;
  next();
};

export const requireApprovedUser: RequestHandler = (_req, res, next) => {
  const user = (res.locals as AuthLocals).authUser;
  if (!user) { res.status(401).json({ error: "Sign in required." }); return; }
  if (user.status !== "approved") {
    res.status(403).json({ error: user.status === "blocked" ? "blocked" : "pending" });
    return;
  }
  next();
};

export const requireAdmin: RequestHandler = (_req, res, next) => {
  const user = (res.locals as AuthLocals).authUser;
  if (!user) { res.status(401).json({ error: "Sign in required." }); return; }
  if (user.role !== "admin") { res.status(403).json({ error: "Administrator access required." }); return; }
  next();
};

export function authenticatedUser(res: import("express").Response): User {
  const user = (res.locals as AuthLocals).authUser;
  if (!user) throw new Error("Authentication guards must run before this handler.");
  return user;
}
