import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { eur } from "@/lib/util";
import { deleteProduct, saveProduct } from "./actions";

export default async function Products({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const { sb } = await requireRole("admin", "staff");
  const [{ data: products }, { data: cats }] = await Promise.all([
    sb.from("products").select("*").order("created_at", { ascending: false }),
    sb.from("categories").select("id,name").order("name"),
  ]);
  const p = products?.find((x) => x.id === edit);

  return (
    <>
      <h1 className="mb-6 font-serif text-3xl">Produkte</h1>

      <form key={p?.id ?? "neu"} action={saveProduct} className="mb-10 grid gap-3 rounded border border-gold/50 bg-white p-6 sm:grid-cols-2">
        <h2 className="font-serif text-xl sm:col-span-2">{p ? "Produkt bearbeiten" : "Produkt hinzufügen"}</h2>
        <input type="hidden" name="id" defaultValue={p?.id} />
        <input name="name" required placeholder="Produktname" defaultValue={p?.name} className="field" />
        <select name="category_id" defaultValue={p?.category_id ?? ""} className="field">
          <option value="">Keine Kategorie</option>
          {cats?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input name="price" required inputMode="decimal" placeholder="Preis in € (brutto)" defaultValue={p ? p.price_cents / 100 : ""} className="field" />
        <input name="sale_price" inputMode="decimal" placeholder="Rabattpreis in € (optional)" defaultValue={p?.sale_price_cents != null ? p.sale_price_cents / 100 : ""} className="field" />
        <input name="stock" type="number" min="0" placeholder="Lagerbestand" defaultValue={p?.stock ?? 0} className="field" />
        <input name="images" type="file" accept="image/*" multiple className="field" />
        <textarea name="variants" rows={3} placeholder="Varianten, eine pro Zeile (z. B. Schwarz, 250 g)" defaultValue={p?.variants?.join("\n")} className="field" />
        <textarea name="description" rows={3} placeholder="Beschreibung" defaultValue={p?.description} className="field" />
        <div className="flex flex-wrap gap-5 text-sm sm:col-span-2">
          <label><input type="checkbox" name="published" defaultChecked={p?.published} /> Veröffentlichen (sonst Entwurf)</label>
          <label><input type="checkbox" name="bestseller" defaultChecked={p?.bestseller} /> Bestseller</label>
          <label><input type="checkbox" name="is_new" defaultChecked={p?.is_new} /> Neuheit</label>
        </div>
        <div className="flex gap-4 sm:col-span-2">
          <button className="btn">Speichern</button>
          {p && <Link href="/admin/products" className="py-3 text-sm underline">Abbrechen</Link>}
        </div>
      </form>

      {!products?.length && <p className="text-sm opacity-60">Noch keine Produkte. Lege oben das erste Produkt an.</p>}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <tbody>
            {products?.map((x) => (
              <tr key={x.id} className="border-b border-gold/30">
                <td className="py-3 pr-4">{x.name}</td>
                <td className="pr-4">{eur(x.sale_price_cents ?? x.price_cents)}</td>
                <td className="pr-4">{x.stock} Stück</td>
                <td className="pr-4">{x.published ? "Veröffentlicht" : "Entwurf"}</td>
                <td className="space-x-4 text-right">
                  <Link href={`/admin/products?edit=${x.id}`} className="underline">Bearbeiten</Link>
                  <details className="inline">
                    <summary className="inline cursor-pointer text-red-700">Löschen</summary>
                    <form action={deleteProduct}>
                      <input type="hidden" name="id" value={x.id} />
                      <button className="text-red-700 underline">Wirklich löschen</button>
                    </form>
                  </details>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
