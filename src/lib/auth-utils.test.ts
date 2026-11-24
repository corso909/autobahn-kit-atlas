import { describe, expect, it } from "vitest";

import { canPublishWithRoles, isAdminWithRoles } from "./auth-utils";

describe("publishing roles", () => {
  it("allows authors to create posts and upload journal files", () => {
    expect(canPublishWithRoles(["author"])).toBe(true);
  });

  it("allows admins to create posts and upload journal files", () => {
    expect(canPublishWithRoles(["admin"])).toBe(true);
  });

  it("does not grant publishing access to accounts without a role", () => {
    expect(canPublishWithRoles([])).toBe(false);
  });

  it("reserves site and account administration for admins", () => {
    expect(isAdminWithRoles(["author"])).toBe(false);
    expect(isAdminWithRoles(["admin"])).toBe(true);
  });
});
