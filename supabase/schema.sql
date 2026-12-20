-- KERNER: im Supabase-SQL-Editor einmal komplett ausführen.
create type app_role as enum ('admin', 'staff', 'warehouse');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  role app_role not null
);

-- Rolle des angemeldeten Mitarbeiters (null = Kunde oder nicht angemeldet)
create function role_of() returns app_role
language sql stable security definer set search_path = public as
$$ select role from profiles where id = auth.uid() $$;

create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null
);
insert into categories (name, slug) values
  ('Kaffeemaschinen', 'kaffeemaschinen'), ('Kaffeevollautomaten', 'kaffeevollautomaten'),
  ('Siebträgermaschinen', 'siebtraegermaschinen'), ('Kaffeebohnen', 'kaffeebohnen'),
  ('Gemahlener Kaffee', 'gemahlener-kaffee'), ('Zubehör', 'zubehoer');

create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  description text not null default '',
  category_id uuid references categories on delete set null,
  price_cents int not null check (price_cents >= 0),        -- Brutto inkl. MwSt.
  sale_price_cents int check (sale_price_cents >= 0),
  stock int not null default 0 check (stock >= 0),
  images text[] not null default '{}',
  variants jsonb not null default '[]',
  bestseller boolean not null default false,
  is_new boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  status text not null default 'neu' check (status in ('neu', 'bezahlt', 'versendet', 'storniert')),
  total_cents int not null,
  shipping_address jsonb not null,
  billing_address jsonb,
  stripe_session_id text unique,
  created_at timestamptz not null default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders on delete cascade,
  product_id uuid references products on delete set null,
  name text not null,
  qty int not null check (qty > 0),
  unit_price_cents int not null
);

create table site_content (key text primary key, value jsonb not null);

-- Rechte: Tabellenzugriff nur über Row Level Security
alter table profiles enable row level security;
alter table categories enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table site_content enable row level security;

grant select on categories, products, site_content to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;

create policy "profil lesen" on profiles for select using (id = auth.uid() or role_of() = 'admin');
create policy "profile verwalten" on profiles for all using (role_of() = 'admin') with check (role_of() = 'admin');

create policy "kategorien lesen" on categories for select using (true);
create policy "kategorien schreiben" on categories for all
  using (role_of() in ('admin', 'staff')) with check (role_of() in ('admin', 'staff'));

create policy "produkte lesen" on products for select using (published or role_of() is not null);
create policy "produkte anlegen" on products for insert with check (role_of() in ('admin', 'staff'));
create policy "produkte ändern" on products for update
  using (role_of() in ('admin', 'staff', 'warehouse')) with check (role_of() in ('admin', 'staff', 'warehouse'));
create policy "produkte löschen" on products for delete using (role_of() in ('admin', 'staff'));

create policy "bestellungen" on orders for all
  using (role_of() in ('admin', 'staff')) with check (role_of() in ('admin', 'staff'));
create policy "bestellpositionen" on order_items for all
  using (role_of() in ('admin', 'staff')) with check (role_of() in ('admin', 'staff'));

create policy "inhalte lesen" on site_content for select using (true);
create policy "inhalte schreiben" on site_content for all
  using (role_of() in ('admin', 'staff')) with check (role_of() in ('admin', 'staff'));

-- Lagerverwaltung darf an Produkten nur den Lagerbestand ändern
create function guard_warehouse() returns trigger language plpgsql as $$
begin
  if role_of() = 'warehouse'
     and (to_jsonb(new) - 'stock' - 'updated_at') <> (to_jsonb(old) - 'stock' - 'updated_at') then
    raise exception 'Die Lagerverwaltung darf nur den Lagerbestand ändern.';
  end if;
  return new;
end $$;
create trigger products_guard before update on products
  for each row execute function guard_warehouse();

-- Bildspeicher für Produktbilder
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true)
  on conflict (id) do nothing;
create policy "bilder lesen" on storage.objects for select using (bucket_id = 'product-images');
create policy "bilder verwalten" on storage.objects for all to authenticated
  using (bucket_id = 'product-images' and public.role_of() in ('admin', 'staff'))
  with check (bucket_id = 'product-images' and public.role_of() in ('admin', 'staff'));
