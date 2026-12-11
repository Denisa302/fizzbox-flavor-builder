import { supabase } from "@/integrations/supabase/client";

export type AccountType = "customer" | "business";

/** Reads the signed-in user's account type from the protected roles table. */
export async function fetchAccountType(userId: string): Promise<AccountType | null> {
  const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  const roles = (data ?? []).map((r) => r.role);
  if (roles.includes("business")) return "business";
  if (roles.includes("customer")) return "customer";
  return null;
}

export async function currentAccount() {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  return { user: data.user, type: await fetchAccountType(data.user.id) };
}

export const safeRedirect = (r: unknown) =>
  typeof r === "string" && r.startsWith("/") && !r.startsWith("//") ? r : undefined;
