import { createClient } from '@/lib/supabase/server'
import { deleteProduct, toggleProduct } from '../actions'
import { ProductForm } from '../product-form'
import { redirect } from 'next/navigation'

export default async function ProductosPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: store } = await supabase
    .from('stores')
    .select('*')
    .eq('user_id', user.id)
    .single()

  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('store_id', store?.id ?? '')
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Productos</h1>
        <p className="text-gray-500 text-sm mt-1">Gestiona el inventario de tu tienda</p>
      </div>

      {/* Sección: agregar producto */}
      {store ? (
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Agregar nuevo producto</h2>
          <ProductForm />
        </section>
      ) : (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-xl">
          Primero debes configurar tu tienda en la página de inicio antes de agregar productos.
        </div>
      )}

      {/* Sección: lista de productos */}
      {products && products.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Tus productos ({products.length})
          </h2>
          <div className="space-y-3">
            {products.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-4"
              >
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-gray-100 flex-shrink-0" />
                )}

                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{product.name}</p>
                  <p className="text-sm text-gray-500 truncate">{product.description}</p>
                  <p className="text-sm font-semibold text-blue-600 mt-0.5">
                    ${product.price.toLocaleString('es-CL')}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {/* Toggle activo/inactivo */}
                  <form action={async () => {
                    'use server'
                    await toggleProduct(product.id, !product.active)
                  }}>
                    <button
                      type="submit"
                      className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                        product.active
                          ? 'bg-green-50 text-green-700 hover:bg-green-100'
                          : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                      }`}
                    >
                      {product.active ? 'Activo' : 'Oculto'}
                    </button>
                  </form>

                  {/* Eliminar */}
                  <form action={async () => {
                    'use server'
                    await deleteProduct(product.id)
                  }}>
                    <button
                      type="submit"
                      className="text-xs px-3 py-1.5 rounded-lg font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                    >
                      Eliminar
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  )
}
