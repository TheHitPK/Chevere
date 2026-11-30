'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { FichaCategoria } from './CarruselCategorias'

const PAUSA_POR_DEFECTO_S = 4

/**
 * Carrusel «óvalo con flanqueo»: la ficha activa va al centro, grande y de frente; las vecinas quedan a los
 * lados, más pequeñas, difuminadas y semitapadas. Sin fin: al llegar a la última vuelve a la primera.
 * - Una ficha por cada categoría visible: si se agrega otra desde el panel, entra sola al carrusel.
 * - Gira solo cada «segundos» (se cambia en Ajustes de la tienda); se detiene únicamente mientras el mouse está encima, o con el botón de pausa.
 * - Se mueve con flechas, puntos, arrastre/deslizar, teclas ← → o tocando una ficha lateral.
 * - Con «reducir movimiento» no gira solo y los cambios son instantáneos.
 */
export function CarruselOvalo({ fichas, segundos = PAUSA_POR_DEFECTO_S }: { fichas: FichaCategoria[]; segundos?: number }) {
  const n = fichas.length
  const [activo, setActivo] = useState(0)
  const [auto, setAuto] = useState(true)
  const [reducido, setReducido] = useState(false)
  const previo = useRef(0)
  const pausado = useRef(false)
  const escena = useRef<HTMLDivElement>(null)
  const sinTocar = useRef<number | undefined>(undefined)

  const ir = (d: number) => setActivo((a) => (((a + d) % n) + n) % n)

  useEffect(() => {
    previo.current = activo
  }, [activo])

  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducido(m.matches)
    if (m.matches) setAuto(false)
  }, [])

  useEffect(() => {
    if (!auto || n < 3) return
    const t = window.setInterval(() => {
      if (!pausado.current && !document.hidden) setActivo((a) => (a + 1) % n)
    }, Math.max(1, segundos) * 1000)
    return () => window.clearInterval(t)
  }, [auto, n, segundos])

  // Arrastre / deslizar
  useEffect(() => {
    const el = escena.current
    if (!el || n < 3) return
    let x0 = 0, abajo = false, movido = false
    // En pantallas táctiles no hay «mouse encima»: al tocar o deslizar, el giro se detiene 6 s para poder elegir con calma.
    const pausaTactil = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return
      pausado.current = true
      window.clearTimeout(sinTocar.current)
      sinTocar.current = window.setTimeout(() => (pausado.current = false), 6000)
    }
    const down = (e: PointerEvent) => { pausaTactil(e); if (e.pointerType === 'mouse' && e.button !== 0) return; abajo = true; movido = false; x0 = e.clientX }
    const move = (e: PointerEvent) => { if (abajo && Math.abs(e.clientX - x0) > 6) movido = true }
    const up = (e: PointerEvent) => {
      pausaTactil(e)
      if (!abajo) return
      abajo = false
      const dx = e.clientX - x0
      if (movido && Math.abs(dx) > 40) {
        setActivo((a) => (((a + (dx < 0 ? 1 : -1)) % n) + n) % n)
        el.dataset.arrastre = '1'
        window.setTimeout(() => delete el.dataset.arrastre, 0)
      }
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('dragstart', (e) => e.preventDefault())
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      window.clearTimeout(sinTocar.current)
    }
  }, [n])

  // Con 1 o 2 categorías no hay carrusel: fila simple.
  if (n < 3) {
    return (
      <ul className="mx-auto grid max-w-3xl gap-5 sm:grid-cols-2">
        {fichas.map((f) => (
          <li key={f.id}>
            <Link href={f.href} className={`cat-card ${f.clase} group relative block aspect-[3/4] overflow-hidden rounded-bloque bg-surface-2`}>{f.cara}</Link>
          </li>
        ))}
      </ul>
    )
  }

  // Distancia circular con signo (−n/2 … n/2) de una ficha respecto a la activa
  const dist = (i: number, a: number) => {
    let d = (((i - a) % n) + n) % n
    if (d > n / 2) d -= n
    return d
  }
  const botonCirculo = 'grid h-11 w-11 place-items-center rounded-full text-xl ring-1 ring-line transition hover:bg-surface-2'

  return (
    <div>
      <div
        ref={escena}
        role="group"
        aria-roledescription="carrusel"
        aria-label="Colecciones"
        className="ovalo-escena"
        tabIndex={0}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') pausado.current = true }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') pausado.current = false }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') { ir(1); e.preventDefault() }
          if (e.key === 'ArrowLeft') { ir(-1); e.preventDefault() }
        }}
      >
        {fichas.map((f, i) => {
          const d = dist(i, activo)
          const salto = Math.abs(d - dist(i, previo.current)) > n / 2
          const ad = Math.abs(d)
          const visible = ad <= 2
          // Las fichas de los extremos (|d| = 2) están «de espaldas»: se ve el dorso color del fondo del logo
          const dorso = ad >= 2
          const giro = dorso ? -Math.sign(d) * 146 : -d * 34
          const estiloFicha: CSSProperties = {
            transform: `translateX(calc(var(--w) * ${(d * 0.78).toFixed(3)})) translateZ(${(-ad * 140).toFixed(0)}px) rotateY(${giro.toFixed(1)}deg) scale(${Math.max(0.5, 1 - ad * 0.14).toFixed(3)})`,
            zIndex: 10 - Math.round(ad),
            pointerEvents: visible ? 'auto' : 'none',
            transition: salto || reducido ? 'none' : undefined,
          }
          const estiloCara: CSSProperties = {
            opacity: visible ? (ad === 0 ? 1 : ad === 1 ? 0.85 : 0.9) : 0,
            filter: ad === 0 ? 'none' : `blur(${ad === 1 ? 1 : 0}px) saturate(${ad === 1 ? 0.9 : 1})`,
          }
          return (
            <div key={f.id} className="ovalo-ficha" style={estiloFicha}>
              <Link
                href={f.href}
                draggable={false}
                tabIndex={ad === 0 ? 0 : -1}
                aria-label={ad === 0 ? undefined : `Ver ${f.nombre}`}
                style={estiloCara}
                onClickCapture={(e) => {
                  if (escena.current?.dataset.arrastre) { e.preventDefault(); e.stopPropagation(); return }
                  if (i !== activo) { e.preventDefault(); e.stopPropagation(); setActivo(i) }
                }}
                className={`cat-card ${f.clase} group relative block h-full w-full overflow-hidden bg-surface-2 ovalo-forma ovalo-frente`}
              >
                {f.cara}
              </Link>
              <div className="ovalo-forma ovalo-dorso" style={estiloCara} aria-hidden="true">
                <img src="/brand/logo-transparente-320.webp" alt="" width={320} height={241} draggable={false} />
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
        <button type="button" onClick={() => ir(-1)} aria-label="Colección anterior" className={botonCirculo}>←</button>
        <div className="flex items-center">
          {fichas.map((f, i) => (
            <button key={f.id} type="button" onClick={() => setActivo(i)} aria-label={`Ir a ${f.nombre}`} aria-current={i === activo} className="grid h-8 w-6 place-items-center">
              <span className={`block h-2.5 rounded-full transition-all ${i === activo ? 'w-6 bg-magenta-700 dark:bg-sol' : 'w-2.5 bg-line'}`} />
            </button>
          ))}
        </div>
        <button type="button" onClick={() => ir(1)} aria-label="Colección siguiente" className={botonCirculo}>→</button>
        <button type="button" onClick={() => setAuto((a) => !a)} aria-pressed={!auto} className="ml-2 rounded-full px-4 py-2.5 text-sm font-semibold ring-1 ring-line transition hover:bg-surface-2">
          {auto ? 'Pausar giro' : 'Girar solo'}
        </button>
      </div>
    </div>
  )
}
