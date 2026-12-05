import { getProductos } from '@/lib/store'

export const revalidate = 300

/** Catálogo ligero para Cheverito: solo lo necesario para recomendar (se pide al abrir el chat). */
export async function GET() {
  const { productos } = await getProductos({ limit: 200, sort: '-createdAt' })
  const items = productos
    .filter((p) => p.stockTotal > 0)
    .map((p) => ({
      s: p.slug,
      n: p.nombre,
      p: p.precioOferta ?? p.precio,
      o: p.precioOferta ? p.precio : undefined,
      g: p.principal?.slug ?? p.categoria?.slug ?? '',
      gn: p.principal?.nombre ?? p.categoria?.nombre ?? '',
      c: p.categoria?.slug ?? '',
      cn: p.categoria?.nombre ?? '',
      i: p.imagenes[0]?.thumb ?? p.colores[0]?.poster ?? '',
      t: Array.from(new Set(p.colores.flatMap((c) => c.tallas.filter((t) => t.stock > 0).map((t) => t.talla)))),
      co: p.colores.map((c) => c.color),
    }))
  return Response.json(items)
}
