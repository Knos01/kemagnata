import type { Context, MiddlewareHandler } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { HTTPException } from "hono/http-exception";

export type AppEnv = { Bindings: Env };

const SESSION_COOKIE = "__Host-kemagnata";
const SESSION_SECONDS = 30 * 24 * 60 * 60;
const MIN_SECRET_LENGTH = 32;
const encoder = new TextEncoder();

/** Fail closed: a missing or short secret must never behave like a valid one. */
function requireSecret(value: string | undefined, name: string): string {
  if (!value || value.length < MIN_SECRET_LENGTH) {
    throw new Error(`${name} must have at least ${MIN_SECRET_LENGTH} characters`);
  }
  return value;
}

async function secretsMatch(received: string, expected: string): Promise<boolean> {
  const [a, b] = await Promise.all(
    [received, expected].map((text) => crypto.subtle.digest("SHA-256", encoder.encode(text))),
  );
  return crypto.subtle.timingSafeEqual(a!, b!);
}

async function sign(expiresAt: string, env: Env): Promise<string> {
  const secret = requireSecret(env.SESSION_SECRET, "SESSION_SECRET");
  const algorithm = { name: "HMAC", hash: "SHA-256" };
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), algorithm, false, [
    "sign",
  ]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(`session:${expiresAt}`));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function logIn(c: Context<AppEnv>, passphrase: string): Promise<boolean> {
  const expected = requireSecret(c.env.OWNER_PASSPHRASE, "OWNER_PASSPHRASE");
  if (!(await secretsMatch(passphrase, expected))) return false;
  const expiresAt = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  setCookie(c, SESSION_COOKIE, `${expiresAt}.${await sign(expiresAt, c.env)}`, {
    path: "/",
    httpOnly: true,
    secure: true,
    sameSite: "Strict",
    maxAge: SESSION_SECONDS,
  });
  return true;
}

export function logOut(c: Context<AppEnv>): void {
  deleteCookie(c, SESSION_COOKIE, { path: "/", secure: true });
}

export const ownerOnly: MiddlewareHandler<AppEnv> = async (c, next) => {
  const [expiresAt = "", signature = ""] = (getCookie(c, SESSION_COOKIE) ?? "").split(".");
  const isAuthentic = await secretsMatch(signature, await sign(expiresAt, c.env));
  if (!isAuthentic || Number(expiresAt) <= Date.now() / 1000) {
    throw new HTTPException(401, { message: "Login required" });
  }
  await next();
};

/** A wrong token looks exactly like a page that does not exist. */
export const shareLinkOnly: MiddlewareHandler<AppEnv> = async (c, next) => {
  const expected = requireSecret(c.env.SHARE_TOKEN, "SHARE_TOKEN");
  if (!(await secretsMatch(c.req.param("token") ?? "", expected))) {
    throw new HTTPException(404, { message: "Not found" });
  }
  await next();
};
