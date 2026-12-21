import { getDb } from "@/db";
import { categories, projects, studioSettings } from "@/db/schema";
import { DEFAULT_SETTINGS, type Category, type Project, type Settings } from "@/lib/data";
import { asc, eq } from "drizzle-orm";

export type Kind = "projects" | "categories" | "settings";
type Value = string | number | boolean | string[] | null;
type Rule = "text" | "required" | "id" | "url" | "integer" | "bool" | "tags" | "color" | "category" | "brandingUrl";
const projectRules: Record<string, [string, Rule]> = {
  id: ["id", "id"], name: ["name", "required"], categoryId: ["categoryId", "category"], shortDesc: ["shortDescription", "text"], fullDetails: ["fullDetails", "text"], liveUrl: ["liveUrl", "url"], desktopImageUrl: ["desktopImageUrl", "url"], mobileImageUrl: ["mobileImageUrl", "url"], tags: ["features", "tags"], featured: ["isFeatured", "bool"], published: ["isPublished", "bool"], order: ["sortOrder", "integer"], courier: ["courier", "text"],
};
const categoryRules: Record<string, [string, Rule]> = { id: ["id", "id"], labelFr: ["nameFr", "required"], labelEn: ["nameEn", "required"], labelAr: ["nameAr", "text"], color: ["color", "color"] };
const settingsRules: Record<string, [string, Rule]> = {
  logoUrl: ["logoUrl", "brandingUrl"], faviconUrl: ["faviconUrl", "brandingUrl"],
  studioName: ["studioName", "text"], whatsapp: ["whatsapp", "text"], instagram: ["instagram", "text"], email: ["email", "text"],
  stat1Value: ["stat1Value", "text"],
  stat1LabelFr: ["stat1LabelFr", "text"],
  stat1LabelEn: ["stat1LabelEn", "text"],
  stat1LabelAr: ["stat1LabelAr", "text"],
  stat2Value: ["stat2Value", "text"],
  stat2LabelFr: ["stat2LabelFr", "text"],
  stat2LabelEn: ["stat2LabelEn", "text"],
  stat2LabelAr: ["stat2LabelAr", "text"],
  stat3Value: ["stat3Value", "text"],
  stat3LabelFr: ["stat3LabelFr", "text"],
  stat3LabelEn: ["stat3LabelEn", "text"],
  stat3LabelAr: ["stat3LabelAr", "text"],
  heroTitleFr: ["heroHeadline", "text"], heroTitleEn: ["heroHeadlineEn", "text"], heroTitleAr: ["heroHeadlineAr", "text"], heroSubFr: ["heroSubheadline", "text"], heroSubEn: ["heroSubheadlineEn", "text"], heroSubAr: ["heroSubheadlineAr", "text"], founderPhoto: ["founderPhotoUrl", "url"], founderName: ["founderName", "text"], founderRole: ["founderRole", "text"], aboutHeadlineFr: ["aboutHeadline", "text"], aboutHeadlineEn: ["aboutHeadlineEn", "text"], aboutHeadlineAr: ["aboutHeadlineAr", "text"], aboutBioFr: ["aboutBio", "text"], aboutBioEn: ["aboutBioEn", "text"], aboutBioAr: ["aboutBioAr", "text"],
};
export class InputError extends Error {}
export function validate(kind: Kind, input: unknown, partial = false): Record<string, Value> {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new InputError("Expected an object.");
  const provided = input as Record<string, unknown>;
  const defaults: Record<string, unknown> = kind === "projects" ? { categoryId: "", shortDesc: "", fullDetails: "", liveUrl: "", desktopImageUrl: "", mobileImageUrl: "", tags: [], featured: false, published: true, order: 0, courier: "" } : kind === "categories" ? { labelAr: "", color: "#059669" } : {};
  const data = partial ? provided : { ...defaults, ...provided };
  const rules = kind === "projects" ? projectRules : kind === "categories" ? categoryRules : settingsRules;
  const out: Record<string, Value> = {};
  for (const [key, [column, rule]] of Object.entries(rules)) {
    const v = data[key];
    if (v === undefined && partial) continue;
    if (rule === "bool") { if (typeof v !== "boolean") throw new InputError(`${key} must be a boolean.`); out[column] = v; continue; }
    if (rule === "integer") { if (!Number.isSafeInteger(v) || (v as number) < -2147483648 || (v as number) > 2147483647) throw new InputError(`${key} must be an integer.`); out[column] = v as number; continue; }
    if (rule === "tags") { if (!Array.isArray(v) || v.length > 100 || v.some(x => typeof x !== "string" || x.length > 200)) throw new InputError("Invalid features."); out[column] = v; continue; }
    if (rule === "brandingUrl" && (v === null || v === "")) { out[column] = null; continue; }
    if (typeof v !== "string" || v.length > (rule === "url" || rule === "brandingUrl" ? 2048 : 10000)) throw new InputError(`${key} must be a valid string.`);
    if ((rule === "required" || rule === "id") && !v.trim()) throw new InputError(`${key} is required.`);
    if ((rule === "id" || rule === "category") && v && !/^[a-zA-Z0-9_-]{1,100}$/.test(v)) throw new InputError(`Invalid ${key}.`);
    if (rule === "color" && !/^#[0-9a-fA-F]{6}$/.test(v)) throw new InputError("Invalid color.");
    if ((rule === "url" || rule === "brandingUrl") && v && !(rule === "brandingUrl" && key === "faviconUrl" && v === "/icon.png")) { try { const u = new URL(v); if (!["http:", "https:"].includes(u.protocol) || u.username || u.password) throw new Error(); } catch { throw new InputError(`${key} must be a public http(s) URL, not a data URL.`); } }
    out[column] = rule === "category" && !v ? null : v;
  }
  if (kind === "categories" && out.id) out.slug = out.id;
  if (kind === "settings") out.id = 1;
  return out;
}
export function categoryOutput(c: typeof categories.$inferSelect): Category { return { id: c.id, labelFr: c.nameFr, labelEn: c.nameEn, labelAr: c.nameAr || "", color: c.color }; }
export function projectOutput(p: typeof projects.$inferSelect): Project { return { id: p.id, name: p.name, categoryId: p.categoryId || "", shortDesc: p.shortDescription, fullDetails: p.fullDetails, liveUrl: p.liveUrl, desktopImageUrl: p.desktopImageUrl, mobileImageUrl: p.mobileImageUrl, tags: p.features, featured: p.isFeatured, published: p.isPublished, order: p.sortOrder, courier: p.courier }; }
export function settingsOutput(s?: typeof studioSettings.$inferSelect): Settings {
  return s ? { logoUrl: s.logoUrl ?? "", faviconUrl: s.faviconUrl ?? "", studioName: s.studioName, whatsapp: s.whatsapp, instagram: s.instagram, email: s.email, heroTitleFr: s.heroHeadline, heroTitleEn: s.heroHeadlineEn, heroTitleAr: s.heroHeadlineAr, heroSubFr: s.heroSubheadline, heroSubEn: s.heroSubheadlineEn, heroSubAr: s.heroSubheadlineAr, founderPhoto: s.founderPhotoUrl, founderName: s.founderName, founderRole: s.founderRole, aboutHeadlineFr: s.aboutHeadline, aboutHeadlineEn: s.aboutHeadlineEn, aboutHeadlineAr: s.aboutHeadlineAr, aboutBioFr: s.aboutBio, aboutBioEn: s.aboutBioEn, aboutBioAr: s.aboutBioAr, stat1Value: s.stat1Value ?? DEFAULT_SETTINGS.stat1Value, stat1LabelFr: s.stat1LabelFr ?? DEFAULT_SETTINGS.stat1LabelFr, stat1LabelEn: s.stat1LabelEn ?? DEFAULT_SETTINGS.stat1LabelEn, stat1LabelAr: s.stat1LabelAr ?? DEFAULT_SETTINGS.stat1LabelAr, stat2Value: s.stat2Value ?? DEFAULT_SETTINGS.stat2Value, stat2LabelFr: s.stat2LabelFr ?? DEFAULT_SETTINGS.stat2LabelFr, stat2LabelEn: s.stat2LabelEn ?? DEFAULT_SETTINGS.stat2LabelEn, stat2LabelAr: s.stat2LabelAr ?? DEFAULT_SETTINGS.stat2LabelAr, stat3Value: s.stat3Value ?? DEFAULT_SETTINGS.stat3Value, stat3LabelFr: s.stat3LabelFr ?? DEFAULT_SETTINGS.stat3LabelFr, stat3LabelEn: s.stat3LabelEn ?? DEFAULT_SETTINGS.stat3LabelEn, stat3LabelAr: s.stat3LabelAr ?? DEFAULT_SETTINGS.stat3LabelAr } : DEFAULT_SETTINGS;
}
export async function read(kind: Kind) {
  const db = getDb();
  if (kind === "projects") return (await db.select().from(projects).orderBy(asc(projects.sortOrder), asc(projects.id))).map(projectOutput);
  if (kind === "categories") return (await db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.id))).map(categoryOutput);
  return settingsOutput((await db.select().from(studioSettings).where(eq(studioSettings.id, 1)))[0]);
}
export async function create(kind: "projects" | "categories", body: unknown) {
  const db = getDb(), data = validate(kind, body);
  if (kind === "projects") return projectOutput((await db.insert(projects).values(data as unknown as typeof projects.$inferInsert).returning())[0]);
  // Preserve creation order even though the legacy UI has no explicit category sort field.
  const existing = await db.select({ order: categories.sortOrder }).from(categories).orderBy(asc(categories.sortOrder));
  return categoryOutput((await db.insert(categories).values({ ...data, sortOrder: (existing.at(-1)?.order ?? -1) + 1 } as typeof categories.$inferInsert).returning())[0]);
}
export async function update(kind: "projects" | "categories", id: string, body: unknown) {
  const db = getDb(), data = validate(kind, body, true); delete data.id; delete data.slug;
  if (!Object.keys(data).length) throw new InputError("No fields to update.");
  if (kind === "projects") { const [row] = await db.update(projects).set({ ...data, updatedAt: new Date() }).where(eq(projects.id, id)).returning(); return row && projectOutput(row); }
  const [row] = await db.update(categories).set(data).where(eq(categories.id, id)).returning(); return row && categoryOutput(row);
}
export async function remove(kind: "projects" | "categories", id: string) {
  const db = getDb();
  if (kind === "projects") return (await db.delete(projects).where(eq(projects.id, id)).returning()).length > 0;
  return (await db.delete(categories).where(eq(categories.id, id)).returning()).length > 0;
}
export async function writeSettings(body: unknown) {
  const db = getDb(), data = { ...validate("settings", body), updatedAt: new Date() } as typeof studioSettings.$inferInsert;
  const [s] = await db.insert(studioSettings).values(data).onConflictDoUpdate({ target: studioSettings.id, set: data }).returning();
  return settingsOutput(s);
}
