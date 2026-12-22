-- Esquema actual de TiendaOnline, reconstruido desde el código (22-12-2026).
-- El esquema real vive en el proyecto de Supabase y no estaba en el repositorio,
-- así que puede diferir en tipos, valores por defecto o reglas de acceso.
-- Sirve para levantar una base nueva; en la base existente, compara antes de aplicar.

create extension if not exists pgcrypto;

create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  slug text not null,
  description text,
  whatsapp text,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null,
  description text,
  price numeric(12, 0) not null check (price >= 0),
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Pedidos del pago con Mercado Pago. Quedan fuera del MVP, pero la tabla se conserva.
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  mp_preference_id text,
  mp_payment_id text,
  status text not null default 'pending',
  total numeric(12, 0) not null default 0,
  items jsonb not null default '[]'::jsonb,
  buyer_email text,
  created_at timestamptz not null default now()
);

-- Fotos de productos (bucket público "productos", carpeta por tienda).
insert into storage.buckets (id, name, public)
values ('productos', 'productos', true)
on conflict (id) do nothing;
