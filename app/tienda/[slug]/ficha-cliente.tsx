'use client'

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { EstadoStock, Ficha, LineaPedido, Producto } from '@/lib/vitrina/tipos'
import {
  enlaceInstagram,
  enlaceWhatsApp,
  mensajeConsulta,
  mensajePedido,
  pesos,
  precioTexto,
  sePuedePedir,
  temporadaTexto,
  totalPedido,
  unidadTexto,
  type DatosEntrega,
} from '@/lib/vitrina/formato'
import { anotarEvento } from './acciones'

// ---------------------------------------------------------------------------
// Visita
// ---------------------------------------------------------------------------
export function RegistrarVisita({ storeId }: { storeId: string }) {
  const hecho = useRef(false)
  useEffect(() => {
    if (hecho.current) return
    hecho.current = true
    anotarEvento(storeId, 'visita')
  }, [storeId])
  return null
}

// ---------------------------------------------------------------------------
// Botones de contacto
// ---------------------------------------------------------------------------
export function Contacto({ ficha }: { ficha: Ficha }) {
  return (
    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
      {ficha.whatsapp && (
        <a
          href={enlaceWhatsApp(ficha.whatsapp, `Hola, vi tu ficha en la vitrina y quiero hacerte una consulta.`)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => anotarEvento(ficha.id, 'clic-whatsapp')}
          className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-12 bg-whatsapp px-4 text-subtitulo text-on-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <IconoWhatsApp />
          Escribir por WhatsApp
        </a>
      )}
      {ficha.instagram && (
        <a
          href={enlaceInstagram(ficha.instagram)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => anotarEvento(ficha.id, 'clic-instagram')}
          className="flex min-h-12 flex-1 items-center justify-center rounded-12 border border-border bg-bg px-4 text-subtitulo text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          @{ficha.instagram.replace(/^@/, '')}
        </a>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Catálogo con pedido
// ---------------------------------------------------------------------------
const VACIO: LineaPedido[] = []
const cache = new Map<string, { raw: string | null; valor: LineaPedido[] }>()

function leerPedido(clave: string): LineaPedido[] {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(clave)
  } catch {}
  const previo = cache.get(clave)
  if (previo && previo.raw === raw) return previo.valor
  let valor = VACIO
  try {
    valor = raw ? (JSON.parse(raw) as LineaPedido[]) : VACIO
  } catch {}
  cache.set(clave, { raw, valor })
  return valor
}

function suscribir(aviso: () => void) {
  window.addEventListener('storage', aviso)
  window.addEventListener('pedido', aviso)
  return () => {
    window.removeEventListener('storage', aviso)
    window.removeEventListener('pedido', aviso)
  }
}

// El pedido vive en el celular del comprador, sin cuenta.
function usePedido(storeId: string, inicial?: LineaPedido[]) {
  const clave = `pedido:${storeId}`
  const lineas = useSyncExternalStore(
    suscribir,
    () => {
      const guardado = leerPedido(clave)
      return guardado === VACIO && inicial ? inicial : guardado
    },
    () => inicial ?? VACIO
  )

  function guardar(nuevas: LineaPedido[]) {
    try {
      localStorage.setItem(clave, JSON.stringify(nuevas))
    } catch {}
    window.dispatchEvent(new Event('pedido'))
  }

  function cambiar(productoId: string, delta: number) {
    const actual = lineas.find((l) => l.productoId === productoId)?.cantidad ?? 0
    const cantidad = Math.max(0, Math.min(99, actual + delta))
    const nuevas = actual
      ? lineas.map((l) => (l.productoId === productoId ? { ...l, cantidad } : l))
      : [...lineas, { productoId, cantidad }]
    guardar(nuevas.filter((l) => l.cantidad > 0))
  }

  return { lineas, cambiar, vaciar: () => guardar([]) }
}

// `demo` solo llega en modo de ejemplo (VITRINA_DEMO=1), para revisar estados en capturas.
export function Catalogo({ ficha, demo }: { ficha: Ficha; demo?: { lineas: LineaPedido[]; abierto: boolean } }) {
  const { lineas, cambiar, vaciar } = usePedido(ficha.id, demo?.lineas)
  const [abierto, setAbierto] = useState(demo?.abierto ?? false)
  const esServicio = ficha.tipo === 'servicios'

  if (ficha.productos.length === 0) {
    return <p className="mt-4 text-cuerpo text-text-muted">Esta ficha todavía no tiene publicaciones.</p>
  }

  if (esServicio) {
    return (
      <ul className="mt-4 divide-y divide-border rounded-12 border border-border">
        {ficha.productos.map((p) => (
          <li key={p.id} className="flex items-center gap-3 p-4">
            <div className="min-w-0 flex-1">
              <p className="text-subtitulo">{p.nombre}</p>
              {p.descripcion && <p className="text-cuerpo text-text-muted">{p.descripcion}</p>}
              <p className="mt-1 text-precio">{precioTexto(p)}</p>
            </div>
            {ficha.whatsapp && (
              <a
                href={enlaceWhatsApp(ficha.whatsapp, mensajeConsulta(p))}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => anotarEvento(ficha.id, 'clic-whatsapp')}
                className="flex min-h-11 items-center rounded-12 border border-border px-4 text-subtitulo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Consultar
              </a>
            )}
          </li>
        ))}
      </ul>
    )
  }

  const cantidadDe = (id: string) => lineas.find((l) => l.productoId === id)?.cantidad ?? 0
  const piezas = lineas.length
  const { total } = totalPedido(lineas, ficha.productos)

  return (
    <>
      <ul className="mt-4 grid grid-cols-2 gap-3" role="list">
        {ficha.productos.map((p) => (
          <TarjetaProducto key={p.id} producto={p} cantidad={cantidadDe(p.id)} onCambiar={(d) => cambiar(p.id, d)} />
        ))}
      </ul>

      {piezas > 0 && !abierto && (
        <div className="fixed inset-x-0 bottom-0 border-t border-border bg-bg p-4">
          <button
            type="button"
            onClick={() => setAbierto(true)}
            className="mx-auto flex min-h-12 w-full max-w-xl items-center justify-between rounded-12 bg-accent px-4 text-subtitulo text-on-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span>Ver pedido · {piezas} {piezas === 1 ? 'producto' : 'productos'}</span>
            <span>{pesos(total)}</span>
          </button>
        </div>
      )}

      {abierto && (
        <HojaPedido
          ficha={ficha}
          lineas={lineas}
          onCambiar={cambiar}
          onVaciar={() => {
            vaciar()
            setAbierto(false)
          }}
          onCerrar={() => setAbierto(false)}
        />
      )}
    </>
  )
}

const estados: Record<EstadoStock, { texto: string; punto: string }> = {
  hay: { texto: 'Hay', punto: 'bg-stock-hay' },
  'quedan-pocos': { texto: 'Quedan pocos', punto: 'bg-stock-pocos' },
  'se-acabo': { texto: 'Se acabó', punto: 'bg-stock-agotado' },
}

function TarjetaProducto({
  producto: p,
  cantidad,
  onCambiar,
}: {
  producto: Producto
  cantidad: number
  onCambiar: (delta: number) => void
}) {
  const estado = estados[p.estadoStock]
  const temporada = temporadaTexto(p.mesesTemporada)
  const disponible = sePuedePedir(p)

  return (
    <li className="flex flex-col overflow-hidden rounded-12 border border-border bg-bg">
      <div className="relative aspect-[4/3] bg-surface-strong">
        {p.imagenUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.imagenUrl} alt="" className="size-full object-cover" />
        ) : (
          <div aria-hidden="true" className="flex size-full items-center justify-center text-display text-text-muted">
            {p.nombre[0]}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="text-subtitulo">{p.nombre}</h3>
        <p className="text-precio">
          {precioTexto(p)}{' '}
          {p.precioTipo !== 'a-convenir' && (
            <span className="text-etiqueta text-text-muted">/ {unidadTexto(p.unidad)}</span>
          )}
        </p>
        <span className="inline-flex w-max items-center gap-1 rounded-full bg-surface px-2 py-1 text-etiqueta">
          <span aria-hidden="true" className={`size-2 rounded-full ${estado.punto}`} />
          {estado.texto}
        </span>
        {temporada && <p className="text-etiqueta text-text-muted">{temporada}</p>}

        <div className="mt-auto pt-2">
          {!disponible ? (
            <p className="flex min-h-11 items-center justify-center rounded-12 bg-surface text-etiqueta text-text-muted">
              No disponible
            </p>
          ) : cantidad === 0 ? (
            <button
              type="button"
              onClick={() => onCambiar(1)}
              className="flex min-h-11 w-full items-center justify-center rounded-12 border border-border text-subtitulo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              aria-label={`Agregar ${p.nombre} al pedido`}
            >
              Agregar
            </button>
          ) : (
            <Contador
              valor={cantidad}
              unidad={unidadTexto(p.unidad, cantidad)}
              nombre={p.nombre}
              onCambiar={onCambiar}
            />
          )}
        </div>
      </div>
    </li>
  )
}

function Contador({
  valor,
  unidad,
  nombre,
  onCambiar,
}: {
  valor: number
  unidad: string
  nombre: string
  onCambiar: (delta: number) => void
}) {
  const boton =
    'flex size-11 items-center justify-center rounded-12 bg-surface text-titulo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
  return (
    <div className="flex items-center justify-between gap-2">
      <button type="button" className={boton} onClick={() => onCambiar(-1)} aria-label={`Quitar un ${unidad} de ${nombre}`}>
        −
      </button>
      <span className="text-center text-etiqueta" aria-live="polite">
        <span className="block text-subtitulo">{valor}</span>
        {unidad}
      </span>
      <button type="button" className={boton} onClick={() => onCambiar(1)} aria-label={`Sumar uno de ${nombre}`}>
        +
      </button>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Hoja del pedido
// ---------------------------------------------------------------------------
function HojaPedido({
  ficha,
  lineas,
  onCambiar,
  onVaciar,
  onCerrar,
}: {
  ficha: Ficha
  lineas: LineaPedido[]
  onCambiar: (productoId: string, delta: number) => void
  onVaciar: () => void
  onCerrar: () => void
}) {
  const [datos, setDatos] = useState<DatosEntrega>({
    nombre: '',
    entrega: ficha.retiro ? 'retiro' : 'despacho',
    direccion: '',
    nota: '',
  })
  const [enviado, setEnviado] = useState(false)
  const { total, todoConPrecio } = totalPedido(lineas, ficha.productos)
  const mensaje = useMemo(() => mensajePedido(ficha, lineas, datos), [ficha, lineas, datos])

  useEffect(() => {
    const alPresionar = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar()
    window.addEventListener('keydown', alPresionar)
    return () => window.removeEventListener('keydown', alPresionar)
  }, [onCerrar])

  const campo =
    'mt-1 block min-h-11 w-full rounded-12 border border-border bg-bg px-3 text-[16px] text-text focus-visible:outline-2 focus-visible:outline-accent'

  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-text/40" onClick={onCerrar}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-pedido"
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-16 bg-bg p-4 pb-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 id="titulo-pedido" className="text-titulo">Tu pedido</h2>
          <button
            type="button"
            onClick={onCerrar}
            className="flex min-h-11 items-center px-2 text-cuerpo text-text-muted focus-visible:outline-2 focus-visible:outline-accent"
          >
            Cerrar
          </button>
        </div>

        <ul className="mt-2 divide-y divide-border">
          {lineas.map((l) => {
            const p = ficha.productos.find((x) => x.id === l.productoId)
            if (!p) return null
            return (
              <li key={l.productoId} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-subtitulo">{p.nombre}</p>
                  <p className="text-etiqueta text-text-muted">
                    {precioTexto(p)} / {unidadTexto(p.unidad)}
                  </p>
                </div>
                <div className="w-36">
                  <Contador
                    valor={l.cantidad}
                    unidad={unidadTexto(p.unidad, l.cantidad)}
                    nombre={p.nombre}
                    onCambiar={(d) => onCambiar(p.id, d)}
                  />
                </div>
              </li>
            )
          })}
        </ul>

        <p className="flex items-baseline justify-between border-t border-border pt-3">
          <span className="text-subtitulo">Total estimado</span>
          <span className="text-precio">{pesos(total)}</span>
        </p>
        {!todoConPrecio && <p className="text-etiqueta text-text-muted">Más lo que es a convenir.</p>}
        <p className="mt-1 text-etiqueta text-text-muted">El vendedor te confirma el precio final y la entrega por WhatsApp.</p>

        <fieldset className="mt-6">
          <legend className="text-subtitulo">Entrega</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {ficha.retiro && (
              <Opcion activo={datos.entrega === 'retiro'} onClick={() => setDatos({ ...datos, entrega: 'retiro' })}>
                Retiro
              </Opcion>
            )}
            {ficha.despacho && (
              <Opcion activo={datos.entrega === 'despacho'} onClick={() => setDatos({ ...datos, entrega: 'despacho' })}>
                Despacho
              </Opcion>
            )}
          </div>
          {datos.entrega === 'despacho' && ficha.zonaDespacho && (
            <p className="mt-2 text-etiqueta text-text-muted">{ficha.zonaDespacho}</p>
          )}
        </fieldset>

        <div className="mt-4 grid gap-3">
          {datos.entrega === 'despacho' && (
            <label className="text-etiqueta text-text-muted">
              Dirección o sector
              <input
                id="pedido-direccion"
                className={campo}
                value={datos.direccion}
                onChange={(e) => setDatos({ ...datos, direccion: e.target.value })}
                autoComplete="street-address"
              />
            </label>
          )}
          <label className="text-etiqueta text-text-muted">
            Tu nombre
            <input
              id="pedido-nombre"
              className={campo}
              value={datos.nombre}
              onChange={(e) => setDatos({ ...datos, nombre: e.target.value })}
              autoComplete="given-name"
            />
          </label>
          <label className="text-etiqueta text-text-muted">
            Nota para el vendedor (opcional)
            <input
              id="pedido-nota"
              className={campo}
              value={datos.nota}
              onChange={(e) => setDatos({ ...datos, nota: e.target.value })}
            />
          </label>
        </div>

        {ficha.whatsapp ? (
          enviado ? (
            <div className="mt-6 rounded-12 bg-note p-4">
              <p className="text-subtitulo">Se abrió WhatsApp con tu pedido</p>
              <p className="text-cuerpo">Envíalo desde ahí. El vendedor te confirma por el mismo chat.</p>
              <button
                type="button"
                onClick={onVaciar}
                className="mt-3 flex min-h-11 w-full items-center justify-center rounded-12 border border-border bg-bg text-subtitulo focus-visible:outline-2 focus-visible:outline-accent"
              >
                Vaciar pedido
              </button>
            </div>
          ) : (
            <a
              href={enlaceWhatsApp(ficha.whatsapp, mensaje)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                anotarEvento(ficha.id, 'clic-whatsapp')
                setEnviado(true)
              }}
              className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-12 bg-whatsapp px-4 text-subtitulo text-on-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <IconoWhatsApp />
              Pedir por WhatsApp
            </a>
          )
        ) : (
          <p className="mt-6 text-cuerpo text-text-muted">Esta ficha no tiene WhatsApp.</p>
        )}
      </div>
    </div>
  )
}

function Opcion({ activo, onClick, children }: { activo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={activo}
      onClick={onClick}
      className={`flex min-h-11 items-center justify-center rounded-12 border text-subtitulo focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        activo ? 'border-accent bg-accent text-on-accent' : 'border-border bg-bg text-text'
      }`}
    >
      {children}
    </button>
  )
}

function IconoWhatsApp() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.4-6c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.2-2.8c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.5-.2Z" />
    </svg>
  )
}
