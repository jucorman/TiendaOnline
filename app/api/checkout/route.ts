import { MercadoPagoConfig, Preference } from 'mercadopago'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'

const mp = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN!,
})

export async function POST(request: Request) {
  try {
    const { items, storeId, buyerEmail } = await request.json()

    if (!Array.isArray(items) || !items.length || typeof storeId !== 'string') {
      return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })
    }

    // El navegador solo manda qué productos y cuántos. El precio y el nombre
    // se leen desde la base de datos para que nadie pueda cambiarlos.
    const requested = new Map<string, number>()
    for (const item of items) {
      const quantity = Math.floor(Number(item?.quantity))
      if (typeof item?.id !== 'string' || !Number.isFinite(quantity) || quantity < 1 || quantity > 99) {
        return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })
      }
      requested.set(item.id, (requested.get(item.id) ?? 0) + quantity)
    }

    const supabase = await createClient()
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('id, name, price')
      .eq('store_id', storeId)
      .eq('active', true)
      .in('id', [...requested.keys()])

    if (productsError || !products || products.length !== requested.size) {
      return NextResponse.json({ error: 'Producto no disponible' }, { status: 400 })
    }

    const orderItems = products.map((p) => ({
      id: p.id,
      name: p.name,
      price: Number(p.price),
      quantity: requested.get(p.id)!,
    }))

    const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    const siteUrl = rawSiteUrl.trim()
    console.log('🔗 URL Base para Mercado Pago:', siteUrl)

    // Crear preferencia en Mercado Pago
    const preference = new Preference(mp)
    const preferenceResponse = await preference.create({
      body: {
        items: orderItems.map((item) => ({
          id: item.id,
          title: item.name,
          quantity: item.quantity,
          unit_price: item.price,
          currency_id: 'CLP',
        })),
        payer: buyerEmail ? { email: buyerEmail } : undefined,
        back_urls: {
          success: `${siteUrl}/pago/exitoso`,
          failure: `${siteUrl}/pago/fallido`,
          pending: `${siteUrl}/pago/pendiente`,
        },
        // auto_return: 'approved', // Comentado temporalmente: falla en localhost con tokens de produccion
        // notification_url: siteUrl.includes('localhost') ? undefined : `${siteUrl}/api/webhook/mp`,
        statement_descriptor: 'Mi Ecommerce',
      },
    })
    
    const preferenceId = preferenceResponse.id
    const initPoint = preferenceResponse.init_point

    // Guardar la orden en Supabase con estado pendiente
    const total = orderItems.reduce(
      (acc, i) => acc + i.price * i.quantity, 0
    )

    // Los pedidos solo los crea el servidor, con la clave de servicio.
    const admin = createAdminClient()
    const { error: orderError } = await admin.from('orders').insert({
      store_id: storeId,
      mp_preference_id: preferenceId,
      status: 'pending',
      total,
      items: orderItems,
      buyer_email: buyerEmail ?? null,
    })

    if (orderError) {
      console.error('Error guardando el pedido:', orderError)
      return NextResponse.json({ error: 'Error interno' }, { status: 500 })
    }

    return NextResponse.json({ preferenceId, initPoint })
  } catch (error) {
    console.error('Error creando preferencia:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}