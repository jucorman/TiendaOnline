export default function PagoFallido() {
  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center max-w-md">
        <div className="text-5xl mb-4">❌</div>
        <h1 className="text-xl font-semibold text-gray-900">Pago rechazado</h1>
        <p className="text-gray-500 mt-2 text-sm">
          Hubo un problema con el pago. Puedes intentarlo nuevamente.
        </p>
        <a href="javascript:history.back()"
          className="mt-4 inline-block text-sm text-blue-600 hover:underline">
          Volver a la tienda
        </a>
      </div>
    </main>
  )
}
```

---

## Cómo probar en modo sandbox

Mercado Pago tiene tarjetas de prueba. Usa estas para simular pagos:

| Tarjeta | Número | CVV | Vencimiento | Resultado |
|---|---|---|---|---|
| Visa | `4009 1753 3280 6176` | `123` | `11/25` | Aprobado |
| Mastercard | `5031 7557 3453 0604` | `123` | `11/25` | Rechazado |

---

## Estructura final
```
app/
├── api/
│   ├── checkout/route.ts       ← crea preferencia MP
│   └── webhook/mp/route.ts     ← confirma el pago
├── pago/
│   ├── exitoso/page.tsx
│   └── fallido/page.tsx
├── tienda/[slug]/
│   ├── page.tsx
│   └── CarritoButton.tsx       ← botón de compra
├── dashboard/
├── login/
└── auth/callback/