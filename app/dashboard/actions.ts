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

    const baseSlug = name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Elimina acentos
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')
      .replace(/-+/g, '-') // Elimina guiones duplicados
      .replace(/^-|-$/g, '') // Elimina guiones al inicio/final
      || 'tienda'

    // Evitar que dos tiendas compartan la misma dirección pública:
    // si el nombre ya está tomado por otra tienda, se agrega -2, -3, etc.
    const { data: taken } = await supabase
      .from('stores')
      .select('slug')
      .like('slug', `${baseSlug}%`)
      .neq('user_id', user.id)

    const takenSlugs = new Set((taken ?? []).map((s) => s.slug))
    let slug = baseSlug
    for (let n = 2; takenSlugs.has(slug); n++) {
      slug = `${baseSlug}-${n}`
    }
    const description = formData.get('description') as string
    const whatsapp = formData.get('whatsapp') as string

    console.log('📝 Buscando tienda existente para user:', user.id)

    // Buscar si ya existe una tienda para este usuario
    const { data: existingStore, error: fetchError } = await supabase
      .from('stores')
      .select('id')
      .eq('user_id', user.id)
      .single()

    let data, error

    if (existingStore) {
      // Si existe, actualizar
      console.log('📝 Actualizando tienda existente:', existingStore.id)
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
      console.log('📝 Creando nueva tienda')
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

    console.log('✅ Tienda guardada:', data)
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

    console.log('📸 Procesando producto:')
    console.log('  - Nombre:', formData.get('name'))
    console.log('  - Precio:', formData.get('price'))
    console.log('  - Imagen recibida:', image ? `${image.name} (${image.size} bytes, tipo: ${image.type})` : 'NO RECIBIDA')

    if (image && image.size > 0) {
      const ext = image.name.split('.').pop()
      const fileName = `${store.id}/${Date.now()}.${ext}`

      console.log('📤 Intentando subir imagen a path:', `productos/${fileName}`)

      const { error: uploadError, data: uploadData } = await supabase.storage
        .from('productos')
        .upload(fileName, image, {
          cacheControl: '3600',
          upsert: false
        })

      console.log('Upload response:', { uploadError, uploadData })

      if (uploadError) {
        console.error('❌ Error al subir imagen:', uploadError)
        throw new Error(`Error al subir imagen: ${uploadError.message}`)
      }

      console.log('✅ Imagen subida exitosamente')

      const { data: urlData } = supabase.storage
        .from('productos')
        .getPublicUrl(fileName)

      image_url = urlData.publicUrl
      console.log('🔗 URL pública generada:', image_url)
    } else {
      console.warn('⚠️ No hay imagen o está vacía')
    }

    console.log('💾 Guardando producto en base de datos con image_url:', image_url)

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

    console.log('✅ Producto guardado:', data)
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