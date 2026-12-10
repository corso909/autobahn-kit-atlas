import { z } from "zod";

const serviceSchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(160),
  tagline: z.string().trim().min(1).max(500),
  description: z.string().trim().min(1).max(5000),
  points: z.array(z.string().trim().min(1).max(300)).max(20),
  image: z.string(),
  imageAlt: z.string().trim().min(1).max(300),
});

const infoCategorySchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(160),
  blurb: z.string().trim().max(1000),
  entries: z.array(z.object({
    term: z.string().trim().min(1).max(200),
    detail: z.string().trim().min(1).max(5000),
  })).max(100),
});

export const siteSettingsSchema = z.object({
  site_name: z.string().trim().min(1).max(80),
  tagline: z.string().trim().max(300),
  logo_path: z.string().nullable(),
  hero_path: z.string().nullable(),
  accent_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Use a six-digit hex color."),
  default_theme: z.enum(["light", "dark", "system"]),
  home_eyebrow: z.string().trim().max(160),
  home_title: z.string().trim().max(300),
  home_description: z.string().trim().max(2000),
  primary_cta_label: z.string().trim().max(100),
  secondary_cta_label: z.string().trim().max(100),
  cta_title: z.string().trim().max(300),
  cta_button_label: z.string().trim().max(100),
  contact_phone: z.string().trim().max(100),
  contact_email: z.union([z.literal(""), z.string().trim().email().max(320)]),
  contact_address: z.string().trim().max(500),
  contact_hours: z.string().trim().max(500),
  footer_text: z.string().trim().max(2000),
  services: z.array(serviceSchema).max(30),
  info_categories: z.array(infoCategorySchema).max(50),
  also_in_shop: z.array(z.string().trim().min(1).max(300)).max(50),
  page_content: z.record(z.string(), z.object({
    eyebrow: z.string().max(160),
    title: z.string().max(300),
    description: z.string().max(2000),
    image_path: z.string().nullable(),
    visible: z.boolean(),
  })),
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;
export type EditableService = z.infer<typeof serviceSchema>;
export type EditableInfoCategory = z.infer<typeof infoCategorySchema>;

export const defaultSiteSettings: SiteSettings = {
  site_name: "BoostGeek",
  tagline: "",
  logo_path: null,
  hero_path: null,
  accent_color: "#e10600",
  default_theme: "system",
  home_eyebrow: "",
  home_title: "BoostGeek",
  home_description: "",
  primary_cta_label: "Shop kits",
  secondary_cta_label: "Journal",
  cta_title: "",
  cta_button_label: "",
  contact_phone: "",
  contact_email: "",
  contact_address: "",
  contact_hours: "",
  footer_text: "",
  services: [],
  info_categories: [],
  also_in_shop: [],
  page_content: {
    blog: { eyebrow: "", title: "Journal", description: "", image_path: null, visible: true },
    shop: { eyebrow: "", title: "Kits", description: "", image_path: null, visible: true },
    services: { eyebrow: "", title: "Services", description: "", image_path: null, visible: false },
    info: { eyebrow: "", title: "Notes", description: "", image_path: null, visible: false },
  },
};
