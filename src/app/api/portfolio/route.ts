import { getDb } from "@/db";
import { categories, projects, studioSettings } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { DEFAULT_SETTINGS } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = getDb();
    const [cats, items, settings] = await Promise.all([
      db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.id)),
      db.select().from(projects).where(eq(projects.isPublished, true)).orderBy(asc(projects.sortOrder), asc(projects.id)),
      db.select().from(studioSettings).where(eq(studioSettings.id, 1)).limit(1),
    ]);
    const s = settings[0];
    return Response.json({
      categories: cats.map(c => ({ id: c.id, labelFr: c.nameFr, labelEn: c.nameEn, labelAr: c.nameAr || c.nameFr, color: c.color })),
      projects: items.map(p => ({ id: p.id, name: p.name, categoryId: p.categoryId || "", shortDesc: p.shortDescription, fullDetails: p.fullDetails, liveUrl: p.liveUrl, desktopImageUrl: p.desktopImageUrl, mobileImageUrl: p.mobileImageUrl, tags: p.features, featured: p.isFeatured, published: p.isPublished, order: p.sortOrder, courier: p.courier })),
      settings: s ? { studioName: s.studioName, whatsapp: s.whatsapp, instagram: s.instagram, email: s.email, heroTitleFr: s.heroHeadline, heroTitleEn: s.heroHeadlineEn, heroTitleAr: s.heroHeadlineAr, heroSubFr: s.heroSubheadline, heroSubEn: s.heroSubheadlineEn, heroSubAr: s.heroSubheadlineAr, founderPhoto: s.founderPhotoUrl, founderName: s.founderName, founderRole: s.founderRole, aboutHeadlineFr: s.aboutHeadline, aboutHeadlineEn: s.aboutHeadlineEn, aboutHeadlineAr: s.aboutHeadlineAr, aboutBioFr: s.aboutBio, aboutBioEn: s.aboutBioEn, aboutBioAr: s.aboutBioAr } : DEFAULT_SETTINGS,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Failed to load portfolio", error);
    return Response.json({ error: "Portfolio unavailable. Check the database configuration and migration." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
