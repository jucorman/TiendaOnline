-- Etapa 0: cerrar reglas de seguridad abiertas de más.

-- 1. Tiendas: nadie fuera del dueño lee la tabla completa (tiene el token de Mercado Pago).
--    La vitrina lee una vista con solo los datos públicos.
drop policy if exists "Tiendas son públicas" on public.stores;

create or replace view public.tiendas_publicas as
  select id, name, slug, description, logo_url, whatsapp, created_at
  from public.stores;

revoke all on public.tiendas_publicas from public;
grant select on public.tiendas_publicas to anon, authenticated;

-- 2. Pedidos: solo el servidor (clave de servicio) crea y actualiza pedidos.
drop policy if exists "Insertar órdenes públicamente" on public.orders;
drop policy if exists "Actualizar órdenes públicamente" on public.orders;

-- 3. Fotos: cada tienda sube y borra solo en su propia carpeta (<id de tienda>/archivo).
drop policy if exists "Allow authenticated uploads 1hmvp5f_0" on storage.objects;

create policy "Dueño sube fotos a su carpeta" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'productos'
    and (storage.foldername(name))[1] in (
      select id::text from public.stores where user_id = auth.uid()
    )
  );

create policy "Dueño borra fotos de su carpeta" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'productos'
    and (storage.foldername(name))[1] in (
      select id::text from public.stores where user_id = auth.uid()
    )
  );

-- La vista pública es solo de lectura: sin esto, anon podría escribir en stores a través de ella.
revoke all on public.tiendas_publicas from anon, authenticated;
grant select on public.tiendas_publicas to anon, authenticated;
