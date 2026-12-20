import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase";

export const metadata = { robots: "noindex" };

async function login(fd: FormData) {
  "use server";
  const sb = await supabaseServer();
  const { error } = await sb.auth.signInWithPassword({
    email: String(fd.get("email")),
    password: String(fd.get("password")),
  });
  redirect(error ? "/admin/login?error=1" : "/admin");
}

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="grid min-h-screen place-items-center bg-ink px-6 text-cream">
      <form action={login} className="w-full max-w-xs space-y-4">
        <h1 className="font-serif text-3xl tracking-[0.35em] text-gold">KERNER</h1>
        <input name="email" type="email" required placeholder="E-Mail" autoComplete="username" className="field" />
        <input name="password" type="password" required placeholder="Passwort" autoComplete="current-password" className="field" />
        {error && <p className="text-sm text-red-400">Anmeldung fehlgeschlagen oder keine Berechtigung für den Admin-Bereich.</p>}
        <button className="btn w-full">Anmelden</button>
      </form>
    </main>
  );
}
