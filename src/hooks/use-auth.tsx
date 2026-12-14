import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";

import { supabase } from "@/integrations/supabase/client";
import { canPublishWithRoles, canViewActivityWithRoles, isAdminWithRoles } from "@/lib/auth-utils";

export interface AuthState {
  session: Session | null;
  loading: boolean;
  /** True when the signed-in account is an authorized author or admin. */
  canPublish: boolean;
  /** True only for administrators who can manage access and site content. */
  isAdmin: boolean;
  /** True only for the first account that received the admin role. */
  isTopAdmin: boolean;
  /** True for the top admin and accounts explicitly granted activity-log access. */
  canViewActivity: boolean;
}

export function useAuth(): AuthState {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [rolesLoading, setRolesLoading] = useState(false);
  const [canPublish, setCanPublish] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isTopAdmin, setIsTopAdmin] = useState(false);
  const [canViewActivity, setCanViewActivity] = useState(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const userId = session?.user.id;
    if (!userId) {
      setCanPublish(false);
      setIsAdmin(false);
      setIsTopAdmin(false);
      setCanViewActivity(false);
      return;
    }

    setRolesLoading(true);
    let active = true;

    async function loadAccess(currentUserId: string) {
      try {
        const [rolesResponse, topAdminResponse] = await Promise.all([
          supabase.from("user_roles").select("role").eq("user_id", currentUserId),
          supabase.rpc("is_top_admin", { _user_id: currentUserId }),
        ]);
        if (!active) return;
        const roles = rolesResponse.error ? [] : (rolesResponse.data ?? []).map((row) => row.role);
        const topAdmin = !topAdminResponse.error && topAdminResponse.data === true;
        setCanPublish(canPublishWithRoles(roles));
        setIsAdmin(isAdminWithRoles(roles));
        setIsTopAdmin(topAdmin);
        setCanViewActivity(canViewActivityWithRoles(roles, topAdmin));
      } catch {
        if (!active) return;
        setCanPublish(false);
        setIsAdmin(false);
        setIsTopAdmin(false);
        setCanViewActivity(false);
      } finally {
        if (active) setRolesLoading(false);
      }
    }

    void loadAccess(userId);
    return () => {
      active = false;
    };
  }, [session?.user.id]);

  return {
    session,
    loading: loading || rolesLoading,
    canPublish,
    isAdmin,
    isTopAdmin,
    canViewActivity,
  };
}
