import { boolean, integer, jsonb, pgTable, text, timestamp, check } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();
export const categories = pgTable("categories", {
  id: text("id").primaryKey(), slug: text("slug").notNull().unique(),
  nameFr: text("name_fr").notNull(), nameEn: text("name_en").notNull(), nameAr: text("name_ar"),
  color: text("color").notNull().default("#059669"), sortOrder: integer("sort_order").notNull().default(0), createdAt: createdAt(),
});
export const projects = pgTable("projects", {
  id: text("id").primaryKey(), name: text("name").notNull(), categoryId: text("category_id").references(() => categories.id, { onDelete: "set null" }),
  shortDescription: text("short_description").notNull().default(""), fullDetails: text("full_details").notNull().default(""), liveUrl: text("live_url").notNull().default(""),
  desktopImageUrl: text("desktop_image_url").notNull().default(""), mobileImageUrl: text("mobile_image_url").notNull().default(""),
  features: jsonb("features").$type<string[]>().notNull().default([]), courier: text("courier").notNull().default(""),
  isFeatured: boolean("is_featured").notNull().default(false), isPublished: boolean("is_published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0), createdAt: createdAt(), updatedAt: updatedAt(),
});
export const studioSettings = pgTable("studio_settings", {
  logoUrl: text("logo_url"), faviconUrl: text("favicon_url"),
  id: integer("id").primaryKey().default(1), studioName: text("studio_name").notNull().default(""),
  heroHeadline: text("hero_headline").notNull().default(""), heroSubheadline: text("hero_subheadline").notNull().default(""),
  heroHeadlineEn: text("hero_headline_en").notNull().default(""), heroHeadlineAr: text("hero_headline_ar").notNull().default(""),
  heroSubheadlineEn: text("hero_subheadline_en").notNull().default(""), heroSubheadlineAr: text("hero_subheadline_ar").notNull().default(""),
  founderName: text("founder_name").notNull().default(""), founderRole: text("founder_role").notNull().default(""), founderPhotoUrl: text("founder_photo_url").notNull().default(""),
  aboutHeadline: text("about_headline").notNull().default(""), aboutHeadlineEn: text("about_headline_en").notNull().default(""), aboutHeadlineAr: text("about_headline_ar").notNull().default(""),
  aboutBio: text("about_bio").notNull().default(""), aboutBioEn: text("about_bio_en").notNull().default(""), aboutBioAr: text("about_bio_ar").notNull().default(""),
  stat1Value: text("stat1_value").notNull().default("+8"),
  stat1LabelFr: text("stat1_label_fr").notNull().default("Boutiques & projets"),
  stat1LabelEn: text("stat1_label_en").notNull().default("Stores & projects"),
  stat1LabelAr: text("stat1_label_ar").notNull().default("متاجر ومشاريع"),
  stat2Value: text("stat2_value").notNull().default("58"),
  stat2LabelFr: text("stat2_label_fr").notNull().default("Wilayas intégrées"),
  stat2LabelEn: text("stat2_label_en").notNull().default("Wilayas covered"),
  stat2LabelAr: text("stat2_label_ar").notNull().default("ولاية مدعومة"),
  stat3Value: text("stat3_value").notNull().default("WhatsApp"),
  stat3LabelFr: text("stat3_label_fr").notNull().default("Support direct WhatsApp"),
  stat3LabelEn: text("stat3_label_en").notNull().default("Direct WhatsApp support"),
  stat3LabelAr: text("stat3_label_ar").notNull().default("دعم مباشر عبر واتساب"),
  whatsapp: text("whatsapp").notNull().default(""), instagram: text("instagram").notNull().default(""), email: text("email").notNull().default(""), updatedAt: updatedAt(),
}, table => [check("studio_settings_single_row", sql`${table.id} = 1`)]);
