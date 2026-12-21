-- Schéma Teranga Otaku (à exécuter dans Supabase > SQL Editor)

-- 1) Table produits
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  brand text not null,
  price_fcfa integer not null check (price_fcfa >= 0),
  images text[] not null default '{}',
  product_type text not null default 'T-shirt',
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

-- Lecture publique (boutique)
create policy "Lecture publique des produits"
  on public.products for select
  using (true);

-- Écriture réservée aux utilisateurs connectés (vendeur)
create policy "Vendeur insert produits"
  on public.products for insert
  to authenticated
  with check (true);

create policy "Vendeur update produits"
  on public.products for update
  to authenticated
  using (true)
  with check (true);

create policy "Vendeur delete produits"
  on public.products for delete
  to authenticated
  using (true);

-- 2) Bucket Storage pour les images produits
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Lecture publique des images
create policy "Images produits publiques"
  on storage.objects for select
  using (bucket_id = 'product-images');

-- Upload/modif/suppression réservés au vendeur connecté
create policy "Vendeur upload images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images');

create policy "Vendeur update images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images');

create policy "Vendeur delete images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images');
