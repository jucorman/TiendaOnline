'use server'

import { registrarEvento } from '@/lib/vitrina/datos'

const tipos = ['visita', 'clic-whatsapp', 'clic-instagram'] as const

export async function anotarEvento(storeId: string, tipo: (typeof tipos)[number]) {
  if (!tipos.includes(tipo)) return
  try {
    await registrarEvento(storeId, tipo)
  } catch (error) {
    console.error('No se pudo anotar el evento:', error)
  }
}
