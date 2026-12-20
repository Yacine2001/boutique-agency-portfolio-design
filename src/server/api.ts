import { NextRequest, NextResponse } from "next/server";
import { guard } from "./auth";
import { create, InputError, read, remove, update, writeSettings, type Kind } from "./portfolio";

export async function handle(req: NextRequest, kind: Kind, id?: string) {
  const denied = guard(req); if (denied) return denied;
  try {
    if (req.method === "GET") return NextResponse.json(await read(kind), { headers: { "Cache-Control": "no-store" } });
    if (req.method === "DELETE" && id && kind !== "settings") return await remove(kind, id) ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Not found" }, { status: 404 });
    let body: unknown;
    try { body = await req.json(); } catch { throw new InputError("Invalid JSON."); }
    if (req.method === "PUT" && kind === "settings") return NextResponse.json(await writeSettings(body));
    if (req.method === "POST" && kind !== "settings") return NextResponse.json(await create(kind, body), { status: 201 });
    if (req.method === "PATCH" && id && kind !== "settings") { const result = await update(kind, id, body); return result ? NextResponse.json(result) : NextResponse.json({ error: "Not found" }, { status: 404 }); }
    return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
  } catch (error) {
    if (error instanceof InputError) return NextResponse.json({ error: error.message }, { status: 400 });
    const code = (error as { code?: string; cause?: { code?: string } }).cause?.code || (error as { code?: string }).code;
    if (code === "23503") return NextResponse.json({ error: "The selected category does not exist." }, { status: 400 });
    if (code === "23505") return NextResponse.json({ error: "This ID already exists." }, { status: 409 });
    console.error("Admin database request failed", error);
    return NextResponse.json({ error: "Database request failed. Check DATABASE_URL and migrations." }, { status: 500 });
  }
}
