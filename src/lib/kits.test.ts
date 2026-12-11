import { describe, expect, it } from "vitest";
import { emptyKit, kitSchema, priceToCents } from "./kits";
describe("kit catalog", () => {
  it("starts without a fabricated kit price", () => { expect(emptyKit.price_cents).toBeNull(); });
  it("stores a concrete decimal price in cents", () => { expect(priceToCents("349.95")).toBe(34995); });
  it("requires a photo, description, and price before publishing", () => {
    expect(kitSchema.safeParse({ ...emptyKit, title: "Front mount intake kit", is_published: true }).success).toBe(false);
    expect(kitSchema.safeParse({ ...emptyKit, title: "Front mount intake kit", description: "Kit specifications", thumbnail_path: "kits/test.jpg", price_cents: 34995, is_published: true }).success).toBe(true);
  });
});
