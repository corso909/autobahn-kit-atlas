import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Download, FileText, Loader2 } from "lucide-react";

import { attachmentUrl, fetchAttachments, fetchEntry, formatDate, formatFileSize, imageUrl, readTime } from "@/lib/journal";

export const Route = createFileRoute("/blog/entry/$slug")({
  head: () => ({
    meta: [
      { title: "Journal Entry — BoostGeek" },
      {
        name: "description",
        content: "A shop-floor journal entry from the BoostGeek workshop: cars, parts, and notes.",
      },
      { property: "og:title", content: "Journal Entry — BoostGeek" },
      {
        property: "og:description",
        content: "A shop-floor journal entry from the BoostGeek workshop.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EntryPage,
});

function EntryPage() {
  const { slug } = Route.useParams();

  const { data, isLoading } = useQuery({
    queryKey: ["journal-entry", slug],
    queryFn: async () => {
      const entry = await fetchEntry(slug);
      if (!entry) return null;
      const attachments = await fetchAttachments(entry.id);
      const documents = await Promise.all(
        attachments.map(async (attachment) => ({
          ...attachment,
          url: await attachmentUrl(attachment.file_path),
        })),
      );
      return { entry, image: await imageUrl(entry.thumbnail_path), documents };
    },
  });

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="font-display font-expanded text-2xl font-black uppercase tracking-tight text-foreground">
          Entry not found
        </h1>
        <Link
          to="/blog"
          className="mt-8 inline-flex items-center gap-3 bg-primary px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary-foreground"
        >
          <ArrowLeft className="size-4" /> Back to the journal
        </Link>
      </div>
    );
  }

  const { entry, image, documents } = data;
  const paragraphs = entry.body.split(/\n{2,}/).filter((p) => p.trim().length > 0);

  return (
    <article>
      <div className="mx-auto max-w-3xl px-6 pt-16 md:pt-24">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Journal
        </Link>
        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.25em] text-primary">
          {entry.category}
          <span className="ml-3 font-normal normal-case tracking-normal text-muted-foreground">
            {formatDate(entry.created_at)} · {readTime(entry.body)}
          </span>
        </p>
        <h1 className="mt-4 font-display font-expanded text-3xl font-black uppercase leading-[1.05] tracking-tight text-foreground md:text-5xl">
          {entry.title}
        </h1>
        {entry.car && (
          <p className="mt-5 border-l-2 border-primary pl-4 text-sm font-semibold uppercase tracking-[0.2em] text-foreground">
            {entry.car}
          </p>
        )}
      </div>

      {image && (
        <div className="mx-auto max-w-5xl px-6 pt-12">
          <img
            src={image}
            alt={entry.car ? `${entry.car} — ${entry.title}` : entry.title}
            className="aspect-[8/5] w-full object-cover"
          />
        </div>
      )}

      <div className="mx-auto max-w-3xl px-6 py-14">
        {entry.summary && (
          <p className="text-lg leading-relaxed text-foreground">{entry.summary}</p>
        )}
        {paragraphs.map((paragraph, i) => (
          <p key={i} className="mt-6 whitespace-pre-line leading-relaxed text-muted-foreground">
            {paragraph}
          </p>
        ))}
      </div>

      {documents.length > 0 && (
        <section className="border-t border-border bg-secondary/40">
          <div className="mx-auto max-w-5xl px-6 py-14 md:py-20">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">Shop documents</p>
            <h2 className="mt-4 font-display font-expanded text-2xl font-black uppercase tracking-tight text-foreground md:text-4xl">
              Wiring diagrams &amp; PDF notes
            </h2>
            <div className="mt-10 space-y-10">
              {documents.map((document) => (
                <div key={document.id} className="border border-border bg-background">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border p-5">
                    <div className="flex min-w-0 items-center gap-3">
                      <FileText className="size-5 shrink-0 text-primary" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{document.file_name}</p>
                        <p className="mt-1 text-xs text-muted-foreground">PDF · {formatFileSize(document.file_size)}</p>
                      </div>
                    </div>
                    <a
                      href={document.url}
                      target="_blank"
                      rel="noreferrer"
                      download={document.file_name}
                      className="inline-flex items-center gap-2 border border-border px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-foreground transition-colors hover:border-primary hover:text-primary"
                    >
                      <Download className="size-4" /> Open / download
                    </a>
                  </div>
                  <iframe
                    src={`${document.url}#view=FitH`}
                    title={`${document.file_name} PDF preview`}
                    className="h-[70vh] min-h-128 w-full bg-background"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
