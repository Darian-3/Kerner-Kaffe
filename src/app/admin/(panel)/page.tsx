import { requireRole } from "@/lib/auth";
import { eur } from "@/lib/util";

export default async function Dashboard() {
  const { sb } = await requireRole();
  const [products, orders, paid, low] = await Promise.all([
    sb.from("products").select("*", { count: "exact", head: true }),
    sb.from("orders").select("*", { count: "exact", head: true }),
    sb.from("orders").select("total_cents").in("status", ["bezahlt", "versendet"]),
    sb.from("products").select("id,name,stock").lte("stock", 5).order("stock").limit(5),
  ]);
  const revenue = (paid.data ?? []).reduce((sum, o) => sum + o.total_cents, 0);
  const stats = [
    ["Produkte", products.count ?? 0],
    ["Bestellungen", orders.count ?? 0],
    ["Umsatz", eur(revenue)],
  ];

  return (
    <>
      <h1 className="mb-6 font-serif text-3xl">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded border border-gold/50 bg-white p-5">
            <p className="text-sm opacity-60">{label}</p>
            <p className="font-serif text-3xl">{value}</p>
          </div>
        ))}
      </div>
      <h2 className="mb-2 mt-10 font-serif text-xl">Niedriger Lagerbestand</h2>
      {low.data?.length ? (
        <ul className="space-y-1 text-sm">
          {low.data.map((p) => <li key={p.id}>{p.name}: {p.stock} Stück</li>)}
        </ul>
      ) : (
        <p className="text-sm opacity-60">Alle Produkte sind ausreichend vorrätig.</p>
      )}
    </>
  );
}
