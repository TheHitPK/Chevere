import Image from 'next/image'
import Link from 'next/link'
import { getAjustes, getMenu } from '@/lib/store'
import { WhatsAppIcon, waLink } from './whatsapp'
import { CartButton, FavCount } from './cart'
import { ThemeToggle } from './ThemeToggle'
import { IconoMenu, claveMenu, tonoMenu } from './IconoMenu'

/**
 * Encabezado sin barra: un cintillo fino arriba con solo iconos (buscar, favoritos, WhatsApp)
 * y, debajo, la "pantalla" morada con el logo centrado. El menú (≡ MENÚ, en blanco) queda a la
 * izquierda, se despliega en vertical y acompaña al bajar la página.
 */
export async function Header() {
  const [menu, ajustes] = await Promise.all([getMenu(), getAjustes()])
  return (
    <>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-2 focus:z-[60] focus:rounded-full focus:bg-sol focus:px-4 focus:py-2 focus:text-tinta">Saltar al contenido</a>

      {/* ---------- Cintillo: solo iconos ---------- */}
      <div className="cintillo relative z-30 text-white">
        <div className="mx-auto flex h-10 max-w-7xl items-center justify-end gap-1 px-3 sm:px-5">
          <Link href="/buscar" className="boton-3d grid h-9 w-9 place-items-center rounded-full" aria-label="Buscar">
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          </Link>
          <span className="max-sm:hidden"><ThemeToggle /></span>
          <Link href="/favoritos" className="boton-3d flex h-9 min-w-9 items-center justify-center gap-1 rounded-full px-2 text-sm" aria-label="Favoritos">
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
            <FavCount />
          </Link>
          {ajustes.catalogo ? (
            ajustes.whatsapp && (
              <a href={waLink(ajustes.whatsapp, '¡Hola Chévere! Quiero hacer una consulta.')} target="_blank" rel="noopener noreferrer"
                 className="wa-3d ml-1 grid h-9 w-9 place-items-center rounded-full" aria-label="Escríbenos por WhatsApp">
                <WhatsAppIcon className="h-[18px] w-[18px]" />
              </a>
            )
          ) : <CartButton />}
        </div>
      </div>

      {/* ---------- Menú: pegado arriba a la izquierda, sin barra ---------- */}
      <div className="menu-flotante sticky z-50 h-0" style={{ top: -22 }}>
        <div className="relative mx-auto max-w-7xl px-3 sm:px-5">
          <details className="group/menu" style={{ position: 'relative', top: 34 }}>
            <summary className="menu-boton flex h-11 w-fit cursor-pointer list-none items-center gap-2.5 rounded-full px-3 text-white [&::-webkit-details-marker]:hidden" aria-label="Abrir menú de categorías">
              <svg viewBox="0 0 24 24" className="h-7 w-7 group-open/menu:hidden" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10" /></svg>
              <svg viewBox="0 0 24 24" className="hidden h-7 w-7 group-open/menu:block" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
              <span className="text-[13px] font-extrabold uppercase tracking-[0.18em]">Menú</span>
            </summary>
            <nav aria-label="Categorías" className="absolute inset-x-3 top-full z-50 mt-9 max-h-[80dvh] overflow-y-auto rounded-[1.75rem] border border-line bg-card p-3 text-ink shadow-2xl lg:inset-x-auto lg:left-4 lg:w-[420px]">
              <ul className="flex flex-col gap-2">
                {menu.map((c, i) => {
                  const clave = claveMenu(c.nombre, c.slug)
                  return (
                    <li key={c.id}>
                      <details className="filter group/cat rounded-[1.25rem] bg-[var(--tono)] shadow-[0_4px_0_rgb(74_0_43/0.85)] transition-transform duration-300 open:-translate-y-0.5" style={{ ['--tono' as string]: tonoMenu(clave, i) }}>
                        <summary className="flex cursor-pointer list-none items-center gap-3.5 p-2 pr-3 [&::-webkit-details-marker]:hidden">
                          <span className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full bg-white shadow-[0_4px_10px_rgb(29_10_22/0.14),0_0_0_1px_rgb(29_10_22/0.06)]">
                            <IconoMenu clave={clave} />
                          </span>
                          <span className="rotulo-menu flex-1">{c.nombre}</span>
                          <span className="chev grid h-[30px] w-[30px] place-items-center rounded-full bg-white text-magenta-900 shadow-sm" aria-hidden="true">⌄</span>
                        </summary>
                        <ul className="body grid grid-cols-2 gap-1.5 px-3 pb-3">
                          <li><Link href={c.url} className="block rounded-xl bg-white px-3 py-2.5 text-sm font-bold text-magenta-700">Ver todo</Link></li>
                          {c.hijos.map((h) => <li key={h.id}><Link href={h.url} className="block rounded-xl bg-white px-3 py-2.5 text-sm font-bold text-tinta hover:bg-magenta-100">{h.nombre}</Link></li>)}
                        </ul>
                      </details>
                    </li>
                  )
                })}
              </ul>
              <div className="mt-3 flex items-center justify-between border-t border-line px-2 pt-3 sm:hidden">
                <span className="font-semibold">Modo claro / oscuro</span>
                <span className="rounded-2xl bg-[#7a0047] text-white"><ThemeToggle /></span>
              </div>
            </nav>
          </details>
        </div>
      </div>

      {/* ---------- Pantalla morada con el logo centrado ---------- */}
      <header className="masthead relative text-white">
        <Link href="/" className="group/logo mx-auto block w-fit" aria-label="Chévere, inicio">
          <Image src="/brand/logo-transparente-320.webp" alt="" width={320} height={241} priority sizes="200px"
                 className="h-[84px] w-auto transition duration-500 group-hover/logo:scale-105 sm:h-[108px]" />
        </Link>
      </header>
    </>
  )
}
