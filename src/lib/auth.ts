import { createClient } from "@/lib/supabase/server";
import type { UserRole } from "@/config/site";

export interface CurrentUserContext {
  userId: string;
  email: string | null;
  fullName: string;
  roles: UserRole[];
  isSuperAdmin: boolean;
  isLoanTeam: boolean;
}

export async function getCurrentUserWithRoles(): Promise<CurrentUserContext | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const [{ data: profile }, { data: roleRows }] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", user.id)
      .maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", user.id),
  ]);

  const roles = (roleRows ?? []).map((r) => r.role as UserRole);
  if (roles.length === 0) roles.push("customer");

  const isSuperAdmin = roles.includes("super_admin");
  const isLoanTeam =
    isSuperAdmin ||
    roles.some((r) =>
      ["loan_executive", "loan_manager", "loan_admin"].includes(r)
    );

  return {
    userId: user.id,
    email: profile?.email ?? user.email ?? null,
    fullName: profile?.full_name || "AashiyanaX Member",
    roles,
    isSuperAdmin,
    isLoanTeam,
  };
}
