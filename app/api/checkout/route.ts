import { MercadoPagoConfig, Preference } from 'mercadopago'
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

const mp = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN!,
})

export async function POST(request: Request) {
  try {
    const { items, storeId, buyerEmail } = await request.json()

    if (!items?.length || !storeId) {
      return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })
    }

    const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
    const siteUrl = rawSiteUrl.trim()
    console.log('🔗 URL Base para Mercado Pago:', siteUrl)

    // Crear preferencia en Mercado Pago
    const preference = new Preference(mp)
    const preferenceResponse = await preference.create({
      body: {
        items: items.map((item: any) => ({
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
    const supabase = await createClient()
    const total = items.reduce(
      (acc: number, i: any) => acc + i.price * i.quantity, 0
    )

    await supabase.from('orders').insert({
      store_id: storeId,
      mp_preference_id: preferenceId,
      status: 'pending',
      total,
      items,
      buyer_email: buyerEmail ?? null,
    })

    return NextResponse.json({ preferenceId, initPoint })
  } catch (error) {
    console.error('Error creando preferencia:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}