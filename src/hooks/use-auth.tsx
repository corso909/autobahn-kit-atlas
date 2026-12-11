import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";

import { supabase } from "@/integrations/supabase/client";
import { canPublishWithRoles, isAdminWithRoles } from "@/lib/auth-utils";

export interface AuthState {
  session: Session | null;
  loading: boolean;
  /** True when the signed-in account is an authorized author or admin. */
  canPublish: boolean;
  /** True only for administrators who can manage access and site content. */
  isAdmin: boolean;
}

export function useAuth(): AuthState {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [rolesLoading, setRolesLoading] = useState(false);
  const [canPublish, setCanPublish] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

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
      return;
    }
    setRolesLoading(true);
    let active = true;
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .then(({ data }) => {
        if (!active) return;
        const roles = (data ?? []).map((row) => row.role);
        setCanPublish(canPublishWithRoles(roles));
        setIsAdmin(isAdminWithRoles(roles));
        setRolesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [session?.user.id]);

  return { session, loading: loading || rolesLoading, canPublish, isAdmin };
}
