import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { CookieToSet } from "./cookies";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Öffentliche Lesezugriffe (Shop), ohne Login
export const supabasePublic = () => createClient(url, key, { auth: { persistSession: false } });

// Angemeldeter Zugriff (Admin), Rechte prüft die Datenbank per RLS
export async function supabaseServer() {
  const store = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (cookiesToSet: CookieToSet[]) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // In Server Components lassen sich keine Cookies setzen. Das ist unkritisch,
          // solange die Middleware die Sitzung aktualisiert.
        }
      },
    },
  });
}
