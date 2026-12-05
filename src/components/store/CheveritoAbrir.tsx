'use client'

import type { ReactNode } from 'react'

/** Botón que abre el chat de Cheverito desde cualquier parte de la página. */
export function CheveritoAbrir({ className, children }: { className?: string; children: ReactNode }) {
  return <button type="button" className={className} onClick={() => window.dispatchEvent(new Event('cheverito:abrir'))}>{children}</button>
}

export function CheveritoCara({ className = '' }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/cheverito/avatar.webp" alt="" width={256} height={256} className={`rounded-full object-cover ${className}`} />
}
