import { NextRequest } from "next/server";
import { handle } from "@/server/api";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };
export async function PATCH(req: NextRequest, context: Context) { return handle(req, "categories", (await context.params).id); }
export async function DELETE(req: NextRequest, context: Context) { return handle(req, "categories", (await context.params).id); }
