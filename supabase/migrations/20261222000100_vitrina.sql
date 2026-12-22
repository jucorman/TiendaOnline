-- Vitrina de vendedores de WhatsApp e Instagram (MVP, sección 1).
-- Agrega rubros, sectores, datos de la ficha, estado de temporada, planes,
-- aprobación, eventos de visitas y clics, reportes y reglas de acceso.

-- ---------------------------------------------------------------------------
-- Administradores
-- ---------------------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------------
-- Rubros y sectores
-- ---------------------------------------------------------------------------
create table if not exists public.rubros (
  slug text primary key,
  nombre text not null,
  tipo text not null check (tipo in ('productos', 'servicios')),
  orden smallint not null default 0
);

insert into public.rubros (slug, nombre, tipo, orden) values
  ('frutas-verduras', 'Frutas y verduras', 'productos', 1),
  ('huevos-lacteos', 'Huevos, quesos y lácteos', 'productos', 2),
  ('miel-conservas', 'Miel, mermeladas y conservas', 'productos', 3),
  ('comida-casera', 'Comida casera', 'productos', 4),
  ('reposteria', 'Repostería y panadería', 'productos', 5),
  ('plantas', 'Plantas y jardín', 'productos', 6),
  ('ropa', 'Ropa y accesorios', 'productos', 7),
  ('artesania', 'Artesanía', 'productos', 8),
  ('gasfiteria', 'Gasfitería', 'servicios', 20),
  ('electricidad', 'Electricidad', 'servicios', 21),
  ('costura', 'Costura y arreglos', 'servicios', 22),
  ('belleza', 'Peluquería y belleza a domicilio', 'servicios', 23),
  ('clases', 'Clases particulares', 'servicios', 24),
  ('fletes', 'Fletes y mudanzas', 'servicios', 25)
on conflict (slug) do nothing;

-- Sectores: por ahora las comunas del Limarí. Si parte solo en Ovalle,
-- se desactivan las demás y se suman los sectores de Ovalle.
create table if not exists public.sectores (
  slug text primary key,
  nombre text not null,
  comuna text not null,
  activo boolean not null default true,
  orden smallint not null default 0
);

insert into public.sectores (slug, nombre, comuna, orden) values
  ('ovalle', 'Ovalle', 'Ovalle', 1),
  ('monte-patria', 'Monte Patria', 'Monte Patria', 2),
  ('punitaqui', 'Punitaqui', 'Punitaqui', 3),
  ('combarbala', 'Combarbalá', 'Combarbalá', 4),
  ('rio-hurtado', 'Río Hurtado', 'Río Hurtado', 5)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Ficha del vendedor (tabla stores)
-- ---------------------------------------------------------------------------
alter table public.stores
  add column if not exists tipo text not null default 'productos'
    check (tipo in ('productos', 'servicios')),
  add column if not exists rubro_slug text references public.rubros (slug),
  add column if not exists sector_slug text references public.sectores (slug),
  add column if not exists instagram text,
  add column if not exists retiro boolean not null default true,
  add column if not exists despacho boolean not null default false,
  add column if not exists zona_despacho text,
  add column if not exists horario text,
  add column if not exists estado text not null default 'pendiente'
    check (estado in ('pendiente', 'aprobado', 'rechazado', 'oculto')),
  add column if not exists plan text not null default 'gratis'
    check (plan in ('gratis', 'vecino', 'destacado')),
  add column if not exists plan_hasta date,
  add column if not exists fundador boolean not null default false,
  add column if not exists updated_at timestamptz not null default now();

-- Una ficha por usuario y una dirección por ficha.
create unique index if not exists stores_user_id_key on public.stores (user_id);
create unique index if not exists stores_slug_key on public.stores (slug);
create index if not exists stores_vitrina_idx on public.stores (estado, rubro_slug, sector_slug);

-- Plan vigente: un plan pagado o de fundador vuelve a Gratis al vencer, sin borrar nada.
create or replace function public.plan_vigente(s public.stores)
returns text
language sql
stable
as $$
  select case
    when s.plan <> 'gratis' and (s.plan_hasta is null or s.plan_hasta >= current_date)
      then s.plan
    else 'gratis'
  end;
