import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useRoles() {
  return useQuery({
    queryKey: ["my-roles"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return { email: "", userId: "", mfaRequired: false, roles: [] as string[] };
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id);
      const { data: assurance } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      const { data: factors } = await supabase.auth.mfa.listFactors();
      const { data: sessionData } = await supabase.auth.getSession();
      let tokenAal = "aal1";
      try { const part = sessionData.session?.access_token.split(".")[1]; if(part) tokenAal = JSON.parse(atob(part.replace(/-/g,"+").replace(/_/g,"/"))).aal ?? "aal1"; } catch { /* The database still verifies every operation. */ }
      const needsMfa = (factors?.totp.some(f=>f.status === "verified") || assurance?.nextLevel === "aal2") && tokenAal !== "aal2";
      return { email: u.user.email ?? "", userId: u.user.id, mfaRequired: Boolean(needsMfa), roles: (data ?? []).map((r) => r.role as string) };
    },
  });
}

