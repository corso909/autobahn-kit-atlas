import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Loader2, Plus, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StoredImage } from "@/components/editable-page-heading";
import { supabase } from "@/integrations/supabase/client";
import { SITE_ASSETS_BUCKET } from "@/lib/site-settings";
import { emptyKit, fetchKits, formatKitPrice, kitSchema, priceToCents, type Kit, type KitInput } from "@/lib/kits";

const inputClass = "mt-2 w-full border border-input bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary";
export function KitManager() {
  const client = useQueryClient();
  const kitsQuery = useQuery({ queryKey: ["admin-kits"], queryFn: () => fetchKits(true) });
  const [editing, setEditing] = useState<string | null | undefined>(undefined);
  const [form, setForm] = useState<KitInput>(emptyKit);
  const [price, setPrice] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  function edit(kit?: Kit) {
    setEditing(kit?.id ?? null); setForm(kit ? kitSchema.parse(kit) : { ...emptyKit });
    setPrice(kit?.price_cents ? (kit.price_cents / 100).toFixed(2) : ""); setError(""); setMessage("");
  }
  async function upload(file: File | undefined) {
    if (!file) return;
    setError(""); setBusy(true);
    try {
      if (!file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) throw new Error("Choose an image smaller than 10 MB.");
      const path = `kits/${crypto.randomUUID()}.${file.name.split(".").pop() ?? "jpg"}`;
      const { error } = await supabase.storage.from(SITE_ASSETS_BUCKET).upload(path, file, { contentType: file.type });
      if (error) throw error;
      setForm((current) => ({ ...current, thumbnail_path: path }));
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Picture upload failed."); }
    finally { setBusy(false); }
  }
  async function save(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const parsed = kitSchema.safeParse({ ...form, price_cents: priceToCents(price) });
      if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Check the kit details.");
      const { error } = editing ? await supabase.from("kits").update(parsed.data).eq("id", editing) : await supabase.from("kits").insert(parsed.data);
      if (error) throw error;
      await Promise.all([client.invalidateQueries({ queryKey: ["admin-kits"] }), client.invalidateQueries({ queryKey: ["kits"] })]);
      setEditing(undefined); setMessage("Kit saved.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Could not save the kit."); }
    finally { setBusy(false); }
  }
  return <section className="border-t border-border pt-12" aria-labelledby="kit-manager-heading">
    <div className="flex flex-wrap items-center justify-between gap-4"><h2 id="kit-manager-heading" className="font-display text-2xl font-black uppercase">Kit catalog</h2><Button onClick={() => edit()}><Plus />Add kit</Button></div>
    <p className="mt-4 text-sm text-muted-foreground">Only admins manage kits. Checkout is off until payments are connected.</p>
    {message && <p role="status" className="mt-4 text-sm">{message}</p>}
    {error && <p role="alert" className="mt-4 text-sm text-primary">{error}</p>}
    {kitsQuery.isError && <p role="alert" className="mt-4 text-primary">Could not load kits.</p>}
    <ul className="mt-6 divide-y divide-border border-y border-border">{(kitsQuery.data ?? []).map((kit) => <li key={kit.id} className="flex flex-wrap items-center justify-between gap-4 py-5"><div><h3 className="font-semibold">{kit.title}</h3><p className="mt-1 text-sm text-muted-foreground">{kit.fitment} · {formatKitPrice(kit)} · {kit.is_published ? "Published" : "Draft"}</p></div><Button variant="outline" onClick={() => edit(kit)}>Edit kit</Button></li>)}</ul>
    {editing !== undefined && <form onSubmit={save} className="mt-8 grid gap-6 border border-border p-6 md:grid-cols-2">
      <h3 className="font-display text-lg font-bold uppercase md:col-span-2">{editing ? "Edit kit" : "New kit"}</h3>
      <label className="text-xs font-semibold uppercase">Kit name<input required maxLength={200} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} /></label>
      <label className="text-xs font-semibold uppercase">Fitment<input value={form.fitment} maxLength={500} onChange={(e) => setForm({ ...form, fitment: e.target.value })} className={inputClass} /></label>
      <label className="text-xs font-semibold uppercase md:col-span-2">Description<textarea rows={6} maxLength={10000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} /></label>
      <label className="text-xs font-semibold uppercase">Price<input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" className={inputClass} /></label>
      <label className="text-xs font-semibold uppercase">Currency<select value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value as KitInput["currency"] })} className={inputClass}>{["USD","CAD","EUR","GBP"].map((currency) => <option key={currency}>{currency}</option>)}</select></label>
      <label className="flex cursor-pointer items-center gap-3 border border-dashed border-border p-5 md:col-span-2"><ImagePlus className="size-6 text-primary" /><span className="text-sm">Upload kit thumbnail</span><input aria-label="Kit thumbnail" type="file" accept="image/*" disabled={busy} onChange={(e) => void upload(e.target.files?.[0])} /></label>
      {form.thumbnail_path && <div className="md:col-span-2"><StoredImage path={form.thumbnail_path} alt={form.title} className="h-48 max-w-full object-contain" /><Button variant="outline" type="button" onClick={() => setForm({ ...form, thumbnail_path: null })}>Remove picture</Button></div>}
      <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={form.available} onChange={(e) => setForm({ ...form, available: e.target.checked })} />Available</label>
      <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} />Publish on website</label>
      <div className="flex flex-wrap gap-3 md:col-span-2"><Button type="submit" disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <Save />}Save kit</Button><Button variant="outline" type="button" onClick={() => setEditing(undefined)}>Cancel</Button></div>
    </form>}
  </section>;
}