$$;

-- El vendedor no puede cambiarse solo el plan, el estado ni la marca de fundador.
-- Los cambian el admin o el servidor con la clave de servicio.
create or replace function public.stores_proteger_campos()
returns trigger
language plpgsql
security invoker -- current_user debe ser el rol de quien llama
set search_path = public
as $$
begin
  if public.is_admin() or current_user not in ('anon', 'authenticated') then
    new.updated_at := now();
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.estado := 'pendiente';
    new.plan := 'gratis';
    new.plan_hasta := null;
    new.fundador := false;
  else
    new.estado := old.estado;
    new.plan := old.plan;
    new.plan_hasta := old.plan_hasta;
    new.fundador := old.fundador;
    new.slug := old.slug; -- la dirección no cambia al renombrar
  end if;

  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists stores_proteger_campos on public.stores;
create trigger stores_proteger_campos
  before insert or update on public.stores
  for each row execute function public.stores_proteger_campos();

-- ---------------------------------------------------------------------------
-- Productos y servicios
-- ---------------------------------------------------------------------------
alter table public.products
  add column if not exists unidad text not null default 'unidad'
    check (unidad in ('unidad', 'kilo', 'medio-kilo', 'bandeja', 'docena', 'litro', 'paquete', 'hora', 'servicio')),
  add column if not exists precio_tipo text not null default 'fijo'
    check (precio_tipo in ('fijo', 'desde', 'a-convenir')),
  add column if not exists estado_stock text not null default 'hay'
    check (estado_stock in ('hay', 'quedan-pocos', 'se-acabo')),
  add column if not exists meses_temporada smallint[]
    check (meses_temporada <@ array[1,2,3,4,5,6,7,8,9,10,11,12]::smallint[]),
  add column if not exists updated_at timestamptz not null default now();

create index if not exists products_store_idx on public.products (store_id, active, estado_stock);

-- Plan Gratis: hasta 10 productos. Al vencer un plan, los que pasan de 10 siguen guardados.
create or replace function public.products_limite_plan()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  tienda public.stores;
  total integer;
begin
  select * into tienda from public.stores where id = new.store_id;
  if public.plan_vigente(tienda) = 'gratis' then
    select count(*) into total from public.products where store_id = new.store_id;
    if total >= 10 then
      raise exception 'El plan Gratis permite hasta 10 productos'
        using errcode = 'P0001', hint = 'limite_plan_gratis';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists products_limite_plan on public.products;
create trigger products_limite_plan
  before insert on public.products
  for each row execute function public.products_limite_plan();

