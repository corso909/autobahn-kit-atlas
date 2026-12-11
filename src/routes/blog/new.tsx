import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, FileText, ImagePlus, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { BUCKET, PDF_BUCKET, slugify, validatePdf } from "@/lib/journal";

export const Route = createFileRoute("/blog/new")({
  head: () => ({
    meta: [
      { title: "New Journal Entry — BoostGeek" },
      {
        name: "description",
        content: "Add a new car write-up to the BoostGeek shop journal with a photo thumbnail.",
      },
      { property: "og:title", content: "New Journal Entry — BoostGeek" },
      {
        property: "og:description",
        content: "Add a new car write-up to the BoostGeek shop journal.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: NewEntry,
});

function NewEntry() {
  const navigate = useNavigate();
  const { session, loading, canPublish } = useAuth();

  const [title, setTitle] = useState("");
  const [car, setCar] = useState("");
  const [category, setCategory] = useState("Build Log");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!session || !canPublish) return;
    setBusy(true);
    setError(null);

    let thumbnailPath: string | null = null;
    let pdfPath: string | null = null;
    let entryId: string | null = null;

    try {
      if (pdfFile) {
        const pdfError = validatePdf(pdfFile);
        if (pdfError) throw new Error(pdfError);
      }

      if (file) {
        const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
        const path = `${session.user.id}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(path, file, { contentType: file.type, upsert: false });
        if (uploadError) throw uploadError;
        thumbnailPath = path;
      }

      if (pdfFile) {
        const path = `${session.user.id}/${crypto.randomUUID()}.pdf`;
        const { error: uploadError } = await supabase.storage
          .from(PDF_BUCKET)
          .upload(path, pdfFile, { contentType: "application/pdf", upsert: false });
        if (uploadError) throw uploadError;
        pdfPath = path;
      }

      const slug = `${slugify(title) || "entry"}-${Math.random().toString(36).slice(2, 6)}`;
      const { data: inserted, error: insertError } = await supabase.from("journal_entries").insert({
        author_id: session.user.id,
        slug,
        title: title.trim(),
        car: car.trim() || null,
        category: category.trim() || "Journal",
        summary: summary.trim() || null,
        body,
        thumbnail_path: thumbnailPath,
      }).select("id").single();
      if (insertError) throw insertError;
      entryId = inserted.id;

      if (pdfFile && pdfPath) {
        const { error: attachmentError } = await supabase.from("journal_attachments").insert({
          entry_id: inserted.id,
          file_name: pdfFile.name,
          file_path: pdfPath,
          file_size: pdfFile.size,
        });
        if (attachmentError) throw attachmentError;
      }

      await navigate({ to: "/blog/entry/$slug", params: { slug } });
    } catch (err) {
      if (entryId) await supabase.from("journal_entries").delete().eq("id", entryId);
      if (thumbnailPath) await supabase.storage.from(BUCKET).remove([thumbnailPath]);
      if (pdfPath) await supabase.storage.from(PDF_BUCKET).remove([pdfPath]);
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!session) return <div className="mx-auto max-w-xl px-6 py-24"><h1 className="font-display text-3xl font-black uppercase">Sign in to publish</h1><Button asChild className="mt-6"><Link to="/auth">Sign in</Link></Button></div>;

  if (session && !canPublish) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="font-display font-expanded text-2xl font-black uppercase tracking-tight text-foreground">
          Not an authorized author
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          This account can read the journal but can&apos;t publish. Ask a shop admin to grant
          author access.
        </p>
        <Link
          to="/blog"
          className="mt-8 inline-flex items-center gap-3 bg-primary px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground"
        >
          <ArrowLeft className="size-4" /> Back to the journal
        </Link>
      </div>
    );
  }

  const inputClass =
    "mt-2 w-full border border-input bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary";
  const labelClass =
    "block text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground";

  return (
    <section className="mx-auto max-w-3xl px-6 py-16 md:py-20">
      <Link
        to="/blog"
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Journal
      </Link>

      <h1 className="mt-8 font-display font-expanded text-3xl font-black uppercase leading-tight tracking-tight text-foreground md:text-4xl">
        New journal entry
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Dump the info, drop a photo, hit publish. Nothing else required.
      </p>

      <form onSubmit={onSubmit} className="mt-12 space-y-8">
        <div>
          <label htmlFor="title" className={labelClass}>
            Title
          </label>
          <input
            id="title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="RS3 gearbox teardown"
            className={inputClass}
          />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label htmlFor="car" className={labelClass}>
              Car
            </label>
            <input
              id="car"
              value={car}
              onChange={(e) => setCar(e.target.value)}
              placeholder="2019 Audi RS3 8V"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="category" className={labelClass}>
              Category
            </label>
            <input
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="summary" className={labelClass}>
            One-line summary
          </label>
          <input
            id="summary"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="What happened, in a sentence."
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="body" className={labelClass}>
            The info dump
          </label>
          <textarea
            id="body"
            required
            rows={14}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={"Notes, specs, parts, torque figures — anything.\n\nBlank lines start a new paragraph."}
            className={`${inputClass} resize-y font-sans leading-relaxed`}
          />
        </div>

        <div>
          <span className={labelClass}>Thumbnail photo</span>
          <label
            htmlFor="thumbnail"
            className="mt-2 flex cursor-pointer items-center gap-4 border border-dashed border-border bg-secondary/40 px-5 py-5 transition-colors hover:border-primary"
          >
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Selected thumbnail preview"
                className="size-20 shrink-0 object-cover"
              />
            ) : (
              <span className="flex size-20 shrink-0 items-center justify-center bg-background">
                <ImagePlus className="size-6 text-muted-foreground" />
              </span>
            )}
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              {file ? file.name : "Upload a photo"}
            </span>
          </label>
          <input
            id="thumbnail"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </div>

        <div>
          <span className={labelClass}>Wiring diagram or PDF notes (optional)</span>
          <label
            htmlFor="pdf"
            className="mt-2 flex cursor-pointer items-center gap-4 border border-dashed border-border bg-secondary/40 px-5 py-5 transition-colors hover:border-primary"
          >
            <span className="flex size-20 shrink-0 items-center justify-center bg-background">
              <FileText className="size-7 text-primary" />
            </span>
            <span>
              <span className="block text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                {pdfFile ? pdfFile.name : "Attach a PDF"}
              </span>
              <span className="mt-2 block text-xs text-muted-foreground">PDF only, up to 25 MB. Readers can view or download it.</span>
            </span>
          </label>
          <input
            id="pdf"
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              const selected = e.target.files?.[0] ?? null;
              setPdfFile(selected);
              setError(selected ? validatePdf(selected) : null);
            }}
          />
        </div>

        {error && <p className="text-sm text-primary">{error}</p>}

        <Button
          type="submit"
          disabled={busy}
          className="inline-flex items-center justify-center gap-2 bg-primary px-10 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
        >
          {busy && <Loader2 className="size-4 animate-spin" />}
          Publish entry
        </Button>
      </form>
    </section>
  );
}
