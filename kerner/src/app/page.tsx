import { supabasePublic } from "@/lib/supabase";
import { eur } from "@/lib/util";

export const revalidate = 60;

export default async function Home() {
  const { data } = await supabasePublic()
    .from("products")
    .select("id,name,price_cents,sale_price_cents,images")
    .eq("published", true)
    .order("bestseller", { ascending: false })
    .limit(8);

  return (
    <>
      <section className="bg-linear-to-br from-ink to-roast px-6 pb-28 text-cream sm:px-8">
        <nav className="mx-auto flex max-w-6xl items-center justify-between py-6">
          <span className="font-serif text-xl tracking-[0.35em] text-gold">KERNER</span>
          <a href="#produkte" className="text-sm">Shop</a>
        </nav>
        <div className="mx-auto max-w-6xl pt-20 sm:pt-28">
          <h1 className="max-w-3xl font-serif text-5xl leading-[1.1] sm:text-7xl">Der perfekte Kaffee beginnt hier.</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed opacity-80">
            Premium-Kaffee und hochwertige Kaffeemaschinen für Genuss ohne Kompromisse.
          </p>
          <a href="#produkte" className="btn mt-10">Jetzt entdecken</a>
        </div>
      </section>

      <section id="produkte" className="mx-auto max-w-6xl px-6 py-20 sm:px-8">
        <h2 className="mb-10 font-serif text-3xl">Beliebte Produkte</h2>
        {!data?.length && <p className="opacity-60">Noch keine Produkte veröffentlicht.</p>}
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {data?.map((p) => (
            <article key={p.id}>
              <div className="aspect-square overflow-hidden rounded bg-roast/10">
                {p.images[0] && <img src={p.images[0]} alt={p.name} loading="lazy" className="h-full w-full object-cover" />}
              </div>
              <h3 className="mt-3">{p.name}</h3>
              <p className="text-sm">
                {p.sale_price_cents != null ? (
                  <>
                    <s className="opacity-50">{eur(p.price_cents)}</s> {eur(p.sale_price_cents)}
                  </>
                ) : (
                  eur(p.price_cents)
                )}
              </p>
            </article>
          ))}
        </div>
        <p className="mt-10 text-xs opacity-60">Alle Preise inkl. gesetzlicher MwSt., zzgl. Versandkosten.</p>
      </section>

      <footer className="bg-ink px-8 py-10 text-center text-sm text-cream/60">© KERNER</footer>
    </>
  );
}
