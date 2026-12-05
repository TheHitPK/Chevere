/**
 * Seed de PRODUCCIÓN: crea solo el árbol de categorías (Damas, Caballeros, Niños, Accesorios, Calzado
 * y sus subcategorías). No crea empleados, ni productos de muestra, ni contraseñas.
 *
 * Es seguro ejecutarlo muchas veces: si ya existe alguna categoría, no hace nada.
 * Corre solo en cada despliegue de Vercel (script `vercel-build`).
 */
import config from '@payload-config'
import { getPayload } from 'payload'
import { ARBOL } from './lib/arbol-categorias'
import { slugify } from './fields/slug'

const payload = await getPayload({ config })

// Idempotente: crea solo las categorías principales que falten (así una categoría nueva, como Juguetes,
// aparece también en tiendas que ya estaban en marcha, sin tocar lo que ya existe).
const existentes = await payload.find({ collection: 'categorias', limit: 500, depth: 0, pagination: false })
const slugs = new Set(existentes.docs.map((c) => c.slug))
let orden = existentes.docs.filter((c) => !c.padre).length
let creadas = 0
for (const [principal, subs] of Object.entries(ARBOL)) {
  if (slugs.has(slugify(principal))) continue
  const padre = await payload.create({ collection: 'categorias', data: { nombre: principal, orden: orden++ } })
  let o = 0
  for (const sub of subs) {
    await payload.create({
      collection: 'categorias',
      data: { nombre: sub, slug: `${padre.slug}-${sub}`, padre: padre.id, orden: o++ },
    })
  }
  creadas++
}
if (!creadas) {
  payload.logger.info('Las categorías ya existen; no se crea nada.')
  process.exit(0)
}
payload.logger.info('Categorías nuevas creadas. Las fotos de portada se suben después desde el panel.')
process.exit(0)
