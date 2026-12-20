import { NextRequest, NextResponse } from "next/server";
import { issueSession, passwordMatches, sameOrigin } from "@/server/auth";
export const dynamic = "force-dynamic";
export async function POST(req: NextRequest) {
  if (!process.env.ADMIN_PASSWORD) return NextResponse.json({ error: "ADMIN_PASSWORD is not configured on the server." }, { status: 500 });
  if (!sameOrigin(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  let password: unknown;
  try { ({ password } = await req.json()); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  if (typeof password !== "string" || password.length > 1024 || !passwordMatches(password)) return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
  const response = NextResponse.json({ authenticated: true }, { headers: { "Cache-Control": "no-store" } });
  issueSession(response);
  return response;
}