-- ---------------------------------------------------------------------------
-- Números simples: visitas y clics a WhatsApp
-- ---------------------------------------------------------------------------
create table if not exists public.eventos (
  id bigint generated always as identity primary key,
  store_id uuid not null references public.stores (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  tipo text not null check (tipo in ('visita', 'clic-whatsapp', 'clic-instagram')),
  created_at timestamptz not null default now()
);

create index if not exists eventos_store_fecha_idx on public.eventos (store_id, created_at);

-- ---------------------------------------------------------------------------
-- Reportes de fichas
-- ---------------------------------------------------------------------------
create table if not exists public.reportes (
  id bigint generated always as identity primary key,
  store_id uuid not null references public.stores (id) on delete cascade,
  motivo text not null check (motivo in ('datos-falsos', 'mal-servicio', 'contenido-inapropiado', 'otro')),
  detalle text check (char_length(detalle) <= 500),
  resuelto boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Reglas de acceso (RLS)
-- ---------------------------------------------------------------------------
alter table public.admins enable row level security;
alter table public.rubros enable row level security;
alter table public.sectores enable row level security;
alter table public.stores enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.eventos enable row level security;
alter table public.reportes enable row level security;

drop policy if exists "admins: solo admin" on public.admins;
create policy "admins: solo admin" on public.admins
  for select using (public.is_admin());

drop policy if exists "rubros: lectura pública" on public.rubros;
create policy "rubros: lectura pública" on public.rubros
  for select using (true);

drop policy if exists "sectores: lectura pública" on public.sectores;
create policy "sectores: lectura pública" on public.sectores
  for select using (true);

-- Fichas: el público ve las aprobadas; el dueño ve y edita la suya; el admin, todas.
drop policy if exists "stores: lectura" on public.stores;
create policy "stores: lectura" on public.stores
  for select using (estado = 'aprobado' or user_id = auth.uid() or public.is_admin());

drop policy if exists "stores: crear la propia" on public.stores;
create policy "stores: crear la propia" on public.stores
  for insert with check (user_id = auth.uid());

drop policy if exists "stores: editar la propia" on public.stores;
create policy "stores: editar la propia" on public.stores
  for update using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "stores: borrar solo admin" on public.stores;
create policy "stores: borrar solo admin" on public.stores
  for delete using (public.is_admin());

-- Productos: el público ve los activos de fichas aprobadas; el dueño, todos los suyos.
drop policy if exists "products: lectura" on public.products;
create policy "products: lectura" on public.products
  for select using (
    exists (
      select 1 from public.stores s
      where s.id = products.store_id
        and (
          (s.estado = 'aprobado' and products.active)
          or s.user_id = auth.uid()
          or public.is_admin()
        )
    )
  );

drop policy if exists "products: el dueño escribe" on public.products;
create policy "products: el dueño escribe" on public.products
  for all using (
    exists (select 1 from public.stores s where s.id = products.store_id and s.user_id = auth.uid())
  )
  with check (
    exists (select 1 from public.stores s where s.id = products.store_id and s.user_id = auth.uid())
  );

drop policy if exists "orders: el dueño lee" on public.orders;
create policy "orders: el dueño lee" on public.orders
  for select using (
    exists (select 1 from public.stores s where s.id = orders.store_id and s.user_id = auth.uid())
  );

-- Eventos: cualquiera registra una visita o un clic en una ficha aprobada; solo el dueño los lee.
drop policy if exists "eventos: registrar" on public.eventos;
create policy "eventos: registrar" on public.eventos
  for insert with check (
    exists (select 1 from public.stores s where s.id = eventos.store_id and s.estado = 'aprobado')
  );

drop policy if exists "eventos: el dueño lee" on public.eventos;
create policy "eventos: el dueño lee" on public.eventos
  for select using (
    exists (select 1 from public.stores s where s.id = eventos.store_id and s.user_id = auth.uid())
    or public.is_admin()
  );

-- Reportes: cualquiera reporta; solo el admin los lee y resuelve.
drop policy if exists "reportes: crear" on public.reportes;
create policy "reportes: crear" on public.reportes
  for insert with check (resuelto = false);

drop policy if exists "reportes: admin" on public.reportes;
create policy "reportes: admin" on public.reportes
  for select using (public.is_admin());

drop policy if exists "reportes: admin resuelve" on public.reportes;
create policy "reportes: admin resuelve" on public.reportes
  for update using (public.is_admin()) with check (public.is_admin());

-- Fotos: el dueño sube y borra solo en la carpeta de su ficha.
drop policy if exists "productos: lectura pública" on storage.objects;
create policy "productos: lectura pública" on storage.objects
  for select using (bucket_id = 'productos');

drop policy if exists "productos: el dueño sube" on storage.objects;
create policy "productos: el dueño sube" on storage.objects
  for insert with check (
    bucket_id = 'productos'
    and exists (
      select 1 from public.stores s
      where s.user_id = auth.uid() and s.id::text = (storage.foldername(name))[1]
    )
  );

drop policy if exists "productos: el dueño borra" on storage.objects;
create policy "productos: el dueño borra" on storage.objects
  for delete using (
    bucket_id = 'productos'
    and exists (
      select 1 from public.stores s
      where s.user_id = auth.uid() and s.id::text = (storage.foldername(name))[1]
    )
  );
