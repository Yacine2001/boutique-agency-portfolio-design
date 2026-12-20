import { NextRequest, NextResponse } from "next/server";
import { authenticated } from "@/server/auth";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) { return NextResponse.json({ authenticated: authenticated(req) }, { headers: { "Cache-Control": "no-store" } }); }
