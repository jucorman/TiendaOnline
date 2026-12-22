# TiendaOnline · Vitrina de Ovalle

Web app para quienes venden por WhatsApp o Instagram sin local: cada vendedor tiene su ficha con catálogo, y el comprador arma su pedido y lo envía por WhatsApp. Next.js 16, Supabase y Tailwind 4.

## Diseño

- Los tokens están en `app/styles/tokens.css` y vienen de las variables del Figma «TiendaOnline · Flujos MVP».
- Es el único archivo con valores de color. En los componentes se usan las clases que genera Tailwind: `bg-surface`, `text-text-muted`, `bg-whatsapp`, `rounded-12`, `text-cuerpo`, `p-4` (space/16), etc.

## Base de datos

- Las migraciones están en `supabase/migrations/`.
- `20261222000000_esquema_actual.sql` reconstruye el esquema que usaba el código; compáralo con la base real antes de aplicarlo allí.
- `20261222000100_vitrina.sql` agrega rubros, sectores, datos de la ficha, estado de temporada, planes (Gratis hasta 10 productos, Vecino y Destacado), aprobación, eventos y reportes, con sus reglas de acceso.

## Desarrollo

```bash
npm install
npm run dev
```

Necesita `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` en `.env.local`.

Para revisar las pantallas sin base de datos, usa `VITRINA_DEMO=1`: la app muestra fichas de ejemplo en `/tienda/huevos-dona-rosa` y `/tienda/costuras-marta`. En ese modo, `?estado=pedido` y `?estado=hoja` muestran un pedido armado.
