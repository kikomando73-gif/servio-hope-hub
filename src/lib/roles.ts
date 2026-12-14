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
      return { email: u.user.email ?? "", userId: u.user.id, mfaRequired: assurance?.nextLevel === "aal2" && assurance.currentLevel !== "aal2", roles: (data ?? []).map((r) => r.role as string) };
    },
  });
}

