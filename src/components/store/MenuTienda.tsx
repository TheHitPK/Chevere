'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'

export type CatMenu = {
  id: number
  nombre: string
  url: string
  foto: string | null
  hijos: { id: number; nombre: string; url: string }[]
}

/**
 * Menú de categorías en vidrio (amarillo → fucsia). Cada categoría lleva su foto real, su nombre y
 * cuántas subcategorías tiene. En pantallas grandes, al pasar el mouse se abre una segunda columna con
 * las subcategorías; en el celular se despliegan debajo de la categoría tocada.
 * Se usa en dos sitios: como pestaña «Tienda» del encabezado y como botón flotante «Menú».
 */
export function MenuTienda({
  categorias,
  extras,
  children,
  className,
  alineado = 'izquierda',
  abrirAlPasar = false,
}: {
  categorias: CatMenu[]
  extras?: { href: string; texto: string; etiqueta?: string }[]
  children: ReactNode
  className: string
  alineado?: 'izquierda' | 'centro'
  abrirAlPasar?: boolean
}) {
  const [abierto, setAbierto] = useState(false)
  const [activa, setActiva] = useState(categorias[0]?.id ?? 0)
  const raiz = useRef<HTMLDivElement>(null)
  const cierre = useRef<number | undefined>(undefined)
  const ruta = usePathname()

  useEffect(() => setAbierto(false), [ruta])
  useEffect(() => {
    if (!abierto) return
    const fuera = (e: PointerEvent) => { if (!raiz.current?.contains(e.target as Node)) setAbierto(false) }
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') setAbierto(false) }
    document.addEventListener('pointerdown', fuera)
    document.addEventListener('keydown', tecla)
    return () => { document.removeEventListener('pointerdown', fuera); document.removeEventListener('keydown', tecla) }
  }, [abierto])

  const sel = categorias.find((c) => c.id === activa) ?? categorias[0]
  const alPasar = abrirAlPasar
    ? {
        onMouseEnter: () => { window.clearTimeout(cierre.current); if (window.matchMedia('(hover: hover)').matches) setAbierto(true) },
        onMouseLeave: () => { cierre.current = window.setTimeout(() => setAbierto(false), 180) },
      }
    : {}

  return (
    <div ref={raiz} className="relative" {...alPasar}>
      <button type="button" className={className} aria-expanded={abierto} aria-haspopup="true" onClick={() => setAbierto((a) => !a)}>
        {children}
      </button>
      {abierto && (
        <div
          className={`menu-vidrio absolute z-50 mt-3 w-[min(92vw,680px)] text-white ${alineado === 'centro' ? 'left-1/2 -translate-x-1/2' : 'left-0'} max-lg:fixed max-lg:inset-x-3 max-lg:left-auto max-lg:top-16 max-lg:w-auto max-lg:translate-x-0`}
          role="menu"
        >
          <div className="grid max-h-[78dvh] overflow-y-auto lg:max-h-none lg:grid-cols-[300px_1fr] lg:overflow-visible">
            <ul className="flex flex-col gap-1 p-3">
              {categorias.map((c) => {
                const on = c.id === sel?.id
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiva(c.id)}
                      onFocus={() => setActiva(c.id)}
                      onClick={() => setActiva(on ? 0 : c.id)}
                      className={`flex w-full items-center gap-3 rounded-2xl p-2 text-left transition ${on ? 'bg-white/18 ring-1 ring-white/35' : 'hover:bg-white/10'}`}
                      aria-expanded={on}
                    >
                      <span className="relative h-[68px] w-[68px] shrink-0 overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#ffd21f,#c2007a)] shadow-[0_6px_14px_-6px_rgb(0_0_0/.5)] ring-1 ring-white/40">
                        {c.foto ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={c.foto} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                        ) : (
                          <span className="grid h-full place-items-center font-display text-3xl font-extrabold text-white">{c.nombre[0]}</span>
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <b className="block truncate font-display text-lg font-extrabold leading-tight">{c.nombre}</b>
                        <span className="text-[13px] font-semibold text-white/75">{c.hijos.length} {c.hijos.length === 1 ? 'categoría' : 'categorías'}</span>
                      </span>
                      <span className={`text-xl transition-transform ${on ? 'max-lg:rotate-90' : ''}`} aria-hidden="true">›</span>
                    </button>
                    {/* Celular: las subcategorías se abren debajo */}
                    {on && (
                      <div className="mt-1 grid grid-cols-2 gap-1.5 px-1 pb-2 lg:hidden">
                        <SubLista cat={c} />
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
            {/* Escritorio: segunda columna con las subcategorías de la categoría señalada */}
            <div className="hidden border-l border-white/20 p-4 lg:block">
              {sel && (
                <>
                  <p className="font-display text-xl font-extrabold">{sel.nombre}</p>
                  <div className="mt-3 grid grid-cols-2 gap-1.5"><SubLista cat={sel} solo /></div>
                </>
              )}
            </div>
          </div>
          {extras && extras.length > 0 && (
            <div className="flex flex-wrap gap-2 border-t border-white/20 p-3 lg:hidden">
              {extras.map((e) => (
                <Link key={e.href} href={e.href} className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2.5 text-sm font-extrabold ring-1 ring-white/30">
                  {e.texto}{e.etiqueta && <span className="rounded-full bg-sol px-2 py-0.5 text-[11px] text-magenta-900">{e.etiqueta}</span>}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function SubLista({ cat, solo = false }: { cat: CatMenu; solo?: boolean }) {
  return (
    <>
      {cat.hijos.map((h) => (
        <Link key={h.id} href={h.url} className="rounded-xl bg-white/12 px-3 py-2.5 text-sm font-bold transition hover:bg-white hover:text-magenta-900">{h.nombre}</Link>
      ))}
      <Link href={cat.url} className={`flex items-center justify-center rounded-xl bg-sol px-3 py-2.5 text-center text-sm font-extrabold text-magenta-900 shadow-[0_6px_14px_-6px_rgb(0_0_0/.5)] transition hover:brightness-105 ${solo ? 'col-span-2 mt-2' : 'col-span-2 mt-1'}`}>
        Ver todo en {cat.nombre}
      </Link>
    </>
  )
}
