// Datos de ejemplo para revisar las pantallas sin base de datos (VITRINA_DEMO=1).
// Nombres, teléfonos y precios inventados.
import type { Ficha } from './tipos'

export const fichasEjemplo: Ficha[] = [
  {
    id: 'demo-dona-rosa',
    slug: 'huevos-dona-rosa',
    nombre: 'Huevos de campo Doña Rosa',
    descripcion: 'Huevos de gallinas libres, paltas y fruta de temporada de nuestra parcela.',
    tipo: 'productos',
    rubro: 'Frutas y verduras',
    sector: 'Ovalle',
    whatsapp: '+56900000001',
    instagram: 'huevosdonarosa',
    retiro: true,
    despacho: true,
    zonaDespacho: 'Despacho en Ovalle los sábados',
    horario: 'Lunes a sábado, 9 a 19 h',
    plan: 'vecino',
    productos: [
      { id: 'p1', nombre: 'Huevos de campo', descripcion: 'Color, gallinas libres.', precio: 4500, precioTipo: 'fijo', unidad: 'docena', estadoStock: 'hay', mesesTemporada: null, imagenUrl: null },
      { id: 'p2', nombre: 'Paltas Hass', descripcion: 'Cosecha de esta semana.', precio: 3000, precioTipo: 'fijo', unidad: 'kilo', estadoStock: 'quedan-pocos', mesesTemporada: [9, 10, 11, 12, 1, 2], imagenUrl: null },
      { id: 'p3', nombre: 'Miel de ulmo', descripcion: 'Frasco de 500 g.', precio: 6000, precioTipo: 'fijo', unidad: 'unidad', estadoStock: 'hay', mesesTemporada: null, imagenUrl: null },
      { id: 'p4', nombre: 'Duraznos', descripcion: 'Vuelven en enero.', precio: 1800, precioTipo: 'fijo', unidad: 'kilo', estadoStock: 'se-acabo', mesesTemporada: [1, 2, 3], imagenUrl: null },
      { id: 'p5', nombre: 'Tomates limachinos', descripcion: null, precio: 1500, precioTipo: 'fijo', unidad: 'kilo', estadoStock: 'hay', mesesTemporada: [12, 1, 2, 3], imagenUrl: null },
      { id: 'p6', nombre: 'Queso de cabra', descripcion: 'Fresco, de un productor vecino.', precio: 5500, precioTipo: 'fijo', unidad: 'unidad', estadoStock: 'hay', mesesTemporada: null, imagenUrl: null },
    ],
  },
  {
    id: 'demo-costuras-marta',
    slug: 'costuras-marta',
    nombre: 'Costuras Marta',
    descripcion: 'Arreglos de ropa, bastas y cierres. Retiro y entrega a domicilio.',
    tipo: 'servicios',
    rubro: 'Costura y arreglos',
    sector: 'Ovalle',
    whatsapp: '+56900000002',
    instagram: null,
    retiro: true,
    despacho: false,
    zonaDespacho: null,
    horario: 'Lunes a viernes, 10 a 18 h',
    plan: 'gratis',
    productos: [
      { id: 's1', nombre: 'Basta de pantalón', descripcion: null, precio: 3000, precioTipo: 'desde', unidad: 'servicio', estadoStock: 'hay', mesesTemporada: null, imagenUrl: null },
      { id: 's2', nombre: 'Cambio de cierre', descripcion: 'Chaquetas y pantalones.', precio: 5000, precioTipo: 'desde', unidad: 'servicio', estadoStock: 'hay', mesesTemporada: null, imagenUrl: null },
      { id: 's3', nombre: 'Vestido a medida', descripcion: null, precio: 0, precioTipo: 'a-convenir', unidad: 'servicio', estadoStock: 'hay', mesesTemporada: null, imagenUrl: null },
    ],
  },
]
