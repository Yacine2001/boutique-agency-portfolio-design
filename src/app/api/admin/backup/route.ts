import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { projects, categories, studioSettings } from "@/db/schema";
import { guard } from "@/server/auth";
import { InputError, validate } from "@/server/portfolio";
import { DEFAULT_SETTINGS } from "@/lib/data";
export const dynamic = "force-dynamic";

// Replace a complete backup in one transaction, so a failed import cannot erase the catalog.
export async function PUT(req: NextRequest) {
  const denied = guard(req); if (denied) return denied;
  try {
    const body = await req.json();
    if (!body || !Array.isArray(body.projects) || !Array.isArray(body.categories) || !body.settings || typeof body.settings !== "object" || Array.isArray(body.settings) || body.projects.length > 2000 || body.categories.length > 500) throw new InputError("A complete backup with projects, categories and settings is required.");
    const cats = body.categories.map((c: unknown, i: number) => ({ ...validate("categories", c), sortOrder: i })) as (typeof categories.$inferInsert)[];
    const items = body.projects.map((p: unknown) => validate("projects", p)) as (typeof projects.$inferInsert)[];
    // Older exports predate the highlights; keep all other settings validation strict.
    const statDefaults = Object.fromEntries(Object.entries(DEFAULT_SETTINGS).filter(([key]) => /^stat[123](Value|Label(?:Fr|En|Ar))$/.test(key) || key === "logoUrl" || key === "faviconUrl"));
    const settings = { ...validate("settings", { ...statDefaults, ...body.settings }), updatedAt: new Date() } as typeof studioSettings.$inferInsert;
    await getDb().transaction(async tx => {
      await tx.delete(projects); await tx.delete(categories);
      if (cats.length) await tx.insert(categories).values(cats);
      if (items.length) await tx.insert(projects).values(items);
      await tx.insert(studioSettings).values(settings).onConflictDoUpdate({ target: studioSettings.id, set: settings });
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof InputError || error instanceof SyntaxError) return NextResponse.json({ error: error.message }, { status: 400 });
    console.error("Backup import failed", error);
    return NextResponse.json({ error: "Import failed; no data was changed. Check category references and IDs." }, { status: 400 });
  }
}
