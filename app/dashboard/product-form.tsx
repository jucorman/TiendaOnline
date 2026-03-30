'use client'

import { addProduct } from './actions'
import { useActionState, useState } from 'react'

export function ProductForm() {
  const [preview, setPreview] = useState<string | null>(null)
  const [state, formAction, isPending] = useActionState(
    async (prevState: any, formData: FormData) => {
      try {
        const file = formData.get('image') as File
        if (file && file.size > 0) {
          console.log('📸 Imagen seleccionada:', {
            name: file.name,
            size: file.size,
            type: file.type,
          })
        }

        await addProduct(formData)
        setPreview(null)
        return { error: null, success: true }
      } catch (error) {
        console.error('❌ Error al agregar producto:', error)
        return {
          error: error instanceof Error ? error.message : 'Error desconocido',
          success: false,
        }
      }
    },
    { error: null, success: false }
  )

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.currentTarget.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <form action={formAction} className="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
      {state?.error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {state.error}
        </div>
      )}

      {state?.success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm">
          ✓ Producto agregado exitosamente
        </div>
      )}

      <div>
        <label className="text-sm font-medium text-gray-900 block mb-2">Nombre del producto</label>
        <input
          name="name"
          placeholder="Ej: Pan francés"
          required
          disabled={isPending}
          className="w-full bg-white text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500 transition-colors"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-900 block mb-2">Descripción</label>
        <textarea
          name="description"
          placeholder="Describe tu producto..."
          rows={2}
          disabled={isPending}
          className="w-full bg-white text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500 transition-colors"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-900 block mb-2">Precio</label>
        <input
          name="price"
          type="number"
          placeholder="0"
          step="0.01"
          min="0"
          required
          disabled={isPending}
          className="w-full bg-white text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500 transition-colors"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-gray-900 block mb-2">Imagen del producto</label>
        <input
          name="image"
          type="file"
          accept="image/*"
          disabled={isPending}
          onChange={handleImageChange}
          className="w-full bg-white text-gray-900 placeholder:text-gray-500 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500 transition-colors"
        />
        {preview && (
          <div className="mt-3 relative w-full h-48 rounded-xl overflow-hidden border border-gray-200">
            <img
              src={preview}
              alt="Vista previa"
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-blue-600 text-white text-sm font-medium px-6 py-2.5 rounded-xl hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
      >
        {isPending ? 'Agregando...' : 'Agregar producto'}
      </button>
    </form>
  )
}
