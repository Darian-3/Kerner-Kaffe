import { redirect } from "next/navigation";
import { supabaseServer } from "./supabase";

export type Role = "admin" | "staff" | "warehouse";

// Ohne Rollenangabe genügt jedes Mitarbeiterkonto.
export async function requireRole(...allowed: Role[]) {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: p } = await sb.from("profiles").select("role,full_name").eq("id", user.id).maybeSingle();
  if (!p || (allowed.length > 0 && !allowed.includes(p.role as Role))) redirect("/admin/login?error=1");
  return { sb, role: p.role as Role, name: p.full_name as string | null };
}
