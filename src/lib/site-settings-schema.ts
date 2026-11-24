import { z } from "zod";

import { infoCategories } from "@/lib/data/info";
import { alsoInShop, services } from "@/lib/data/services";

const serviceSchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(160),
  tagline: z.string().trim().min(1).max(500),
  description: z.string().trim().min(1).max(5000),
  points: z.array(z.string().trim().min(1).max(300)).max(20),
  image: z.string().min(1),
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
  home_eyebrow: z.string().trim().min(1).max(160),
  home_title: z.string().trim().min(1).max(300),
  home_description: z.string().trim().min(1).max(2000),
  primary_cta_label: z.string().trim().min(1).max(100),
  secondary_cta_label: z.string().trim().min(1).max(100),
  cta_title: z.string().trim().min(1).max(300),
  cta_button_label: z.string().trim().min(1).max(100),
  contact_phone: z.string().trim().max(100),
  contact_email: z.union([z.literal(""), z.string().trim().email().max(320)]),
  contact_address: z.string().trim().max(500),
  contact_hours: z.string().trim().max(500),
  footer_text: z.string().trim().max(2000),
  services: z.array(serviceSchema).max(30),
  info_categories: z.array(infoCategorySchema).max(50),
  also_in_shop: z.array(z.string().trim().min(1).max(300)).max(50),
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;
export type EditableService = z.infer<typeof serviceSchema>;
export type EditableInfoCategory = z.infer<typeof infoCategorySchema>;

export const defaultSiteSettings: SiteSettings = {
  site_name: "BoostGeek",
  tagline: "Independent European auto specialists.",
  logo_path: null,
  hero_path: null,
  accent_color: "#e10600",
  default_theme: "system",
  home_eyebrow: "European auto specialists",
  home_title: "Obsessed with German engineering.",
  home_description: "BoostGeek is the independent shop for European performance — factory-level service, honest diagnostics, and dyno-proven tuning for the cars we love as much as you do.",
  primary_cta_label: "Explore services",
  secondary_cta_label: "Read the blog",
  cta_title: "Your RS deserves a specialist.",
  cta_button_label: "See the services",
  contact_phone: "",
  contact_email: "",
  contact_address: "",
  contact_hours: "",
  footer_text: "Independent European auto specialists. Factory-level service, honest diagnostics, and dyno-proven performance for Audi, Porsche, and every German marque.",
  services,
  info_categories: infoCategories,
  also_in_shop: alsoInShop,
};
