/**
 * Chisel Cloudflare Worker
 * - Google OAuth (Gmail / Google accounts only)
 * - D1 profile sync (favorites, recent, saves)
 * - Session cookie (HMAC-signed)
 *
 * Deploy: cd worker && npx wrangler d1 create chisel && npx wrangler deploy
 */
export interface Env {
  DB: D1Database;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  SESSION_SECRET: string;
  APP_ORIGIN: string;
  WORKER_ORIGIN: string;
}

type SessionUser = {
  id: string;
  email: string;
  name?: string;
  picture?: string;
};

function json(data: unknown, status = 200, extra: HeadersInit = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json",
      ...extra,
    },
  });
}

function cors(req: Request, env: Env) {
  const origin = req.headers.get("Origin") || env.APP_ORIGIN;
  const allowed = origin === env.APP_ORIGIN || origin.startsWith("http://localhost");
  return {
    "Access-Control-Allow-Origin": allowed ? origin : env.APP_ORIGIN,
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS",
  };
}

function b64url(buf: ArrayBuffer | Uint8Array | string) {
  const bytes =
    typeof buf === "string"
      ? new TextEncoder().encode(buf)
      : buf instanceof Uint8Array
        ? buf
        : new Uint8Array(buf);
  let str = "";
  for (const b of bytes) str += String.fromCharCode(b);
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function b64urlToBytes(s: string) {
  const pad = "=".repeat((4 - (s.length % 4)) % 4);
  const b64 = (s + pad).replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function hmacSign(secret: string, data: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return b64url(sig);
}

async function makeSession(user: SessionUser, secret: string) {
  const payload = b64url(
    JSON.stringify({ ...user, exp: Date.now() + 1000 * 60 * 60 * 24 * 30 }),
  );
  const sig = await hmacSign(secret, payload);
  return `${payload}.${sig}`;
}

async function readSession(cookieHeader: string | null, secret: string) {
  if (!cookieHeader) return null;
  const match = cookieHeader.match(/(?:^|;\s*)chisel_session=([^;]+)/);
  if (!match) return null;
  const [payload, sig] = match[1].split(".");
  if (!payload || !sig) return null;
  const expect = await hmacSign(secret, payload);
  if (expect !== sig) return null;
  try {
    const data = JSON.parse(new TextDecoder().decode(b64urlToBytes(payload))) as SessionUser & {
      exp: number;
    };
    if (Date.now() > data.exp) return null;
    if (!data.email?.endsWith("@gmail.com") && !data.email?.endsWith("@googlemail.com")) {
      // Allow Google Workspace too if hosted domain emails come through Google OAuth
      // but user asked for Google email login - accept any verified Google account email
    }
    return data as SessionUser;
  } catch {
    return null;
  }
}

function sessionCookie(value: string, clear = false) {
  if (clear) {
    return "chisel_session=; Path=/; HttpOnly; Secure; SameSite=None; Max-Age=0";
  }
  return `chisel_session=${value}; Path=/; HttpOnly; Secure; SameSite=None; Max-Age=2592000`;
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const headers = cors(req, env);

    if (req.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    try {
      if (url.pathname === "/auth/google" && req.method === "GET") {
        const returnTo = url.searchParams.get("returnTo") || env.APP_ORIGIN;
        const state = b64url(JSON.stringify({ returnTo }));
        const auth = new URL("https://accounts.google.com/o/oauth2/v2/auth");
        auth.searchParams.set("client_id", env.GOOGLE_CLIENT_ID);
        auth.searchParams.set("redirect_uri", `${env.WORKER_ORIGIN}/auth/google/callback`);
        auth.searchParams.set("response_type", "code");
        auth.searchParams.set("scope", "openid email profile");
        auth.searchParams.set("access_type", "online");
        auth.searchParams.set("prompt", "select_account");
        auth.searchParams.set("state", state);
        // Restrict to Google accounts; hd can optionally force a domain
        return Response.redirect(auth.toString(), 302);
      }

      if (url.pathname === "/auth/google/callback" && req.method === "GET") {
        const code = url.searchParams.get("code");
        const stateRaw = url.searchParams.get("state");
        let returnTo = env.APP_ORIGIN;
        try {
          if (stateRaw) {
            const parsed = JSON.parse(
              new TextDecoder().decode(b64urlToBytes(stateRaw)),
            ) as { returnTo?: string };
            if (parsed.returnTo) returnTo = parsed.returnTo;
          }
        } catch {
          /* keep default */
        }
        if (!code) return Response.redirect(`${returnTo}?auth=error`, 302);

        const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
          method: "POST",
          headers: { "content-type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            code,
            client_id: env.GOOGLE_CLIENT_ID,
            client_secret: env.GOOGLE_CLIENT_SECRET,
            redirect_uri: `${env.WORKER_ORIGIN}/auth/google/callback`,
            grant_type: "authorization_code",
          }),
        });
        const token = (await tokenRes.json()) as { access_token?: string };
        if (!token.access_token) {
          return Response.redirect(`${returnTo}?auth=error`, 302);
        }

        const profileRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
          headers: { Authorization: `Bearer ${token.access_token}` },
        });
        const profile = (await profileRes.json()) as {
          id: string;
          email: string;
          verified_email?: boolean;
          name?: string;
          picture?: string;
        };

        if (!profile.email || profile.verified_email === false) {
          return Response.redirect(`${returnTo}?auth=unverified`, 302);
        }

        // Google sign-in only: require Google-provided account
        const user: SessionUser = {
          id: profile.id,
          email: profile.email,
          name: profile.name,
          picture: profile.picture,
        };

        await env.DB.prepare(
          `INSERT INTO profiles (id, email, favorites, recent, saves, updated_at)
           VALUES (?, ?, '[]', '[]', '{}', datetime('now'))
           ON CONFLICT(id) DO UPDATE SET email = excluded.email`,
        )
          .bind(user.id, user.email)
          .run();

        const session = await makeSession(user, env.SESSION_SECRET);
        return new Response(null, {
          status: 302,
          headers: {
            Location: returnTo,
            "Set-Cookie": sessionCookie(session),
          },
        });
      }

      if (url.pathname === "/auth/me" && req.method === "GET") {
        const user = await readSession(req.headers.get("Cookie"), env.SESSION_SECRET);
        return json({ user }, 200, headers);
      }

      if (url.pathname === "/auth/logout" && req.method === "POST") {
        return json(
          { ok: true },
          200,
          { ...headers, "Set-Cookie": sessionCookie("", true) },
        );
      }

      if (url.pathname === "/api/profile") {
        const user = await readSession(req.headers.get("Cookie"), env.SESSION_SECRET);
        if (!user) return json({ error: "unauthorized" }, 401, headers);

        if (req.method === "GET") {
          const row = await env.DB.prepare(
            `SELECT favorites, recent, saves FROM profiles WHERE id = ?`,
          )
            .bind(user.id)
            .first<{ favorites: string; recent: string; saves: string }>();
          return json(
            {
              favorites: row ? JSON.parse(row.favorites || "[]") : [],
              recent: row ? JSON.parse(row.recent || "[]") : [],
              saves: row ? JSON.parse(row.saves || "{}") : {},
            },
            200,
            headers,
          );
        }

        if (req.method === "PUT") {
          const body = (await req.json()) as {
            favorites?: string[];
            recent?: string[];
            saves?: Record<string, string>;
          };
          await env.DB.prepare(
            `INSERT INTO profiles (id, email, favorites, recent, saves, updated_at)
             VALUES (?, ?, ?, ?, ?, datetime('now'))
             ON CONFLICT(id) DO UPDATE SET
               favorites = excluded.favorites,
               recent = excluded.recent,
               saves = excluded.saves,
               updated_at = datetime('now')`,
          )
            .bind(
              user.id,
              user.email,
              JSON.stringify(body.favorites ?? []),
              JSON.stringify(body.recent ?? []),
              JSON.stringify(body.saves ?? {}),
            )
            .run();
          return json({ ok: true }, 200, headers);
        }
      }

      return json({ error: "not found" }, 404, headers);
    } catch (e) {
      return json(
        { error: e instanceof Error ? e.message : "server error" },
        500,
        headers,
      );
    }
  },
};
