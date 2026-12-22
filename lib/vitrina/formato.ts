import type { Ficha, LineaPedido, Producto, Unidad } from './tipos'

const unidades: Record<Unidad, [string, string]> = {
  unidad: ['unidad', 'unidades'],
  kilo: ['kilo', 'kilos'],
  'medio-kilo': ['medio kilo', 'medios kilos'],
  bandeja: ['bandeja', 'bandejas'],
  docena: ['docena', 'docenas'],
  litro: ['litro', 'litros'],
  paquete: ['paquete', 'paquetes'],
  hora: ['hora', 'horas'],
  servicio: ['servicio', 'servicios'],
}

export function unidadTexto(unidad: Unidad, cantidad = 1) {
  const [uno, varios] = unidades[unidad]
  return cantidad === 1 ? uno : varios
}

export function pesos(monto: number) {
  return '$' + Math.round(monto).toLocaleString('es-CL')
}

export function precioTexto(p: Producto) {
  if (p.precioTipo === 'a-convenir') return 'A convenir'
  const base = pesos(p.precio)
  return p.precioTipo === 'desde' ? `Desde ${base}` : base
}

export function sePuedePedir(p: Producto) {
  return p.estadoStock !== 'se-acabo'
}

export function totalPedido(lineas: LineaPedido[], productos: Producto[]) {
  let total = 0
  let todoConPrecio = true
  for (const l of lineas) {
    const p = productos.find((x) => x.id === l.productoId)
    if (!p) continue
    if (p.precioTipo === 'fijo') total += p.precio * l.cantidad
    else todoConPrecio = false
  }
  return { total, todoConPrecio }
}

export type DatosEntrega = {
  nombre: string
  entrega: 'retiro' | 'despacho'
  direccion: string
  nota: string
}

export function mensajePedido(ficha: Ficha, lineas: LineaPedido[], datos: DatosEntrega) {
  const filas = lineas.flatMap((l) => {
    const p = ficha.productos.find((x) => x.id === l.productoId)
    if (!p) return []
    const precio = p.precioTipo === 'fijo' ? ` · ${pesos(p.precio * l.cantidad)}` : ` · ${precioTexto(p)}`
    return [`• ${l.cantidad} ${unidadTexto(p.unidad, l.cantidad)} de ${p.nombre}${precio}`]
  })
  const { total, todoConPrecio } = totalPedido(lineas, ficha.productos)

  const partes = [
    `Hola, vi tu ficha en la vitrina y quiero hacer un pedido:`,
    '',
    ...filas,
    '',
    `Total estimado: ${pesos(total)}${todoConPrecio ? '' : ' (más lo que es a convenir)'}`,
    datos.entrega === 'retiro'
      ? 'Entrega: retiro'
      : `Entrega: despacho${datos.direccion ? ` a ${datos.direccion}` : ''}`,
  ]
  if (datos.nombre) partes.push(`Nombre: ${datos.nombre}`)
  if (datos.nota) partes.push(`Nota: ${datos.nota}`)
  return partes.join('\n')
}

export function mensajeConsulta(p: Producto) {
  return `Hola, vi tu ficha en la vitrina y quiero consultar por: ${p.nombre}.`
}

export function enlaceWhatsApp(numero: string, texto: string) {
  const digitos = numero.replace(/\D/g, '')
  return `https://wa.me/${digitos}?text=${encodeURIComponent(texto)}`
}

export function enlaceInstagram(usuario: string) {
  return `https://instagram.com/${usuario.replace(/^@/, '')}`
}

export function iniciales(nombre: string) {
  return nombre
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')
}

const meses = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

export function temporadaTexto(m: number[] | null) {
  if (!m || m.length === 0 || m.length === 12) return null
  return `Temporada: ${meses[m[0]! - 1]} a ${meses[m[m.length - 1]! - 1]}`
}
