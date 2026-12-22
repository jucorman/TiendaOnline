import { MercadoPagoConfig, Payment } from 'mercadopago'
import { createAdminClient } from '@/lib/supabase/admin'
import { NextResponse } from 'next/server'

const mp = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN!,
})

export async function POST(request: Request) {
  try {
    const body = await request.json()

    // MP envía distintos tipos de notificaciones
    if (body.type !== 'payment') {
      return NextResponse.json({ ok: true })
    }

    const paymentId = body.data?.id
    if (!paymentId) return NextResponse.json({ ok: true })

    // Buscar el pago en Mercado Pago
    const payment = new Payment(mp)
    const paymentData = await payment.get({ id: paymentId })

    const preferenceId = paymentData.preference_id
    const status = paymentData.status // approved | rejected | pending

    // Actualizar la orden en Supabase
    // Solo el servidor actualiza pedidos, con la clave de servicio.
    const supabase = createAdminClient()
    await supabase
      .from('orders')
      .update({
        mp_payment_id: String(paymentId),
        status: status ?? 'unknown',
      })
      .eq('mp_preference_id', preferenceId)

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Error' }, { status: 500 })
  }
}