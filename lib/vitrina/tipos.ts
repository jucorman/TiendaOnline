export type Unidad =
  | 'unidad' | 'kilo' | 'medio-kilo' | 'bandeja' | 'docena'
  | 'litro' | 'paquete' | 'hora' | 'servicio'

export type PrecioTipo = 'fijo' | 'desde' | 'a-convenir'
export type EstadoStock = 'hay' | 'quedan-pocos' | 'se-acabo'

export type Producto = {
  id: string
  nombre: string
  descripcion: string | null
  precio: number
  precioTipo: PrecioTipo
  unidad: Unidad
  estadoStock: EstadoStock
  mesesTemporada: number[] | null
  imagenUrl: string | null
}

export type Ficha = {
  id: string
  slug: string
  nombre: string
  descripcion: string | null
  tipo: 'productos' | 'servicios'
  rubro: string | null
  sector: string | null
  whatsapp: string | null
  instagram: string | null
  retiro: boolean
  despacho: boolean
  zonaDespacho: string | null
  horario: string | null
  plan: 'gratis' | 'vecino' | 'destacado'
  productos: Producto[]
}

export type LineaPedido = {
  productoId: string
  cantidad: number
}
