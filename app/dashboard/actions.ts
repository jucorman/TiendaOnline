'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

// Crear o actualizar la tienda
export async function upsertStore(formData: FormData) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('No autenticado')

    const name = formData.get('name') as string
    if (!name) throw new Error('El nombre es requerido')

    const slug = name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Elimina acentos
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-') // Elimina guiones duplicados
      .replace(/^-|-$/g, '') // Elimina guiones al inicio/final
    const description = formData.get('description') as string
    const whatsapp = formData.get('whatsapp') as string

    // Buscar si ya existe una tienda para este usuario
    const { data: existingStore, error: fetchError } = await supabase
      .from('stores')
      .select('id')
      .eq('user_id', user.id)
      .single()

    let data, error

    if (existingStore) {
      // Si existe, actualizar
      const result = await supabase
        .from('stores')
        .update({
          name,
          slug,
          description,
          whatsapp,
        })
        .eq('id', existingStore.id)
        .select()

      data = result.data
      error = result.error
    } else {
      // Si no existe, crear
      const result = await supabase
        .from('stores')
        .insert({
          user_id: user.id,
          name,
          slug,
          description,
          whatsapp,
        })
        .select()

      data = result.data
      error = result.error
    }

    if (error) {
      console.error('❌ Error de Supabase:', error)
      throw new Error(`Error: ${error.message}`)
    }

    revalidatePath('/dashboard', 'layout')
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error desconocido'
    console.error('❌ Error en upsertStore:', message)
    throw error
  }
}

// Agregar producto con imagen
export async function addProduct(formData: FormData) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('No autenticado')

    // Buscar la tienda del usuario
    const { data: store } = await supabase
      .from('stores')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (!store) {
      throw new Error('Primero crea tu tienda')
    }

    // Subir imagen a Supabase Storage
    let image_url = null
    const image = formData.get('image') as File

    if (image && image.size > 0) {
      const ext = image.name.split('.').pop()
      const fileName = `${store.id}/${Date.now()}.${ext}`

      const { error: uploadError } = await supabase.storage
        .from('productos')
        .upload(fileName, image, {
          cacheControl: '3600',
          upsert: false
        })

      if (uploadError) {
        console.error('❌ Error al subir imagen:', uploadError)
        throw new Error(`Error al subir imagen: ${uploadError.message}`)
      }

      const { data: urlData } = supabase.storage
        .from('productos')
        .getPublicUrl(fileName)

      image_url = urlData.publicUrl
    }

    const { data, error } = await supabase.from('products').insert({
      store_id: store.id,
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      price: parseFloat(formData.get('price') as string),
      image_url,
    }).select()

    if (error) {
      console.error('❌ Error al guardar producto:', error)
      throw new Error(`Error: ${error.message}`)
    }

    revalidatePath('/dashboard', 'layout')
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error desconocido'
    console.error('❌ Error en addProduct:', message)
    throw error
  }
}

// Eliminar producto
export async function deleteProduct(productId: string) {
  const supabase = await createClient()
  await supabase.from('products').delete().eq('id', productId)
  revalidatePath('/dashboard', 'layout')
}

// Cambiar estado activo/inactivo
export async function toggleProduct(productId: string, active: boolean) {
  const supabase = await createClient()
  await supabase.from('products').update({ active }).eq('id', productId)
  revalidatePath('/dashboard', 'layout')
}