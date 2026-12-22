import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { modoDemo, obtenerFicha } from '@/lib/vitrina/datos'
import { iniciales } from '@/lib/vitrina/formato'
import { Contacto, Catalogo, RegistrarVisita } from './ficha-cliente'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ [clave: string]: string | string[] | undefined }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const ficha = await obtenerFicha(slug)
  if (!ficha) return { title: 'Ficha no encontrada' }
  return {
    title: `${ficha.nombre} · Vitrina de Ovalle`,
    description: ficha.descripcion ?? `Catálogo de ${ficha.nombre}. Pide por WhatsApp.`,
  }
}

export default async function FichaPage({ params, searchParams }: Props) {
  const { slug } = await params
  const ficha = await obtenerFicha(slug)
  if (!ficha) notFound()

  // Solo en modo de ejemplo: ?estado=pedido o ?estado=hoja muestran un pedido armado.
  const { estado } = await searchParams
  const demo =
    modoDemo && (estado === 'pedido' || estado === 'hoja')
      ? {
          lineas: ficha.productos
            .filter((p) => p.estadoStock !== 'se-acabo')
            .slice(0, 2)
            .map((p, i) => ({ productoId: p.id, cantidad: i + 1 })),
          abierto: estado === 'hoja',
        }
      : undefined

  const entrega = [
    ficha.retiro && 'Retiro',
    ficha.despacho && (ficha.zonaDespacho ?? 'Despacho'),
  ].filter(Boolean) as string[]

  return (
    <div className="min-h-screen bg-bg text-text">
      <RegistrarVisita storeId={ficha.id} />

      <header className="bg-surface border-b border-border">
        <div className="mx-auto max-w-xl px-4 pt-6 pb-6">
          <Link href="/" className="text-etiqueta text-text-muted hover:text-text">
            ← Vitrina de Ovalle
          </Link>

          <div className="mt-4 flex items-center gap-3">
            <div
              aria-hidden="true"
              className="flex size-14 shrink-0 items-center justify-center rounded-full bg-surface-strong text-subtitulo"
            >
              {iniciales(ficha.nombre)}
            </div>
            <div>
              <h1 className="text-titulo">{ficha.nombre}</h1>
              <p className="text-etiqueta text-text-muted">
                {[ficha.rubro, ficha.sector].filter(Boolean).join(' · ')}
              </p>
            </div>
          </div>

          {ficha.descripcion && <p className="mt-4 text-cuerpo">{ficha.descripcion}</p>}

          <dl className="mt-4 grid gap-2 text-cuerpo">
            {entrega.length > 0 && (
              <div className="flex gap-2">
                <dt className="w-20 shrink-0 text-text-muted">Entrega</dt>
                <dd>{entrega.join(' · ')}</dd>
              </div>
            )}
            {ficha.horario && (
              <div className="flex gap-2">
                <dt className="w-20 shrink-0 text-text-muted">Horario</dt>
                <dd>{ficha.horario}</dd>
              </div>
            )}
          </dl>

          <Contacto ficha={ficha} />
        </div>
      </header>

      <main className="mx-auto max-w-xl px-4 pt-6 pb-32">
        <h2 className="text-paso">{ficha.tipo === 'servicios' ? 'Servicios' : 'Lo que hay'}</h2>
        <Catalogo ficha={ficha} demo={demo} />
      </main>
    </div>
  )
}
