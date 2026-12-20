import { NextRequest, NextResponse } from "next/server";
import { clearSession, guard } from "@/server/auth";
export const dynamic = "force-dynamic";
export async function POST(req: NextRequest) {
  const error = guard(req); if (error) return error;
  const response = NextResponse.json({ authenticated: false }); clearSession(response); return response;
}
