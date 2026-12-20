import { NextRequest } from "next/server";
import { handle } from "@/server/api";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) { return handle(req, "settings"); }
export async function PUT(req: NextRequest) { return handle(req, "settings"); }
