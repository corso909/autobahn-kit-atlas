import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { siteSettingsSchema } from "@/lib/site-settings-schema";

async function assertAdmin(supabase: SupabaseClient<Database>, userId: string) {
  setResponseHeader("Cache-Control", "private, no-store");
  const { data, error } = await supabase.rpc("has_role", {
    _user_id: userId,
    _role: "admin",
  });
  if (error || data !== true) throw new Error("Admin access required.");
}

async function assertTopAdmin(supabase: SupabaseClient<Database>, userId: string) {
  setResponseHeader("Cache-Control", "private, no-store");
  const { data, error } = await supabase.rpc("is_top_admin", { _user_id: userId });
  if (error || data !== true) throw new Error("Top admin access required.");
}

async function assertActivityViewer(supabase: SupabaseClient<Database>, userId: string) {
  setResponseHeader("Cache-Control", "private, no-store");
  const [topAdminResponse, viewerResponse] = await Promise.all([
    supabase.rpc("is_top_admin", { _user_id: userId }),
    supabase.rpc("has_role", { _user_id: userId, _role: "activity_viewer" }),
  ]);
  if (topAdminResponse.error || viewerResponse.error) {
    throw new Error("Could not verify activity log access.");
  }
  if (topAdminResponse.data !== true && viewerResponse.data !== true) {
    throw new Error("Activity log access required.");
  }
}

export const listAdminUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [usersResponse, rolesResponse, topAdminResponse] = await Promise.all([
      supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      supabaseAdmin
        .from("user_roles")
        .select("id, user_id, role, created_at")
        .order("created_at", { ascending: true })
        .order("id", { ascending: true })
        .limit(5000),
      supabaseAdmin.from("top_admin_identity").select("user_id").eq("id", true).maybeSingle(),
    ]);
    if (usersResponse.error) throw usersResponse.error;
    if (rolesResponse.error) throw rolesResponse.error;
    if (topAdminResponse.error) throw topAdminResponse.error;

    const topAdminId = topAdminResponse.data?.user_id ?? null;
    const rolesByUser = new Map<string, string[]>();
    for (const row of rolesResponse.data ?? []) {
      rolesByUser.set(row.user_id, [...(rolesByUser.get(row.user_id) ?? []), row.role]);
    }

    return usersResponse.data.users
      .map((user) => ({
        id: user.id,
        email: user.email ?? "No email",
        roles: rolesByUser.get(user.id) ?? [],
        isTopAdmin: user.id === topAdminId,
      }))
      .sort((a, b) => a.email.localeCompare(b.email));
  });

export const setUserAuthor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ userId: z.string().uuid(), authorized: z.boolean() }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const query = data.authorized
      ? context.supabase.from("user_roles").upsert(
          { user_id: data.userId, role: "author" },
          { onConflict: "user_id,role", ignoreDuplicates: true },
        )
      : context.supabase.from("user_roles").delete()
          .eq("user_id", data.userId)
          .eq("role", "author");
    const { error } = await query;
    if (error) throw error;
    return { userId: data.userId, authorized: data.authorized };
  });

export const setUserActivityAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ userId: z.string().uuid(), allowed: z.boolean() }))
  .handler(async ({ data, context }) => {
    await assertTopAdmin(context.supabase, context.userId);
    const query = data.allowed
      ? context.supabase.from("user_roles").upsert(
          { user_id: data.userId, role: "activity_viewer" },
          { onConflict: "user_id,role", ignoreDuplicates: true },
        )
      : context.supabase.from("user_roles").delete()
          .eq("user_id", data.userId)
          .eq("role", "activity_viewer");
    const { error } = await query;
    if (error) throw error;
    return { userId: data.userId, allowed: data.allowed };
  });

export const listActivityLog = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertActivityViewer(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("activity_logs")
      .select("id, actor_id, actor_email, action, entity_type, entity_id, summary, details, created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    return data;
  });

export const saveSiteSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(siteSettingsSchema)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("site_settings").upsert({
      id: true,
      ...data,
    });
    if (error) throw error;
    return { saved: true };
  });
