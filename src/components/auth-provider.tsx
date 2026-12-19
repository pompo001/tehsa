import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { AppRole, Profile } from "@/lib/tehsa";
import { hasRecoveryHash } from "@/lib/password-recovery";

type AuthContextValue = {
  session: Session | null;
  profile: Profile | null;
  roles: AppRole[];
  loading: boolean;
  isPasswordRecovery: boolean;
  isApproved: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  refreshMembership: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();

  const loadMembership = useCallback(async (userId: string) => {
    const [profileResult, rolesResult] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", userId),
    ]);
    setProfile(profileResult.data ?? null);
    setRoles((rolesResult.data ?? []).map((row) => row.role));
  }, []);

  useEffect(() => {
    let active = true;
    const recoveryRequested = hasRecoveryHash(window.location.hash);
    supabase.auth.getUser().then(async ({ data }) => {
      if (!active) return;
      if (data.user) {
        const { data: currentSession } = await supabase.auth.getSession();
        if (!active) return;
        setSession(currentSession.session);
        if (recoveryRequested && currentSession.session) setIsPasswordRecovery(true);
        await loadMembership(data.user.id);
      }
      if (active) setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === "PASSWORD_RECOVERY" && nextSession) {
        setIsPasswordRecovery(true);
        setSession(nextSession);
        setLoading(false);
        return;
      }
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      window.setTimeout(async () => {
        if (!active) return;
        setSession(nextSession);
        if (event === "SIGNED_OUT" || event === "USER_UPDATED") setIsPasswordRecovery(false);
        if (nextSession?.user) await loadMembership(nextSession.user.id);
        else {
          setProfile(null);
          setRoles([]);
        }
        setLoading(false);
        await router.invalidate();
        if (event !== "SIGNED_OUT") await queryClient.invalidateQueries();
      }, 0);
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [loadMembership, queryClient, router]);

  const refreshMembership = useCallback(async () => {
    if (session?.user) await loadMembership(session.user.id);
  }, [loadMembership, session?.user]);

  const signOut = useCallback(async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await router.navigate({ to: "/auth", replace: true });
  }, [queryClient, router]);

  const value = useMemo<AuthContextValue>(() => ({
    session,
    profile,
    roles,
    loading,
    isPasswordRecovery,
    isApproved: profile?.status === "approved",
    isAdmin: profile?.status === "approved" && roles.some((role) => role === "admin" || role === "super_admin"),
    isSuperAdmin: roles.includes("super_admin"),
    refreshMembership,
    signOut,
  }), [session, profile, roles, loading, isPasswordRecovery, refreshMembership, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
