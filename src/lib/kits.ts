import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Kit = Tables<"kits">;
export const kitSchema = z.object({
  title: z.string().trim().min(1).max(200),
  fitment: z.string().trim().max(500),
  description: z.string().trim().max(10000),
  thumbnail_path: z.string().nullable(),
  price_cents: z.number().int().positive().max(100000000).nullable(),
  currency: z.enum(["USD", "CAD", "EUR", "GBP"]),
  available: z.boolean(),
  is_published: z.boolean(),
}).superRefine((kit, ctx) => {
  if (kit.is_published && (!kit.thumbnail_path || !kit.description || !kit.price_cents)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Add a picture, description, and price before publishing." });
  }
});
export type KitInput = z.infer<typeof kitSchema>;
export const emptyKit: KitInput = { title: "", fitment: "", description: "", thumbnail_path: null, price_cents: null, currency: "USD", available: true, is_published: false };
export function priceToCents(value: string): number | null {
  if (!value.trim()) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(value)) throw new Error("Enter a price with up to two decimal places.");
  return Math.round(Number(value) * 100);
}
export function formatKitPrice(kit: Pick<Kit, "price_cents" | "currency">) {
  return kit.price_cents ? new Intl.NumberFormat("en-US", { style: "currency", currency: kit.currency }).format(kit.price_cents / 100) : "Price not set";
}
export async function fetchKits(admin = false) {
  let query = supabase.from("kits").select("*").order("created_at", { ascending: false }).limit(100);
  if (!admin) query = query.eq("is_published", true);
  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}
