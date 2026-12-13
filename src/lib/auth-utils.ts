export const PUBLISHER_ROLES = ["admin", "author"] as const;

export type AppRole = (typeof PUBLISHER_ROLES)[number];

export function canPublishWithRoles(roles: string[]): boolean {
  return roles.some((role) => PUBLISHER_ROLES.includes(role as AppRole));
}

export function isAdminWithRoles(roles: string[]): boolean {
  return roles.includes("admin");
}

export function canViewActivityWithRoles(roles: string[], isTopAdmin: boolean): boolean {
  return isTopAdmin || roles.includes("activity_viewer");
}
