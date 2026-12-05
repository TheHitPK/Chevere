import Link from 'next/link'
import { getAjustes, getMayorDescuento, getMenu } from '@/lib/store'
import { festivoDe, hoyVE } from '@/lib/festivos'
import { WhatsAppIcon, waLink } from './whatsapp'
import { CartButton, FavCount } from './cart'
import { LogoMarca } from './LogoMarca'
import { MenuTienda, type CatMenu } from './MenuTienda'
import { ThemeToggle } from './ThemeToggle'

/**
 * Encabezado: franja amarilla con mensajes, y debajo la pantalla fucsia con el sol de la marca detrás del logo,
 * una cinta dorada y el menú integrado (Tienda · Ofertas · Guía de tallas · Mi lista). En celular el menú
 * es el botón flotante «Menú». El logo recibe un adorno automático en fechas especiales.
 */
export async function Header() {
  const [menu, ajustes, descuento] = await Promise.all([getMenu(), getAjustes(), getMayorDescuento()])
  const festivo = ajustes.logoFestivo ? festivoDe(hoyVE(ajustes.logoFestivoPrueba)) : null
  const categorias: CatMenu[] = menu.map((c) => ({
    id: c.id,
    nombre: c.nombre,
    url: c.url,
    foto: c.imagen?.thumb ?? c.imagen?.src ?? c.fondo?.card ?? null,
    hijos: c.hijos.map((h) => ({ id: h.id, nombre: h.nombre, url: h.url })),
  }))
  const etiqueta = descuento > 0 ? `-${descuento}%` : undefined
  const extras = [
    { href: '/buscar?oferta=1', texto: 'Ofertas', etiqueta },
    { href: '/guia-de-tallas', texto: 'Guía de tallas' },
    { href: '/favoritos', texto: 'Mi lista' },
  ]
  const pastilla = 'pastilla-vidrio inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-base font-extrabold'

  return (
    <>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-2 focus:z-[60] focus:rounded-full focus:bg-sol focus:px-4 focus:py-2 focus:text-tinta">Saltar al contenido</a>

      {/* ---------- Franja amarilla con mensajes ---------- */}
      {ajustes.mensajes.length > 0 && (
        <div className="marquesina relative z-30" role="region" aria-label="Avisos de la tienda">
          <ul className="marquesina-pista flex w-max items-center gap-12 px-6">
            {[...ajustes.mensajes, ...ajustes.mensajes, ...ajustes.mensajes, ...ajustes.mensajes].map((m, i) => (
              <li key={i} aria-hidden={i >= ajustes.mensajes.length} className="flex items-center gap-12 whitespace-nowrap"><span>{m}</span><span aria-hidden="true">★</span></li>
            ))}
          </ul>
        </div>
      )}

      {/* ---------- Botón flotante «Menú»: siempre en celular; en escritorio aparece al bajar ---------- */}
      <div className="menu-flotante sticky z-50 h-0">
        <div className="relative mx-auto max-w-7xl px-3 sm:px-5">
          <div className="menu-flotante-btn" style={{ position: 'relative' }}>
            <MenuTienda categorias={categorias} extras={extras} className="menu-boton flex h-11 w-fit cursor-pointer items-center gap-2.5 rounded-full px-3 text-white" >
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" /></svg>
              <span className="text-[13px] font-extrabold uppercase tracking-[0.18em]">Menú</span>
            </MenuTienda>
          </div>
        </div>
      </div>

      {/* ---------- Pantalla fucsia: sol, logo grande y menú integrado ---------- */}
      <header className="masthead2 relative z-20 text-white">
        <div className="masthead2-rayos" aria-hidden="true" />

        {/* Iconos arriba a la derecha */}
        <div className="absolute right-2 top-2 z-30 flex items-center gap-1 sm:right-5 sm:top-3">
          <Link href="/buscar" className="boton-3d grid h-10 w-10 place-items-center rounded-full" aria-label="Buscar">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          </Link>
          <span className="max-sm:hidden"><ThemeToggle /></span>
          <Link href="/favoritos" className="boton-3d flex h-10 min-w-10 items-center justify-center gap-1 rounded-full px-2 text-sm lg:hidden" aria-label="Favoritos">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
            <FavCount />
          </Link>
          {ajustes.catalogo ? (
            ajustes.whatsapp && (
              <a href={waLink(ajustes.whatsapp, '¡Hola Chévere! Quiero hacer una consulta.')} target="_blank" rel="noopener noreferrer" className="wa-3d ml-1 grid h-10 w-10 place-items-center rounded-full" aria-label="Escríbenos por WhatsApp">
                <WhatsAppIcon className="h-5 w-5" />
              </a>
            )
          ) : <CartButton />}
        </div>

        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center px-4 pb-[52px] pt-14 lg:grid-cols-[1fr_auto_1fr] lg:pb-[58px] lg:pt-6">
          <nav aria-label="Tienda" className="hidden items-center justify-end gap-2 lg:flex">
            <MenuTienda categorias={categorias} className={`${pastilla} cursor-pointer`} alineado="izquierda" abrirAlPasar>
              Tienda <span aria-hidden="true" className="text-sm">⌄</span>
            </MenuTienda>
            <Link href="/buscar?oferta=1" className={pastilla}>
              Ofertas {etiqueta && <span className="rounded-full bg-sol px-2 py-0.5 text-[11px] font-extrabold text-magenta-900">{etiqueta}</span>}
            </Link>
          </nav>

          <Link href="/" className="logo-sol group/logo relative mx-auto block w-fit lg:mx-9" aria-label="Chévere, inicio">
            <span className="logo-sol-halo" aria-hidden="true" />
            <LogoMarca festivo={festivo} className="relative z-10 h-[104px] w-auto transition duration-500 group-hover/logo:scale-105 sm:h-[124px] lg:h-[170px]" />
          </Link>

          <nav aria-label="Información" className="hidden items-center gap-2 lg:flex">
            <Link href="/guia-de-tallas" className={pastilla}>Guía de tallas</Link>
            <Link href="/favoritos" className={pastilla}>Mi lista ♡ <FavCount /></Link>
          </nav>
        </div>

        <div className="masthead2-cinta" aria-hidden="true" />
      </header>
    </>
  )
}
