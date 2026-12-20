import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

const COOKIE = "portfolio_admin";
const MAX_AGE = 8 * 60 * 60;
function secret() { return process.env.AUTH_SECRET || process.env.ADMIN_PASSWORD || ""; }
function digest(value: string) { return createHash("sha256").update(value).digest(); }
export function passwordMatches(value: string) {
  const configured = process.env.ADMIN_PASSWORD;
  return !!configured && timingSafeEqual(digest(value), digest(configured));
}
function sign(payload: string) { return createHmac("sha256", secret()).update(payload).digest("base64url"); }
export function authenticated(req: NextRequest) {
  if (!process.env.ADMIN_PASSWORD || !secret()) return false;
  const token = req.cookies.get(COOKIE)?.value || "";
  const [expires, nonce, signature, extra] = token.split(".");
  if (extra || !/^\d+$/.test(expires || "") || !/^[\w-]{20,}$/.test(nonce || "") || !signature) return false;
  const expiration = Number(expires);
  if (!Number.isSafeInteger(expiration) || expiration <= Date.now() || expiration > Date.now() + MAX_AGE * 1000) return false;
  return timingSafeEqual(digest(signature), digest(sign(`${expires}.${nonce}`)));
}
export function issueSession(response: NextResponse) {
  const payload = `${Date.now() + MAX_AGE * 1000}.${randomBytes(24).toString("base64url")}`;
  response.cookies.set(COOKIE, `${payload}.${sign(payload)}`, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: MAX_AGE });
}
export function clearSession(response: NextResponse) {
  response.cookies.set(COOKIE, "", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 });
}
// Browser writes must be same-origin; the JSON content type alone is not a CSRF defence.
export function sameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try { return new URL(origin).host === req.headers.get("host") && ["http:", "https:"].includes(new URL(origin).protocol); }
  catch { return false; }
}
export function guard(req: NextRequest) {
  if (!authenticated(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!["GET", "HEAD"].includes(req.method) && !sameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  return null;
}
