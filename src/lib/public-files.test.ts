import { describe, expect, it } from "vitest";
import { isPublicFileBucket, isReferencedSiteAsset, publicFileUrl } from "./public-files";

describe("public file references", () => {
  it("serves only supported public-content buckets", () => {
    expect(isPublicFileBucket("site-assets")).toBe(true);
    expect(isPublicFileBucket("private-accounts")).toBe(false);
  });
  it("encodes paths without exposing a storage signature", () => {
    expect(publicFileUrl("journal-documents", "owner/a & b.pdf")).toBe("/api/files?bucket=journal-documents&path=owner%2Fa+%26+b.pdf");
  });
  it("denies site files that are no longer referenced", () => {
    expect(isReferencedSiteAsset({ hero_path: null, page_content: {}, services: [] }, "removed.png")).toBe(false);
  });
  it("accepts current logo, page and service pictures", () => {
    expect(isReferencedSiteAsset({ logo_path: "logo.png" }, "logo.png")).toBe(true);
    expect(isReferencedSiteAsset({ page_content: { blog: { image_path: "page.png" } } }, "page.png")).toBe(true);
    expect(isReferencedSiteAsset({ services: [{ image: "service.png" }] }, "service.png")).toBe(true);
  });
});