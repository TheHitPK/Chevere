'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'

export type SlideCat = {
  id: number
  nombre: string
  url: string
  frase: string
  foto: string | null
  /** 'cubre': foto horizontal a todo el ancho · 'derecha': imagen vertical a la derecha */
  modo: 'cubre' | 'derecha'
  bg: string
  ac: string
}

/**
 * Banner principal: la primera diapositiva es el hero de siempre («Brilla al mediodía»); después pasa por cada
 * categoría con su foto a todo el ancho (el lado izquierdo se difumina hacia el color de la categoría para que
 * el título se lea). Transiciones suaves, puntos para elegir, se detiene con el mouse encima y respeta «reducir movimiento».
 */
export function BannerPrincipal({ hero, slides, segundos = 7 }: { hero: ReactNode; slides: SlideCat[]; segundos?: number }) {
  const n = slides.length + 1
  const [i, setI] = useState(0)
  const [reducido, setReducido] = useState(false)
  const pausa = useRef(false)
  const sinTocar = useRef<number | undefined>(undefined)
  const x0 = useRef<number | null>(null)

  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducido(m.matches)
  }, [])
  useEffect(() => {
    if (reducido || n < 2) return
    const t = window.setInterval(() => { if (!pausa.current && !document.hidden) setI((a) => (a + 1) % n) }, segundos * 1000)
    return () => window.clearInterval(t)
  }, [reducido, n, segundos])

  const ir = (k: number) => setI(((k % n) + n) % n)
  const tactil = () => { pausa.current = true; window.clearTimeout(sinTocar.current); sinTocar.current = window.setTimeout(() => (pausa.current = false), 8000) }

  return (
    <section
      aria-roledescription="carrusel" aria-label="Portada de la tienda"
      className="banner-principal relative"
      onMouseEnter={() => (pausa.current = true)} onMouseLeave={() => (pausa.current = false)}
      onFocusCapture={() => (pausa.current = true)} onBlurCapture={() => (pausa.current = false)}
      onTouchStart={(e) => { tactil(); x0.current = e.touches[0].clientX }}
      onTouchEnd={(e) => {
        if (x0.current == null) return
        const dx = e.changedTouches[0].clientX - x0.current
        x0.current = null
        if (Math.abs(dx) > 60) ir(i + (dx < 0 ? 1 : -1))
      }}
    >
      <div className="grid">
        <div className={`banner-slide ${i === 0 ? 'on' : ''}`} aria-hidden={i !== 0} inert={i !== 0}>{hero}</div>
        {slides.map((s, k) => (
          <div key={s.id} className={`banner-slide ${i === k + 1 ? 'on' : ''}`} aria-hidden={i !== k + 1} inert={i !== k + 1}>
            <div className="banner-cat relative flex h-full min-h-[560px] flex-col overflow-hidden lg:min-h-[600px]" style={{ background: s.bg, ['--bg' as string]: s.bg, ['--ac' as string]: s.ac }}>
              {s.foto && (
                s.modo === 'cubre'
                  ? <div className="banner-foto relative min-h-72 flex-1 lg:absolute lg:inset-y-0 lg:left-[34%] lg:right-0 lg:min-h-0 lg:flex-none" style={{ backgroundImage: `url(${s.foto})` }} aria-hidden="true" />
                  : <div className="banner-foto-der relative min-h-72 flex-1 lg:absolute lg:inset-y-0 lg:left-[40%] lg:right-0 lg:min-h-0 lg:flex-none" style={{ backgroundImage: `url(${s.foto})` }} aria-hidden="true" />
              )}
              {!s.foto && <div className="banner-sin-foto relative min-h-72 flex-1 lg:absolute lg:inset-0 lg:min-h-0 lg:flex-none" aria-hidden="true">
                  <svg viewBox="10 10 180 130" className="banner-sol"><defs><linearGradient id={`sol-b${s.id}`} x1="0" x2="1"><stop offset="0" stopColor="#ffd21f" /><stop offset=".55" stopColor="#ffc20e" /><stop offset="1" stopColor="#ffa400" /></linearGradient></defs><g fill="#ffd21f" stroke="#fff" strokeWidth="4" strokeLinejoin="round"><polygon points="33.2,110.0 41.2,85.2 8.7,88.3" /><polygon points="50.7,72.2 71.7,57.0 43.6,40.3" /><polygon points="87.0,52.0 113.0,52.0 100.0,22.0" /><polygon points="128.3,57.0 149.3,72.2 156.4,40.3" /><polygon points="158.8,85.2 166.8,110.0 191.3,88.3" /><path d="M44 118A56 56 0 0 1 156 118Z" fill={`url(#sol-b${s.id})`} /></g></svg>
                </div>}
              <div className="banner-velo pointer-events-none absolute inset-0 hidden lg:block" aria-hidden="true" />
              <div className="relative z-10 mx-auto flex w-full max-w-7xl gap-6 px-5 pb-16 pt-6 lg:flex-1 lg:px-8 lg:pb-20 lg:pt-14">
                <ul className="hidden w-44 shrink-0 flex-col gap-3 pt-6 font-display text-2xl font-extrabold lg:flex" aria-label="Categorías">
                  {slides.map((o, j) => (
                    <li key={o.id}>
                      <button type="button" onClick={() => ir(j + 1)} className={`text-left transition ${j === k ? '' : 'opacity-40 hover:opacity-80'}`} style={j === k ? { color: s.ac } : undefined} aria-current={j === k}>{o.nombre.toLowerCase()}</button>
                    </li>
                  ))}
                </ul>
                <div className="flex max-w-xl flex-1 flex-col justify-center max-lg:items-center max-lg:text-center">
                  <h2 className="font-display text-[clamp(2.6rem,6vw,5rem)] font-extrabold uppercase leading-[.92] tracking-[-0.03em]" style={{ color: s.ac, textShadow: '3px 3px 0 #fff' }}>{s.nombre}</h2>
                  <p className="mt-4 max-w-sm text-lg font-semibold text-tinta/85 lg:text-xl">{s.frase}</p>
                  <div className="mt-7 flex flex-wrap gap-3 max-lg:justify-center">
                    <Link href={s.url} className="rounded-full px-7 py-3.5 text-base font-extrabold text-white shadow-[0_12px_26px_-12px_rgb(0_0_0/.5)] transition hover:-translate-y-0.5" style={{ background: s.ac }}>Ver {s.nombre}</Link>
                    <Link href="/buscar?oferta=1" className="rounded-full px-6 py-3.5 text-base font-extrabold text-tinta ring-2 ring-tinta transition hover:bg-white/60">Ver ofertas</Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-3 z-20 flex justify-center">
        <div className="flex gap-2.5 rounded-full bg-white/90 px-3.5 py-2.5 shadow-lg backdrop-blur" role="group" aria-label="Elegir diapositiva">
          {Array.from({ length: n }, (_, k) => (
            <button key={k} type="button" onClick={() => { tactil(); ir(k) }} aria-label={k === 0 ? 'Portada' : slides[k - 1].nombre} aria-current={k === i}
                    className={`h-2.5 rounded-full transition-all duration-500 ${k === i ? 'w-8 bg-magenta-700' : 'w-2.5 bg-[#c9bfc5] hover:bg-magenta-300'}`} />
          ))}
        </div>
      </div>
    </section>
  )
}
