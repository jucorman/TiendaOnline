-- Esquema que ya existía en Supabase antes del 22 dic 2026, reconstruido desde la base.
-- Sirve para recrear el proyecto; las reglas abiertas de más se cierran en la migración siguiente.

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id),
  name text not null,
  slug text not null unique,
  description text,
  logo_url text,
  whatsapp text,
  created_at timestamptz default now(),
  mp_access_token text,
  mp_public_key text,
  mp_configured boolean default false
);
comment on column public.stores.mp_access_token is 'Token de acceso encriptado de MercadoPago (sensible)';
comment on column public.stores.mp_public_key is 'Clave pública de MercadoPago (sin encriptar, no sensible)';
comment on column public.stores.mp_configured is 'Flag indicando si MercadoPago está configurado para esta tienda';
create index idx_stores_mp_configured on public.stores (mp_configured) where (mp_configured = true);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id),
  name text not null,
  description text,
  price numeric not null,
  image_url text,
  active boolean default true,
  created_at timestamptz default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id),
  mp_preference_id text,
  mp_payment_id text,
  status text default 'pending',
  total numeric not null,
  items jsonb not null,
  buyer_email text,
  created_at timestamptz default now()
);

alter table public.stores enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

create policy "Dueño puede crear su tienda" on public.stores for insert with check (auth.uid() = user_id);
create policy "Dueño puede editar su tienda" on public.stores for update using (auth.uid() = user_id);
create policy "Dueño puede ver su tienda" on public.stores for select using (auth.uid() = user_id);
create policy "Tiendas son públicas" on public.stores for select using (true);

create policy "Dueño puede gestionar sus productos" on public.products for all
  using (store_id in (select stores.id from public.stores where stores.user_id = auth.uid()));
create policy "Productos activos son públicos" on public.products for select using (active = true);

create policy "Dueño ve sus órdenes" on public.orders for select
  using (store_id in (select stores.id from public.stores where stores.user_id = auth.uid()));
create policy "Insertar órdenes públicamente" on public.orders for insert with check (true);
create policy "Actualizar órdenes públicamente" on public.orders for update using (true);

-- Fotos de productos (bucket público "productos")
insert into storage.buckets (id, name, public) values ('productos', 'productos', true)
  on conflict (id) do nothing;
create policy "Allow public read 1hmvp5f_0" on storage.objects for select using (bucket_id = 'productos');
create policy "Allow authenticated uploads 1hmvp5f_0" on storage.objects for insert to authenticated
  with check (bucket_id = 'productos');
