import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { siteSettingsSchema } from "@/lib/site-settings-schema";

async function assertAdmin(supabase: SupabaseClient<Database>, userId: string) {
  const { data, error } = await supabase.rpc("has_role", {
    _user_id: userId,
    _role: "admin",
  });
  if (error || data !== true) throw new Error("Admin access required.");
}

export const listAdminUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [usersResponse, rolesResponse] = await Promise.all([
      supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      supabaseAdmin.from("user_roles").select("user_id, role").order("created_at").limit(2000),
    ]);
    if (usersResponse.error) throw usersResponse.error;
    if (rolesResponse.error) throw rolesResponse.error;

    const rolesByUser = new Map<string, string[]>();
    for (const row of rolesResponse.data ?? []) {
      rolesByUser.set(row.user_id, [...(rolesByUser.get(row.user_id) ?? []), row.role]);
    }

    return usersResponse.data.users
      .map((user) => ({
        id: user.id,
        email: user.email ?? "No email",
        roles: rolesByUser.get(user.id) ?? [],
      }))
      .sort((a, b) => a.email.localeCompare(b.email));
  });

export const setUserAuthor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ userId: z.string().uuid(), authorized: z.boolean() }))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const query = data.authorized
      ? supabaseAdmin.from("user_roles").upsert(
          { user_id: data.userId, role: "author" },
          { onConflict: "user_id,role", ignoreDuplicates: true },
        )
      : supabaseAdmin.from("user_roles").delete()
          .eq("user_id", data.userId)
          .eq("role", "author");
    const { error } = await query;
    if (error) throw error;
    return { userId: data.userId, authorized: data.authorized };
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
