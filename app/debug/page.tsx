import { createClient } from '@/lib/supabase/server'

export default async function DebugPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let stores = []
  let products = []

  if (user) {
    const { data: storesData } = await supabase
      .from('stores')
      .select('*')
      .eq('user_id', user.id)
    stores = storesData || []

    // Obtener productos también
    if (stores.length > 0) {
      const { data: productsData } = await supabase
        .from('products')
        .select('*')
        .eq('store_id', stores[0].id)
      products = productsData || []
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Debug - Base de Datos</h1>

        {user && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-blue-900">
              <strong>User ID:</strong> {user.id}
            </p>
            <p className="text-sm text-blue-900">
              <strong>Email:</strong> {user.email}
            </p>
          </div>
        )}

        {/* Tiendas */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">📦 Tiendas ({stores.length})</h2>

          {stores.length > 0 ? (
            <div className="space-y-4">
              {stores.map((store: any) => (
                <div key={store.id} className="bg-white rounded-lg border border-gray-200 p-4">
                  <h3 className="font-semibold text-lg text-gray-900 mb-2">{store.name}</h3>
                  <div className="space-y-2 text-sm bg-gray-50 p-3 rounded border border-gray-200">
                    <p>
                      <strong>ID:</strong> <code className="bg-gray-200 px-2 py-1 rounded">{store.id}</code>
                    </p>
                    <p>
                      <strong>Slug:</strong> <code className="bg-gray-200 px-2 py-1 rounded">{store.slug}</code>
                    </p>
                    <p>
                      <strong>Descripción:</strong> {store.description}
                    </p>
                    <p>
                      <strong>WhatsApp:</strong> {store.whatsapp}
                    </p>
                    <p>
                      <strong>URL de tienda:</strong>{' '}
                      <a
                        href={`/tienda/${store.slug}`}
                        className="text-blue-600 hover:underline break-all"
                      >
                        /tienda/{store.slug}
                      </a>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-900">
              No hay tiendas registradas
            </div>
          )}
        </div>

        {/* Productos */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">🛍️ Productos ({products.length})</h2>

          {products.length > 0 ? (
            <div className="space-y-4">
              {products.map((product: any) => (
                <div key={product.id} className="bg-white rounded-lg border border-gray-200 p-4">
                  <h3 className="font-semibold text-lg text-gray-900 mb-2">{product.name}</h3>
                  <div className="space-y-2 text-sm bg-gray-50 p-3 rounded border border-gray-200">
                    <p>
                      <strong>ID:</strong> <code className="bg-gray-200 px-2 py-1 rounded">{product.id}</code>
                    </p>
                    <p>
                      <strong>Descripción:</strong> {product.description || 'N/A'}
                    </p>
                    <p>
                      <strong>Precio:</strong> ${product.price?.toLocaleString('es-CL') || '0'}
                    </p>
                    <p>
                      <strong>Imagen URL:</strong>
                      {product.image_url ? (
                        <div className="mt-2">
                          <div className="bg-white border border-gray-300 rounded p-2 mb-2">
                            <code className="text-xs break-all text-blue-600">
                              {product.image_url}
                            </code>
                          </div>
                          <div className="relative w-full h-32 border border-gray-300 rounded overflow-hidden">
                            <img
                              src={product.image_url}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                      ) : (
                        <span className="text-red-600 ml-2">❌ Sin imagen URL</span>
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-900">
              No hay productos registrados
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
