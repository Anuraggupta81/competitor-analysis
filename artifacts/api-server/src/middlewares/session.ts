import session from "express-session";
import type { RequestHandler } from "express";
import { pool } from "@workspace/db";

declare module "express-session" {
  interface SessionData {
    userId?: number;
    oauth?: { state: string; verifier: string; nonce: string; createdAt: number; redirectUri: string };
    pendingIdentity?: {
      googleId: string;
      email: string;
      name: string;
      avatarUrl: string | null;
      createdAt: number;
    };
    consentRequired?: boolean;
    consentDeclined?: boolean;
  }
}

const SESSION_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

async function withSessionContext<T>(work: (client: any) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `SELECT set_config('app.context_set','true',true),
        set_config('app.current_user_id','0',true),
        set_config('app.current_role','session_store',true),
        set_config('app.auth_callback','false',true),
        set_config('app.acting_for_user_id','',true),
        set_config('app.comparison_id','',true),
        set_config('app.ai_actor_email','',true),
        set_config('app.consent_write','false',true),
        set_config('app.current_user_email','',true),
        set_config('app.pending_email','',true)`,
    );
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

function sessionExpiry(value: session.SessionData): Date {
  if (value.cookie?.expires) return new Date(value.cookie.expires);
  const maxAge = value.cookie?.maxAge;
  return new Date(Date.now() + (typeof maxAge === "number" ? maxAge : SESSION_LIFETIME_MS));
}

// Minimal PostgreSQL session store. Every operation has transaction-local DB
// context; logout and expiry only update rows because runtime has no DELETE.
class PostgresSessionStore extends session.Store {
  get(sid: string, callback: (error: unknown, value?: session.SessionData | null) => void): void {
    void withSessionContext(async (client) => {
      const result = await client.query(
        "SELECT sess FROM public.sessions WHERE sid=$1 AND expire > now() LIMIT 1",
        [sid],
      );
      return result.rows[0]?.sess as session.SessionData | undefined;
    }).then((value) => callback(null, value ?? null), (error: unknown) => callback(error));
  }

  set(sid: string, value: session.SessionData, callback?: (error?: unknown) => void): void {
    void withSessionContext(async (client) => {
      await client.query(
        `INSERT INTO public.sessions (sid,sess,expire) VALUES ($1,$2,$3)
         ON CONFLICT (sid) DO UPDATE SET sess=EXCLUDED.sess, expire=EXCLUDED.expire`,
        [sid, value, sessionExpiry(value)],
      );
    }).then(() => callback?.(null), (error: unknown) => callback?.(error));
  }

  touch(sid: string, value: session.SessionData, callback?: (error?: unknown) => void): void {
    void withSessionContext(async (client) => {
      await client.query(
        "UPDATE public.sessions SET expire=$2 WHERE sid=$1",
        [sid, sessionExpiry(value)],
      );
    }).then(() => callback?.(null), (error: unknown) => callback?.(error));
  }

  destroy(sid: string, callback?: (error?: unknown) => void): void {
    void withSessionContext(async (client) => {
      await client.query("UPDATE public.sessions SET expire=to_timestamp(0) WHERE sid=$1", [sid]);
    }).then(() => callback?.(null), (error: unknown) => callback?.(error));
  }
}

const store = new PostgresSessionStore();
let cachedSecret: string | undefined;
let middleware: RequestHandler | undefined;

// Fail closed when the session key is missing; never fall back to an insecure
// or process-random key that would invalidate sessions on restart.
export const sessionMiddleware: RequestHandler = (req, res, next) => {
  const secret = process.env.SESSION_SECRET;
  if (!secret) { next(); return; }
  if (!middleware || cachedSecret !== secret) {
    cachedSecret = secret;
    middleware = session({
      secret, name: "__Host-competitor-lens.sid", store,
      resave: false, saveUninitialized: false,
      cookie: { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: SESSION_LIFETIME_MS },
    });
  }
  middleware(req, res, next);
};
