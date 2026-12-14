import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/files")({
  server: { handlers: { GET: async ({ request }) => {
    const { servePublicFile } = await import("@/lib/public-files.server");
    return servePublicFile(request);
  } } },
});