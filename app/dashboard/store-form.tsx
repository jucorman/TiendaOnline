'use client'

import { upsertStore } from './actions'
import { useActionState } from 'react'

export function StoreForm({ store }: { store: any }) {
  const [state, formAction, isPending] = useActionState(
    async (prevState: any, formData: FormData) => {
      try {
        console.log('Enviando datos del formulario:', {
          name: formData.get('name'),
          description: formData.get('description'),
          whatsapp: formData.get('whatsapp'),
        })
        await upsertStore(formData)
        return { error: null, success: true }
      } catch (error) {
        console.error('Error en formulario:', error)
        return {
          error: error instanceof Error ? error.message : 'Error desconocido',
          success: false,
        }
      }
    },
    { error: null, success: false }
  )

  return (
    <form action={formAction} className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
      {state?.error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {state.error}
        </div>
      )}

      {state?.success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm">
          ✓ Tienda guardada exitosamente
        </div>
      )}

      <div>
        <label className="text-sm font-medium text-gray-900 block mb-1">Nombre de tu negocio</label>
        <input
          name="name"
          defaultValue={store?.name ?? ''}
          placeholder="Ej: Panadería María"
          required
          disabled={isPending}
          className="w-full bg-white text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500 transition-colors"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-900 block mb-1">Descripción</label>
        <textarea
          name="description"
          defaultValue={store?.description ?? ''}
          placeholder="¿Qué vendes? ¿Dónde estás?"
          rows={2}
          disabled={isPending}
          className="w-full bg-white text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500 transition-colors"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-900 block mb-1">WhatsApp (con código de país)</label>
        <input
          name="whatsapp"
          defaultValue={store?.whatsapp ?? ''}
          placeholder="+56912345678"
          disabled={isPending}
          className="w-full bg-white text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500 transition-colors"
        />
      </div>

      <div className="flex items-center justify-between pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="bg-blue-600 text-white text-sm font-medium px-6 py-2.5 rounded-xl hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
        >
          {isPending ? 'Guardando...' : store ? 'Guardar cambios' : 'Crear tienda'}
        </button>
        {store && (
          <a
            href={`/tienda/${store.slug}`}
            target="_blank"
            className="text-sm text-blue-600 hover:underline"
          >
            Ver mi tienda →
          </a>
        )}
      </div>
    </form>
  )
}
