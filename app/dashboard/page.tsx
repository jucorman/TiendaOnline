import { createClient } from '@/lib/supabase/server'
import { StoreForm } from './store-form'
import Link from 'next/link'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: store } = await supabase
    .from('stores')
    .select('*')
    .eq('user_id', user!.id)
    .single()

  // Contar productos activos para el resumen (Opcional, pero da buen contexto)
  const { count: productCount } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .eq('store_id', store?.id ?? '')

  return (
    <div className="space-y-10">

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Bienvenido al Panel</h1>
        <p className="text-gray-500 text-sm mt-1">Aquí puedes gestionar la información principal de tu comercio.</p>
      </div>

      {/* Resumen */}
      {store && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-medium text-gray-500">Productos registrados</h3>
              <p className="text-3xl font-bold text-gray-900 mt-2">{productCount || 0}</p>
            </div>
            <Link href="/dashboard/productos" className="text-blue-600 font-medium text-sm hover:underline mt-4 inline-block">Gestionar inventario →</Link>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-medium text-gray-500">Estado de tu tienda</h3>
              <div className="flex items-center gap-2 mt-2">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                </span>
                <p className="text-xl font-bold text-gray-900">En línea</p>
              </div>
            </div>
            <a href={`/tienda/${store.slug}`} target="_blank" className="text-blue-600 font-medium text-sm hover:underline mt-4 inline-block">Visitar mi tienda pública →</a>
          </div>
        </div>
      )}

      {/* Sección: tu tienda */}
      <section>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Información del Negocio</h2>
        <StoreForm store={store} />
      </section>

    </div>
  )
}