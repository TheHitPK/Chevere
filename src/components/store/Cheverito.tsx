'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { CheveritoCara } from './CheveritoAbrir'
import { waLink, WhatsAppIcon } from './whatsapp'

/**
 * Cheverito: asistente guiado (sin IA) de la tienda. Pregunta quién, qué, presupuesto y talla,
 * recomienda prendas del catálogo real, responde dudas frecuentes y pasa el pedido a WhatsApp.
 */

type Item = { s: string; n: string; p: number; o?: number; g: string; gn: string; c: string; cn: string; i: string; t: string[]; co: string[] }
type Msg = { id: number; de: 'bot' | 'yo'; texto?: string; cards?: Item[]; links?: { href: string; texto: string }[]; wa?: string }
type Chip = { texto: string; accion: () => void }

const ORDEN_TALLAS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL']
const $ = (n: number) => `$${n.toFixed(2).replace(/\.00$/, '')}`
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

export function Cheverito({ whatsapp }: { whatsapp: string }) {
  const [abierto, setAbierto] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [chips, setChips] = useState<Chip[]>([])
  const [texto, setTexto] = useState('')
  const [pensando, setPensando] = useState(false)
  const catalogo = useRef<Item[] | null>(null)
  const id = useRef(0)
  const fin = useRef<HTMLDivElement>(null)
  const boton = useRef<HTMLButtonElement>(null)

  const decir = useCallback((m: Omit<Msg, 'id' | 'de'>, de: 'bot' | 'yo' = 'bot') => setMsgs((x) => [...x, { id: ++id.current, de, ...m }]), [])
  const cargar = useCallback(async () => {
    if (catalogo.current) return catalogo.current
    try { catalogo.current = await (await fetch('/cheverito/catalogo')).json() } catch { catalogo.current = [] }
    return catalogo.current!
  }, [])
  const wa = (m: string) => (whatsapp ? waLink(whatsapp, m) : '')

  // ---------- Respuestas fijas ----------
  const inicio = useCallback(() => {
    setChips([
      { texto: '✨ Recomiéndame algo', accion: () => elegir('✨ Recomiéndame algo', quien) },
      { texto: '🚚 Envíos', accion: () => faq('envios') },
      { texto: '🔁 Cambios', accion: () => faq('cambios') },
      { texto: '💳 Formas de pago', accion: () => faq('pagos') },
      { texto: '📏 Mi talla', accion: () => faq('tallas') },
      ...(whatsapp ? [{ texto: '💬 Hablar con una persona', accion: () => humano() }] : []),
    ])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [whatsapp])

  const volver = (t = '¿Algo más en lo que te ayude?') => { decir({ texto: t }); inicio() }
  const elegir = (t: string, siguiente: () => void) => { decir({ texto: t }, 'yo'); setChips([]); siguiente() }
  const respuesta = (m: Omit<Msg, 'id' | 'de'>, luego?: string) => {
    setChips([]); setPensando(true)
    setTimeout(() => { setPensando(false); decir(m); volver(luego) }, 450)
  }

  const humano = () => {
    decir({ texto: '💬 Hablar con una persona' }, 'yo')
    respuesta({ texto: 'Con gusto, te paso con el equipo de Chévere por WhatsApp.', wa: wa('¡Hola Chévere! Vengo de Cheverito y quiero hablar con una persona.') })
  }

  const faq = (k: 'envios' | 'cambios' | 'pagos' | 'tallas', mostrar = true) => {
    if (mostrar) decir({ texto: { envios: '🚚 Envíos', cambios: '🔁 Cambios', pagos: '💳 Formas de pago', tallas: '📏 Mi talla' }[k] }, 'yo')
    const R = {
      envios: { texto: 'Despachamos desde Maracaibo a toda Venezuela: delivery en la ciudad, encomienda (MRW, Zoom, Tealca) o retiro en tienda sin costo. El envío lo pagas al recibir y te confirmamos el costo antes de enviar.', links: [{ href: '/envios', texto: 'Ver envíos y entregas' }] },
      cambios: { texto: 'Si algo no está bien, escríbenos lo antes posible con una foto de la prenda y su etiqueta. Conserva la prenda sin usar ni lavar. Según el caso, buscamos otra talla, color o prenda.', links: [{ href: '/cambios', texto: 'Ver cambios y devoluciones' }] },
      pagos: { texto: 'Por ahora el pedido se cierra por WhatsApp y ahí te confirmamos cómo pagar. Mostramos Visa, Mastercard, PayPal, Zelle, Pago Móvil y Binance Pay, y el pago en línea llega muy pronto.', links: [] },
      tallas: { texto: 'Cada prenda tiene su selector de talla y una guía con medidas. Si dudas entre dos tallas, escríbenos y te ayudamos a elegir.', links: [{ href: '/guia-de-tallas', texto: 'Ver guía de tallas' }] },
    }[k]
    respuesta({ ...R, wa: k === 'pagos' || k === 'tallas' ? wa('¡Hola Chévere! Tengo una duda desde Cheverito.') : undefined })
  }

  // ---------- Recomendador guiado ----------
  const quien = async () => {
    const cat = await cargar()
    const grupos = Array.from(new Map(cat.filter((p) => p.g).map((p) => [p.g, p.gn])).entries())
    if (!grupos.length) return respuesta({ texto: 'Estoy actualizando el catálogo. Escríbenos por WhatsApp y te ayudamos.', wa: wa('¡Hola Chévere! Quiero ver el catálogo.') })
    decir({ texto: '¡Vamos! Primero cuéntame: ¿para quién es?' })
    setChips(grupos.map(([g, n]) => ({ texto: n, accion: () => elegir(n, () => que(g, n)) })))
  }

  const que = (g: string, gn: string) => {
    const base = catalogo.current!.filter((p) => p.g === g)
    const subs = Array.from(new Map(base.map((p) => [p.c, p.cn])).entries())
    if (subs.length <= 1) return presupuesto(base, gn)
    decir({ texto: `¿Qué buscas en ${gn}?` })
    setChips([
      ...subs.map(([c, n]) => ({ texto: n, accion: () => elegir(n, () => presupuesto(base.filter((p) => p.c === c), n)) })),
      { texto: 'Todo', accion: () => elegir('Todo', () => presupuesto(base, gn)) },
    ])
  }

  const presupuesto = (lista: Item[], nombre: string) => {
    if (lista.length <= 3) return talla(lista, nombre)
    const precios = lista.map((p) => p.p).sort((a, b) => a - b)
    const a = Math.round(precios[Math.floor(precios.length / 3)]), b = Math.round(precios[Math.floor((precios.length * 2) / 3)])
    if (a === b) return talla(lista, nombre)
    decir({ texto: '¿Cuánto quieres gastar, más o menos?' })
    setChips([
      { texto: `Hasta ${$(a)}`, accion: () => elegir(`Hasta ${$(a)}`, () => talla(lista.filter((p) => p.p <= a), nombre)) },
      { texto: `${$(a)} a ${$(b)}`, accion: () => elegir(`${$(a)} a ${$(b)}`, () => talla(lista.filter((p) => p.p > a && p.p <= b), nombre)) },
      { texto: `Desde ${$(b)}`, accion: () => elegir(`Desde ${$(b)}`, () => talla(lista.filter((p) => p.p > b), nombre)) },
      { texto: 'Cualquiera', accion: () => elegir('Cualquiera', () => talla(lista, nombre)) },
    ])
  }

  const talla = (lista: Item[], nombre: string) => {
    const tallas = Array.from(new Set(lista.flatMap((p) => p.t))).filter((t) => t !== 'Única')
    if (!tallas.length || !lista.length) return resultado(lista, nombre)
    tallas.sort((x, y) => (ORDEN_TALLAS.indexOf(x) + 1 || 99) - (ORDEN_TALLAS.indexOf(y) + 1 || 99) || x.localeCompare(y, 'es', { numeric: true }))
    decir({ texto: '¿Qué talla usas?' })
    setChips([
      ...tallas.map((t) => ({ texto: t, accion: () => elegir(`Talla ${t}`, () => resultado(lista.filter((p) => p.t.includes(t) || p.t.includes('Única')), nombre, t)) })),
      { texto: 'No sé aún', accion: () => elegir('No sé aún', () => resultado(lista, nombre)) },
    ])
  }

  const resultado = (lista: Item[], nombre: string, t?: string) => {
    setChips([]); setPensando(true)
    setTimeout(() => {
      setPensando(false)
      if (!lista.length) {
        decir({ texto: 'Con esos gustos no encontré nada disponible ahora mismo. Prueba cambiando el presupuesto o la talla, o escríbenos y lo buscamos por ti.', wa: wa(`¡Hola Chévere! Busco algo de ${nombre}${t ? ` en talla ${t}` : ''} y no lo encontré en la web.`) })
        return inicio()
      }
      const picks = lista.slice(0, 3)
      decir({ texto: `¡Mira! Esto te puede gustar${t ? ` en talla ${t}` : ''}:`, cards: picks })
      const origen = typeof window !== 'undefined' ? window.location.origin : ''
      decir({
        texto: '¿Te animas? Te armo el mensaje y lo cierras por WhatsApp.',
        wa: wa(['¡Hola Chévere! Vengo de Cheverito y me interesa:', ...picks.map((p) => `• ${p.n} (${$(p.p)}): ${origen}/p/${p.s}`), t ? `Mi talla: ${t}` : ''].filter(Boolean).join('\n')),
      })
      volver('¿Quieres seguir viendo otra cosa?')
    }, 500)
  }

  // ---------- Texto libre (palabras clave, sin IA) ----------
  const escribir = async (e: React.FormEvent) => {
    e.preventDefault()
    const q = texto.trim()
    if (!q) return
    setTexto(''); decir({ texto: q }, 'yo')
    const n = norm(q)
    if (/envio|entrega|delivery|encomienda|mrw|zoom|tealca/.test(n)) return faq('envios', false)
    if (/cambio|devol|garantia|reclamo/.test(n)) return faq('cambios', false)
    if (/pago|pagar|zelle|paypal|binance|visa|tarjeta|dolar|precio de pago/.test(n)) return faq('pagos', false)
    if (/talla|medida|me queda/.test(n)) return faq('tallas', false)
    if (/persona|asesor|humano|whatsapp|ayuda/.test(n)) return respuesta({ texto: 'Claro, te paso con el equipo por WhatsApp.', wa: wa('¡Hola Chévere! Vengo de Cheverito y necesito ayuda.') })
    if (/^(hola|buenas|buenos|hey|saludos)/.test(n)) return respuesta({ texto: '¡Hola! 😊 Dime qué buscas o elige una opción.' })
    const cat = await cargar()
    const palabras = n.split(/\W+/).filter((w) => w.length > 2)
    const pts = cat.map((p) => {
      const h = norm(`${p.n} ${p.cn} ${p.gn} ${p.co.join(' ')}`)
      return { p, v: palabras.reduce((a, w) => a + (h.includes(w.replace(/s$/, '')) ? 1 : 0), 0) }
    }).filter((x) => x.v > 0).sort((a, b) => b.v - a.v)
    if (pts.length) {
      setChips([]); setPensando(true)
      return void setTimeout(() => { setPensando(false); decir({ texto: 'Esto fue lo que encontré:', cards: pts.slice(0, 3).map((x) => x.p) }); volver() }, 450)
    }
    respuesta({ texto: 'Eso no lo encontré en el catálogo. Puedo recomendarte algo con unas preguntas rápidas o pasarte con el equipo.', wa: wa(`¡Hola Chévere! Busco: ${q}`) }, '¿Qué prefieres?')
  }

  // ---------- Apertura / foco ----------
  const abrir = () => {
    setAbierto(true)
    if (!msgs.length) {
      decir({ texto: '¡Hola! Soy Cheverito ☀️, el ayudante de Chévere. Puedo recomendarte prendas, resolver dudas de envíos y pagos, o pasarte con el equipo.' })
      inicio(); void cargar()
    }
  }
  const abrirRef = useRef<() => void>(() => {})
  useEffect(() => {
    const o = () => abrirRef.current()
    window.addEventListener('cheverito:abrir', o)
    return () => window.removeEventListener('cheverito:abrir', o)
  }, [])
  abrirRef.current = abrir
  useEffect(() => { fin.current?.scrollIntoView({ block: 'end' }) }, [msgs, chips, pensando, abierto])
  useEffect(() => {
    if (!abierto) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { setAbierto(false); boton.current?.focus() } }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [abierto])

  return (
    <div className="cheverito-raiz">
      {abierto && (
        <section role="dialog" aria-label="Cheverito, asistente de Chévere" className="cheverito-panel">
          <header className="cheverito-cab">
            <CheveritoCara className="h-12 w-12 shrink-0 ring-2 ring-sol" />
            <div className="min-w-0 flex-1 leading-tight"><p className="font-display text-lg font-extrabold">Cheverito</p><p className="text-xs text-white/85">Tu ayudante de compras</p></div>
            <button type="button" onClick={() => { setAbierto(false); boton.current?.focus() }} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/15" aria-label="Cerrar chat">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </header>
          <div className="cheverito-cuerpo" aria-live="polite">
            {msgs.map((m) => (
              <div key={m.id} className={m.de === 'yo' ? 'flex justify-end' : 'flex'}>
                <div className={m.de === 'yo' ? 'cheverito-yo' : 'cheverito-bot'}>
                  {m.texto && <p className="whitespace-pre-line">{m.texto}</p>}
                  {m.cards && (
                    <ul className="mt-2 grid gap-2">
                      {m.cards.map((p) => (
                        <li key={p.s}>
                          <Link href={`/p/${p.s}`} onClick={() => setAbierto(false)} className="flex gap-3 rounded-2xl bg-surface p-2 ring-1 ring-line transition hover:ring-magenta-500">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            {p.i ? <img src={p.i} alt="" loading="lazy" className="h-16 w-16 shrink-0 rounded-xl bg-surface-2 object-cover" /> : <span className="h-16 w-16 shrink-0 rounded-xl bg-surface-2" />}
                            <span className="min-w-0 self-center"><span className="block truncate font-bold">{p.n}</span>
                              <span className="block text-sm text-ink-soft">{p.cn}</span>
                              <span className="block font-extrabold text-magenta-700 dark:text-sol">{$(p.p)}{p.o && <s className="ml-2 text-xs font-normal text-ink-soft">{$(p.o)}</s>}</span></span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  {m.links?.map((l) => <Link key={l.href} href={l.href} onClick={() => setAbierto(false)} className="mt-2 block font-bold text-magenta-700 underline underline-offset-4 dark:text-sol">{l.texto} →</Link>)}
                  {m.wa && (
                    <a href={m.wa} target="_blank" rel="noopener noreferrer" className="wa-3d mt-3 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold">
                      <WhatsAppIcon className="h-4 w-4" /> Seguir por WhatsApp
                    </a>
                  )}
                </div>
              </div>
            ))}
            {pensando && <div className="flex"><div className="cheverito-bot" aria-label="Cheverito está escribiendo"><span className="cheverito-puntos"><i /><i /><i /></span></div></div>}
            {!pensando && chips.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {chips.map((c) => <button key={c.texto} type="button" onClick={c.accion} className="cheverito-chip">{c.texto}</button>)}
              </div>
            )}
            <div ref={fin} />
          </div>
          <form onSubmit={escribir} className="cheverito-pie">
            <label htmlFor="cheverito-q" className="sr-only">Escribe lo que buscas</label>
            <input id="cheverito-q" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="O escribe lo que buscas…" autoComplete="off" maxLength={80} />
            <button type="submit" aria-label="Enviar" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-magenta-700 text-white">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </button>
          </form>
        </section>
      )}
      <button ref={boton} type="button" onClick={() => (abierto ? setAbierto(false) : abrir())} aria-expanded={abierto} aria-label={abierto ? 'Cerrar Cheverito' : 'Abrir Cheverito, asistente de compras'} className="cheverito-boton">
        <CheveritoCara className="h-full w-full" />
        {!abierto && <span className="cheverito-globo">¿Te ayudo?</span>}
      </button>
    </div>
  )
}
