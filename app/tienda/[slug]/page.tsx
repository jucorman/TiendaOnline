import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { ProductImage } from '../product-image'
import CarritoButton from './CarritoButton'

export default async function TiendaPage(props: any) {
  const params = await Promise.resolve(props.params)
  const slug = params.slug

  console.log('🔍 Buscando tienda con slug:', slug)

  const supabase = await createClient()

  // Buscar la tienda por slug
  const { data: store, error: storeError } = await supabase
    .from('tiendas_publicas')
    .select('*')
    .eq('slug', slug)
    .single()

  console.log('Store encontrada:', store)
  console.log('Store error:', storeError)

  if (!store || storeError) {
    console.log('❌ Tienda no encontrada')
    notFound()
  }

  // Obtener productos de la tienda
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('store_id', store.id)
    .eq('active', true)
    .order('created_at', { ascending: false })

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header de la tienda */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{store.name}</h1>
          <p className="text-gray-600 mb-4">{store.description}</p>

          {store.whatsapp && (
            <a
              href={`https://wa.me/${store.whatsapp.replace(/[^0-9]/g, '')}?text=Hola%2C%20me%20interesa%20saber%20m%C3%A1s%20sobre%20tus%20productos`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Contactar a ${store.name} por WhatsApp`}
              className="inline-flex items-center gap-2 bg-green-600 text-white px-6 py-2.5 rounded-xl hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.272-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.199.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.67-.51-.173-.008-.371 0-.57 0-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421-7.403h-.004a9.87 9.87 0 00-5.031 1.378c-1.557.821-2.989 2.02-4.09 3.476A9.9 9.9 0 00.064 9.75c0 5.476 4.49 9.966 9.975 9.966 1.595 0 3.212-.425 4.92-1.3a9.87 9.87 0 005.031-1.378c1.557-.821 2.989-2.02 4.09-3.476a9.9 9.9 0 001.937-5.567c0-5.476-4.49-9.966-9.975-9.966zM12.002 0C5.869 0 .995 5.13.995 11.97 0 17.6 3.282 22.659 8.203 24c5.2.823 9.989-1.8 12.642-6.611.527-.954.712-1.846.712-2.419 0-6.84-5.874-12.379-12.555-12.379z" />
              </svg>
              Contáctanos por WhatsApp
            </a>
          )}
        </div>
      </header>

      {/* Productos */}
      <section aria-labelledby="products-heading" className="max-w-5xl mx-auto px-4 py-12">
        <h2 id="products-heading" className="text-2xl font-bold text-gray-900 mb-8">Productos</h2>

        {products && products.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" role="list">
            {products.map((product) => (
              <article
                key={product.id}
                role="listitem"
                className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow focus-within:ring-2 focus-within:ring-blue-500"
              >
                {product.image_url ? (
                  <ProductImage src={product.image_url} alt={`Imagen de ${product.name}`} />
                ) : (
                  <div className="h-48 bg-gray-100 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-gray-400 text-4xl mb-2">📷</div>
                      <span className="text-sm text-gray-400">Sin imagen</span>
                    </div>
                  </div>
                )}

                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">{product.name}</h3>
                  {product.description && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {product.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between">
                    <span suppressHydrationWarning className="text-2xl font-bold text-gray-900">
                      ${product.price.toLocaleString('es-CL')}
                    </span>

                    <div className="w-1/2 ml-4">
                      <CarritoButton product={product} storeId={store.id} />
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">Esta tienda aún no tiene productos</p>
          </div>
        )}
      </section>
    </main>
  )
}
