import { describe, expect, it } from "vitest";

import { canPublishWithRoles, canViewActivityWithRoles, isAdminWithRoles } from "./auth-utils";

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

describe("activity log access", () => {
  it("allows the first admin even without a separate viewer role", () => {
    expect(canViewActivityWithRoles(["admin"], true)).toBe(true);
  });

  it("allows an account explicitly approved by the top admin", () => {
    expect(canViewActivityWithRoles(["activity_viewer"], false)).toBe(true);
  });

  it("does not open the log to another admin without approval", () => {
    expect(canViewActivityWithRoles(["admin"], false)).toBe(false);
  });

  it("does not open the log to authors or accounts without roles", () => {
    expect(canViewActivityWithRoles(["author"], false)).toBe(false);
    expect(canViewActivityWithRoles([], false)).toBe(false);
  });

  it("does not grant author or site-admin privileges to log viewers", () => {
    expect(canPublishWithRoles(["activity_viewer"])).toBe(false);
    expect(isAdminWithRoles(["activity_viewer"])).toBe(false);
  });
});
