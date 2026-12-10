import { useEffect, useId, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ImagePlus, Loader2, Plus, Save, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { saveSiteSettings } from "@/lib/admin.functions";
import { SITE_ASSETS_BUCKET, useSiteSettings } from "@/lib/site-settings";
import {
  type EditableInfoCategory,
  type EditableService,
  type SiteSettings,
} from "@/lib/site-settings-schema";

type EditorTab = "branding" | "home" | "services" | "info" | "contact" | "pages";

const tabs: { id: EditorTab; label: string }[] = [
  { id: "branding", label: "Branding & colors" },
  { id: "home", label: "Homepage" },
  { id: "pages", label: "Page headings" },
  { id: "services", label: "Services" },
  { id: "info", label: "Info pages" },
  { id: "contact", label: "Contact & footer" },
];

const inputClass = "mt-2 w-full border border-input bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary";
const labelClass = "block text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground";
const removeButtonClass = "inline-flex items-center gap-2 border border-border px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:border-primary hover:text-primary";

function Field({ label, value, onChange, multiline = false, type = "text", placeholder }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  type?: "text" | "email" | "color";
  placeholder?: string;
}) {
  const id = useId();
  return (
    <label htmlFor={id} className={labelClass}>
      {label}
      {multiline ? (
        <textarea id={id} value={value} onChange={(event) => onChange(event.target.value)} rows={5} placeholder={placeholder} className={`${inputClass} resize-y leading-relaxed normal-case tracking-normal`} />
      ) : (
        <input id={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={`${inputClass} normal-case tracking-normal ${type === "color" ? "h-12 cursor-pointer p-1" : ""}`} />
      )}
    </label>
  );
}

export function SiteContentEditor() {
  const { settings, loading } = useSiteSettings();
  const queryClient = useQueryClient();
  const saveSettings = useServerFn(saveSiteSettings);
  const [form, setForm] = useState<SiteSettings>(settings);
  const [activeTab, setActiveTab] = useState<EditorTab>("branding");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setForm(settings), [settings]);

  function update<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setMessage(null);
  }

  function updateService(index: number, patch: Partial<EditableService>) {
    setForm((current) => ({
      ...current,
      services: current.services.map((service, itemIndex) => itemIndex === index ? { ...service, ...patch } : service),
    }));
  }

  function updateInfo(index: number, patch: Partial<EditableInfoCategory>) {
    setForm((current) => ({
      ...current,
      info_categories: current.info_categories.map((category, itemIndex) => itemIndex === index ? { ...category, ...patch } : category),
    }));
  }

  async function uploadAsset(kind: string, file: File | undefined) {
    if (!file) return;
    setError(null);
    setMessage(null);
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Site images must be smaller than 10 MB.");
      return;
    }
    setUploading(kind);
    try {
      const extension = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
      const path = `${kind}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from(SITE_ASSETS_BUCKET).upload(path, file, {
        contentType: file.type,
        upsert: false,
      });
      if (uploadError) throw uploadError;
      if (kind === "logo" || kind === "hero") update(kind === "logo" ? "logo_path" : "hero_path", path);
      else if (kind.startsWith("service-")) updateService(Number(kind.slice(8)), { image: path });
      else {
        const page = form.page_content[kind];
        if (page) update("page_content", { ...form.page_content, [kind]: { ...page, image_path: path } });
      }
      setMessage(`${kind === "logo" ? "Logo" : "Hero image"} uploaded. Save changes to publish it.`);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The image could not be uploaded.");
    } finally {
      setUploading(null);
    }
  }

  async function submit() {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await saveSettings({ data: form });
      await queryClient.invalidateQueries({ queryKey: ["site-settings"] });
      setMessage("Site changes saved and published.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Site changes could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center gap-3 border border-border p-12 text-sm text-muted-foreground"><Loader2 className="size-5 animate-spin" /> Loading site settings</div>;
  }

  return (
    <section aria-labelledby="customize-heading" className="border-t border-border pt-14">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">Site customization</p>
          <h2 id="customize-heading" className="mt-3 font-display font-expanded text-2xl font-black uppercase tracking-tight text-foreground">Make it yours</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">Edit each area, then save once to publish every change. Existing photos stay in place until you replace them.</p>
        </div>
        <Button type="button" onClick={() => void submit()} disabled={saving || uploading !== null} className="inline-flex items-center gap-2 bg-primary px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          {saving ? "Saving" : "Save site changes"}
        </Button>
      </div>

      <div className="mt-8 flex flex-wrap gap-px border border-border bg-border" role="tablist" aria-label="Site customization sections">
        {tabs.map((tab) => (
          <Button key={tab.id} type="button" role="tab" aria-selected={activeTab === tab.id} onClick={() => setActiveTab(tab.id)} className={`grow px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors ${activeTab === tab.id ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:text-foreground"}`}>
            {tab.label}
          </Button>
        ))}
      </div>

      {message && <p role="status" className="mt-5 border border-border bg-secondary/40 p-4 text-sm text-foreground">{message}</p>}
      {error && <p role="alert" className="mt-5 border border-primary p-4 text-sm text-primary">{error}</p>}

      <div className="mt-8 border border-border p-6 md:p-8" role="tabpanel">
        {activeTab === "branding" && (
          <div className="grid gap-8 md:grid-cols-2">
            <Field label="Site name" value={form.site_name} onChange={(value) => update("site_name", value)} />
            <Field label="Short tagline" value={form.tagline} onChange={(value) => update("tagline", value)} />
            <Field label="Accent color" type="color" value={form.accent_color} onChange={(value) => update("accent_color", value)} />
            <label className={labelClass}>Default appearance for new visitors
              <select value={form.default_theme} onChange={(event) => update("default_theme", event.target.value as SiteSettings["default_theme"])} className={`${inputClass} normal-case tracking-normal`}>
                <option value="system">Match visitor’s device</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>
            <div className="border border-border p-5">
              <span className={labelClass}>Custom logo</span>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">PNG, JPG, WebP, or SVG up to 10 MB. The original red BG badge is used by default.</p>
              <label className="mt-4 inline-flex cursor-pointer items-center gap-2 border border-border px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-foreground hover:border-primary">
                {uploading === "logo" ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />} Upload logo
                <input type="file" accept="image/*" className="hidden" onChange={(event) => void uploadAsset("logo", event.target.files?.[0])} />
              </label>
              {form.logo_path && <p className="mt-3 break-all text-xs text-muted-foreground">New logo ready: {form.logo_path}</p>}
            </div>
            <div className="border border-border p-5">
              <span className={labelClass}>Homepage hero image</span>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">A wide, high-resolution photo works best. Maximum 10 MB.</p>
              <label className="mt-4 inline-flex cursor-pointer items-center gap-2 border border-border px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-foreground hover:border-primary">
                {uploading === "hero" ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />} Upload hero image
                <input type="file" accept="image/*" className="hidden" onChange={(event) => void uploadAsset("hero", event.target.files?.[0])} />
              </label>
              <Button variant="outline" type="button" onClick={() => update("hero_path", null)}>Remove homepage picture</Button>
              {form.hero_path && <p className="mt-3 break-all text-xs text-muted-foreground">New hero ready: {form.hero_path}</p>}
            </div>
          </div>
        )}

        {activeTab === "pages" && (
          <div className="space-y-10">
            {Object.entries(form.page_content).map(([key, page]) => (
              <div key={key} className="border-b border-border pb-8">
                <h3 className="mb-6 font-display text-lg font-bold uppercase">{key}</h3>
                <div className="grid gap-6 md:grid-cols-2">
                  <Field label={`${key} heading`} value={page.title} onChange={(title) => update("page_content", { ...form.page_content, [key]: { ...page, title } })} />
                  <Field label={`${key} subheading`} value={page.eyebrow} onChange={(eyebrow) => update("page_content", { ...form.page_content, [key]: { ...page, eyebrow } })} />
                  <div className="md:col-span-2"><Field label={`${key} description`} multiline value={page.description} onChange={(description) => update("page_content", { ...form.page_content, [key]: { ...page, description } })} /></div>
                  <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={page.visible} onChange={(event) => update("page_content", { ...form.page_content, [key]: { ...page, visible: event.target.checked } })} />Show in site navigation</label>
                  <label className="cursor-pointer text-sm"><ImagePlus className="mr-2 inline size-4" />Upload page picture<input aria-label={`${key} page picture`} type="file" accept="image/*" onChange={(event) => void uploadAsset(key, event.target.files?.[0])} /></label>
                  <Button variant="outline" type="button" onClick={() => update("page_content", { ...form.page_content, [key]: { ...page, image_path: null } })}>Remove page picture</Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "home" && (
          <div className="grid gap-8">
            <div className="grid gap-8 md:grid-cols-2">
              <Field label="Eyebrow text" value={form.home_eyebrow} onChange={(value) => update("home_eyebrow", value)} />
              <Field label="Main headline" value={form.home_title} onChange={(value) => update("home_title", value)} />
            </div>
            <Field label="Homepage introduction" value={form.home_description} onChange={(value) => update("home_description", value)} multiline />
            <div className="grid gap-8 md:grid-cols-2">
              <Field label="Primary button" value={form.primary_cta_label} onChange={(value) => update("primary_cta_label", value)} />
              <Field label="Secondary button" value={form.secondary_cta_label} onChange={(value) => update("secondary_cta_label", value)} />
              <Field label="Bottom callout headline" value={form.cta_title} onChange={(value) => update("cta_title", value)} />
              <Field label="Bottom callout button" value={form.cta_button_label} onChange={(value) => update("cta_button_label", value)} />
            </div>
          </div>
        )}

        {activeTab === "services" && (
          <div className="space-y-8">
            {form.services.map((service, index) => (
              <details key={service.id} className="group border border-border" open={index === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-display font-expanded text-sm font-bold uppercase tracking-tight text-foreground">
                  <span>{String(index + 1).padStart(2, "0")} — {service.title}</span><span className="text-primary group-open:rotate-45">+</span>
                </summary>
                <div className="grid gap-6 border-t border-border p-5 md:grid-cols-2">
                  <label className="text-sm">Service picture<input aria-label={`Service ${index + 1} picture`} type="file" accept="image/*" onChange={(event) => void uploadAsset(`service-${index}`, event.target.files?.[0])} /></label>
                  <Field label="Service title" value={service.title} onChange={(value) => updateService(index, { title: value })} />
                  <Field label="Image description" value={service.imageAlt} onChange={(value) => updateService(index, { imageAlt: value })} />
                  <div className="md:col-span-2"><Field label="Short tagline" value={service.tagline} onChange={(value) => updateService(index, { tagline: value })} multiline /></div>
                  <div className="md:col-span-2"><Field label="Full description" value={service.description} onChange={(value) => updateService(index, { description: value })} multiline /></div>
                  <div className="md:col-span-2"><Field label="Included work — one item per line" value={service.points.join("\n")} onChange={(value) => updateService(index, { points: value.split("\n").filter((point) => point.trim()) })} multiline /></div>
                  <Button type="button" onClick={() => update("services", form.services.filter((_, itemIndex) => itemIndex !== index))} className={removeButtonClass}><Trash2 className="size-4" /> Remove service</Button>
                </div>
              </details>
            ))}
            <Button type="button" onClick={() => update("services", [...form.services, {
              id: crypto.randomUUID(),
              title: "New service",
              tagline: "Describe this service in one sentence.",
              description: "Explain the work, the process, and what customers can expect.",
              points: ["First included item"],
              image: "",
              imageAlt: "BoostGeek service",
            }])} className="inline-flex items-center gap-2 border border-border px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-foreground hover:border-primary"><Plus className="size-4" /> Add service</Button>
            <Field label="Also in the shop — one item per line" value={form.also_in_shop.join("\n")} onChange={(value) => update("also_in_shop", value.split("\n").filter((item) => item.trim()))} multiline />
          </div>
        )}

        {activeTab === "info" && (
          <div className="space-y-8">
            {form.info_categories.map((category, categoryIndex) => (
              <details key={category.id} className="group border border-border" open={categoryIndex === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-display font-expanded text-sm font-bold uppercase tracking-tight text-foreground">
                  <span>{category.title}</span><span className="text-primary group-open:rotate-45">+</span>
                </summary>
                <div className="space-y-6 border-t border-border p-5">
                  <div className="grid gap-6 md:grid-cols-2">
                    <Field label="Category title" value={category.title} onChange={(value) => updateInfo(categoryIndex, { title: value })} />
                    <Field label="Category introduction" value={category.blurb} onChange={(value) => updateInfo(categoryIndex, { blurb: value })} />
                  </div>
                  {category.entries.map((entry, entryIndex) => (
                    <div key={entryIndex} className="grid gap-5 border border-border p-4">
                      <Field label="Topic" value={entry.term} onChange={(value) => updateInfo(categoryIndex, { entries: category.entries.map((item, index) => index === entryIndex ? { ...item, term: value } : item) })} />
                      <Field label="Information" value={entry.detail} onChange={(value) => updateInfo(categoryIndex, { entries: category.entries.map((item, index) => index === entryIndex ? { ...item, detail: value } : item) })} multiline />
                      <Button type="button" onClick={() => updateInfo(categoryIndex, { entries: category.entries.filter((_, index) => index !== entryIndex) })} className={`${removeButtonClass} justify-self-start`}><Trash2 className="size-4" /> Remove topic</Button>
                    </div>
                  ))}
                  <div className="flex flex-wrap gap-3">
                    <Button type="button" onClick={() => updateInfo(categoryIndex, { entries: [...category.entries, { term: "New topic", detail: "Add the useful technical information here." }] })} className="inline-flex items-center gap-2 border border-border px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground hover:border-primary"><Plus className="size-4" /> Add topic</Button>
                    <Button type="button" onClick={() => update("info_categories", form.info_categories.filter((_, index) => index !== categoryIndex))} className={removeButtonClass}><Trash2 className="size-4" /> Remove category</Button>
                  </div>
                </div>
              </details>
            ))}
            <Button type="button" onClick={() => update("info_categories", [...form.info_categories, { id: crypto.randomUUID(), title: "New category", blurb: "What this category covers.", entries: [{ term: "New topic", detail: "Add the useful technical information here." }] }])} className="inline-flex items-center gap-2 border border-border px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-foreground hover:border-primary"><Plus className="size-4" /> Add info category</Button>
          </div>
        )}

        {activeTab === "contact" && (
          <div className="grid gap-8 md:grid-cols-2">
            <Field label="Phone number" value={form.contact_phone} onChange={(value) => update("contact_phone", value)} placeholder="+1 555 010 4400" />
            <Field label="Email address" type="email" value={form.contact_email} onChange={(value) => update("contact_email", value)} placeholder="service@boostgeek.com" />
            <Field label="Workshop address" value={form.contact_address} onChange={(value) => update("contact_address", value)} placeholder="123 Workshop Lane, Detroit, MI" />
            <Field label="Opening hours" value={form.contact_hours} onChange={(value) => update("contact_hours", value)} placeholder="Mon–Fri, 8:00–17:00" />
            <div className="md:col-span-2"><Field label="Footer description" value={form.footer_text} onChange={(value) => update("footer_text", value)} multiline /></div>
            <p className="text-xs leading-relaxed text-muted-foreground md:col-span-2">Only filled-in contact items appear in the footer. Leave any item blank to hide it.</p>
          </div>
        )}
      </div>
    </section>
  );
}
