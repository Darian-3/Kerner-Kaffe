"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { slugify } from "@/lib/util";

const cents = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").replace(",", ".").trim();
  return s ? Math.round(parseFloat(s) * 100) : null;
};

export async function saveProduct(fd: FormData) {
  const { sb } = await requireRole("admin", "staff");
  const id = String(fd.get("id") ?? "");
  const name = String(fd.get("name") ?? "").trim();

  const urls: string[] = [];
  for (const f of fd.getAll("images")) {
    if (typeof f === "string" || f.size === 0) continue;
    const path = `${randomUUID()}-${f.name.replace(/[^\w.-]/g, "_")}`;
    const up = await sb.storage.from("product-images").upload(path, f, { contentType: f.type });
    if (up.error) throw new Error(`Bild-Upload fehlgeschlagen: ${up.error.message}`);
    urls.push(sb.storage.from("product-images").getPublicUrl(path).data.publicUrl);
  }

  const row = {
    name,
    description: String(fd.get("description") ?? ""),
    category_id: String(fd.get("category_id") ?? "") || null,
    price_cents: cents(fd.get("price")) ?? 0,
    sale_price_cents: cents(fd.get("sale_price")),
    stock: parseInt(String(fd.get("stock") ?? "0"), 10) || 0,
    variants: String(fd.get("variants") ?? "").split("\n").map((s) => s.trim()).filter(Boolean),
    bestseller: fd.get("bestseller") === "on",
    is_new: fd.get("is_new") === "on",
    published: fd.get("published") === "on",
    updated_at: new Date().toISOString(),
  };

  let error;
  if (id) {
    const { data: cur } = await sb.from("products").select("images").eq("id", id).single();
    ({ error } = await sb.from("products").update({ ...row, images: [...(cur?.images ?? []), ...urls] }).eq("id", id));
  } else {
    const slug = `${slugify(name)}-${randomUUID().slice(0, 4)}`;
    ({ error } = await sb.from("products").insert({ ...row, slug, images: urls }));
  }
  if (error) throw new Error(`Speichern fehlgeschlagen: ${error.message}`);

  revalidatePath("/");
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function deleteProduct(fd: FormData) {
  const { sb } = await requireRole("admin", "staff");
  const { error } = await sb.from("products").delete().eq("id", String(fd.get("id")));
  if (error) throw new Error(`Löschen fehlgeschlagen: ${error.message}`);
  revalidatePath("/");
  revalidatePath("/admin/products");
}
