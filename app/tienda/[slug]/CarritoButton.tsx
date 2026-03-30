'use client'

import { useState } from 'react'

type Item = {
  id: string
  name: string
  price: number
  quantity: number
}

export default function CarritoButton({
  product,
  storeId,
}: {
  product: any
  storeId: string
}) {
  const [loading, setLoading] = useState(false)

  async function handleComprar() {
    setLoading(true)
    try {
      const items: Item[] = [{
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
      }]

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, storeId }),
      })

      const data = await res.json()
      
      // Manejar la redirección a Mercado Pago
      if (data.initPoint) {
        window.open(data.initPoint, '_blank', 'noopener,noreferrer')
        setLoading(false)
      } else if (data.preferenceId) {
        // Fallback directo con el ID de la preferencia
        window.open(`https://www.mercadopago.cl/checkout/v1/redirect?pref_id=${data.preferenceId}`, '_blank', 'noopener,noreferrer')
        setLoading(false)
      } else {
        setLoading(false)
      }
    } catch (error) {
      console.error('Error al iniciar compra:', error)
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleComprar}
      disabled={loading}
      aria-label={loading ? `Procesando compra de ${product.name}` : `Comprar ${product.name} por ${product.price} pesos`}
      className="mt-2 w-full flex items-center justify-center bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-medium py-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
    >
      {loading ? 'Procesando...' : 'Comprar'}
    </button>
  )
}