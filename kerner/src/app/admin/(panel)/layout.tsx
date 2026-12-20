import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { supabaseServer } from "@/lib/supabase";

export const metadata = { robots: "noindex" };

async function logout() {
  "use server";
  await (await supabaseServer()).auth.signOut();
  redirect("/admin/login");
}

const labels = { admin: "Administrator", staff: "Mitarbeiter", warehouse: "Lagerverwaltung" };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { role, name } = await requireRole();
  return (
    <div className="min-h-screen">
      <nav className="flex flex-wrap items-center gap-6 bg-ink px-6 py-4 text-sm text-cream">
        <span className="font-serif text-lg tracking-[0.35em] text-gold">KERNER</span>
        <Link href="/admin">Dashboard</Link>
        <Link href="/admin/products">Produkte</Link>
        <span className="ml-auto opacity-70">{name ? `${name}, ` : ""}{labels[role]}</span>
        <form action={logout}><button className="underline">Abmelden</button></form>
      </nav>
      <main className="mx-auto max-w-5xl p-6 sm:p-8">{children}</main>
    </div>
  );
}
