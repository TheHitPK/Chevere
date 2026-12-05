import Image from 'next/image'
import { FESTIVO_DEFS, FESTIVO_SVG } from '@/lib/festivos-svg'
import type { ClaveFestivo } from '@/lib/festivos'

/** Logo original de Chévere. En fechas especiales se le suma un adorno 3D encima; el archivo del logo no cambia. */
export function LogoMarca({ festivo, className, sizes = '200px' }: { festivo: ClaveFestivo | null; className?: string; sizes?: string }) {
  return (
    <span className="relative inline-block leading-none">
      <Image src="/brand/logo-transparente-320.webp" alt="" width={320} height={241} priority sizes={sizes} className={className} />
      {festivo && FESTIVO_SVG[festivo] && (
        <svg
          viewBox="0 0 320 241"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          aria-hidden="true"
          data-festivo={festivo}
          dangerouslySetInnerHTML={{ __html: FESTIVO_DEFS + FESTIVO_SVG[festivo] }}
        />
      )}
    </span>
  )
}
