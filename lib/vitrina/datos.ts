import { createClient } from '@/lib/supabase/server'
import { fichasEjemplo } from './ejemplo'
import type { Ficha } from './tipos'

export const modoDemo = process.env.VITRINA_DEMO === '1'

export async function obtenerFicha(slug: string): Promise<Ficha | null> {
  if (modoDemo) return fichasEjemplo.find((f) => f.slug === slug) ?? null

  const supabase = await createClient()
  const { data: s } = await supabase
    .from('stores')
    .select(
      'id, slug, name, description, tipo, whatsapp, instagram, retiro, despacho, zona_despacho, horario, plan, plan_hasta, rubros(nombre), sectores(nombre)'
    )
    .eq('slug', slug)
    .eq('estado', 'aprobado')
    .maybeSingle()
  if (!s) return null

  const { data: productos } = await supabase
    .from('products')
    .select('id, name, description, price, precio_tipo, unidad, estado_stock, meses_temporada, image_url')
    .eq('store_id', s.id)
    .eq('active', true)
    .order('created_at', { ascending: false })

  const planVigente =
    s.plan !== 'gratis' && (!s.plan_hasta || s.plan_hasta >= new Date().toISOString().slice(0, 10))
      ? s.plan
      : 'gratis'
  const rubro = s.rubros as unknown as { nombre: string } | null
  const sector = s.sectores as unknown as { nombre: string } | null

  return {
    id: s.id,
    slug: s.slug,
    nombre: s.name,
    descripcion: s.description,
    tipo: s.tipo,
    rubro: rubro?.nombre ?? null,
    sector: sector?.nombre ?? null,
    whatsapp: s.whatsapp,
    instagram: s.instagram,
    retiro: s.retiro,
    despacho: s.despacho,
    zonaDespacho: s.zona_despacho,
    horario: s.horario,
    plan: planVigente,
    productos: (productos ?? []).map((p) => ({
      id: p.id,
      nombre: p.name,
      descripcion: p.description,
      precio: Number(p.price),
      precioTipo: p.precio_tipo,
      unidad: p.unidad,
      estadoStock: p.estado_stock,
      mesesTemporada: p.meses_temporada,
      imagenUrl: p.image_url,
    })),
  }
}

export async function registrarEvento(storeId: string, tipo: 'visita' | 'clic-whatsapp' | 'clic-instagram') {
  if (modoDemo) return
  const supabase = await createClient()
  await supabase.from('eventos').insert({ store_id: storeId, tipo })
}
