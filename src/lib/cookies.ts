import type { CookieOptions } from "@supabase/ssr";

// Cookie, wie ihn Supabase an setAll() übergibt.
export type CookieToSet = { name: string; value: string; options: CookieOptions };
