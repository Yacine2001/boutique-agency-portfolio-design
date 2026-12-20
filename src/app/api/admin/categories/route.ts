import { NextRequest } from "next/server";
import { handle } from "@/server/api";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) { return handle(req, "categories"); }
export async function POST(req: NextRequest) { return handle(req, "categories"); }
