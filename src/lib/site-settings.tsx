import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import { defaultSiteSettings, siteSettingsSchema, type SiteSettings } from "@/lib/site-settings-schema";

export const SITE_ASSETS_BUCKET = "site-assets";
export const DEFAULT_THEME_STORAGE_KEY = "boostgeek-default-theme";

interface SiteSettingsValue {
  settings: SiteSettings;
  logoUrl: string | null;
  heroUrl: string | null;
  loading: boolean;
}

const SiteSettingsContext = createContext<SiteSettingsValue>({
  settings: defaultSiteSettings,
  logoUrl: null,
  heroUrl: null,
  loading: true,
});

async function fetchSiteSettings(): Promise<SiteSettings> {
  const { data, error } = await supabase.from("site_settings").select("*").eq("id", true).maybeSingle();
  if (error) throw error;
  if (!data) return defaultSiteSettings;
  const parsed = siteSettingsSchema.safeParse(data);
  return parsed.success ? parsed.data : defaultSiteSettings;
}

async function signedAssetUrl(path: string | null): Promise<string | null> {
  if (!path) return null;
  const { data, error } = await supabase.storage
    .from(SITE_ASSETS_BUCKET)
    .createSignedUrl(path, 60 * 60 * 24 * 7);
  if (error) throw error;
  return data.signedUrl;
}

function readableForeground(hex: string): string {
  const red = Number.parseInt(hex.slice(1, 3), 16);
  const green = Number.parseInt(hex.slice(3, 5), 16);
  const blue = Number.parseInt(hex.slice(5, 7), 16);
  const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
  return luminance > 0.62 ? "#111318" : "#ffffff";
}

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const settingsQuery = useQuery({ queryKey: ["site-settings"], queryFn: fetchSiteSettings });
  const settings = settingsQuery.data ?? defaultSiteSettings;

  const logoQuery = useQuery({
    queryKey: ["site-asset", settings.logo_path],
    queryFn: () => signedAssetUrl(settings.logo_path),
    enabled: Boolean(settings.logo_path),
  });
  const heroQuery = useQuery({
    queryKey: ["site-asset", settings.hero_path],
    queryFn: () => signedAssetUrl(settings.hero_path),
    enabled: Boolean(settings.hero_path),
  });

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--primary", settings.accent_color);
    root.style.setProperty("--ring", settings.accent_color);
    root.style.setProperty("--sidebar-primary", settings.accent_color);
    root.style.setProperty("--sidebar-ring", settings.accent_color);
    root.style.setProperty("--primary-foreground", readableForeground(settings.accent_color));
    localStorage.setItem(DEFAULT_THEME_STORAGE_KEY, settings.default_theme);
  }, [settings.accent_color, settings.default_theme]);

  return (
    <SiteSettingsContext.Provider value={{
      settings,
      logoUrl: logoQuery.data ?? null,
      heroUrl: heroQuery.data ?? null,
      loading: settingsQuery.isLoading,
    }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
