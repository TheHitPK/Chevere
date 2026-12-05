import type { GlobalConfig } from 'payload'
import { soloAdmin } from '../access/roles'

/**
 * Ajustes generales de la tienda. Solo el administrador los cambia.
 * "Modo catálogo": la tienda muestra productos y precios, sin carrito ni pago;
 * el cliente consulta por WhatsApp. Se apaga cuando el pago en línea esté listo.
 */
export const Ajustes: GlobalConfig = {
  slug: 'ajustes',
  label: 'Ajustes de la tienda',
  admin: { group: 'Configuración' },
  access: { read: () => true, update: soloAdmin },
  fields: [
    {
      name: 'modoCatalogo',
      label: 'Modo catálogo (sin pago en línea)',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Activado: se ocultan el carrito y el pago, y cada producto tiene el botón "Consultar por WhatsApp". Desactívalo cuando el pago en línea esté listo.' },
    },
    {
      name: 'whatsapp',
      label: 'Número de WhatsApp',
      type: 'text',
      defaultValue: '+58 412 000 0000',
      admin: { description: 'Con código de país, por ejemplo +58 412 123 4567. Aparece en el botón de consulta y en el pie de página.' },
      validate: (v: string | null | undefined) => !v || /^\+?[\d\s()-]{8,20}$/.test(v) || 'Escribe solo el número, con el código de país (+58…).',
    },
    {
      name: 'mensajeCatalogo',
      label: 'Aviso para los clientes',
      type: 'text',
      defaultValue: 'Muy pronto podrás comprar en línea. Mientras tanto, escríbenos por WhatsApp y te atendemos.',
    },
    {
      name: 'velocidadCarrusel',
      label: 'Carrusel de colecciones: segundos entre cada giro',
      type: 'number',
      defaultValue: 4,
      min: 1,
      max: 20,
      admin: { step: 0.5, description: 'Cada cuántos segundos avanza solo el carrusel de la página de inicio. Menos segundos = más rápido (por ejemplo 2); más segundos = más lento (por ejemplo 8). Se detiene mientras el mouse está encima.' },
    },
     {
      name: 'fotoCasual',
      label: 'Explora por estilo: foto Casual',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Foto vertical (ideal 1200 × 1600 px, personas al centro). Si la dejas vacía se usa la foto predeterminada.' },
    },
    {
      name: 'fotoFormal',
      label: 'Explora por estilo: foto Formal',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Foto vertical (ideal 1200 × 1600 px, personas al centro). Si la dejas vacía se usa la foto predeterminada.' },
    },
    {
      name: 'fotoFiesta',
      label: 'Explora por estilo: foto Fiesta',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Foto vertical (ideal 1200 × 1600 px, personas al centro). Si la dejas vacía se usa la foto predeterminada.' },
    },
    {
      name: 'fotoDeportivo',
      label: 'Explora por estilo: foto Deportivo',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Foto vertical (ideal 1200 × 1600 px, personas al centro). Si la dejas vacía se usa la foto predeterminada.' },
    },
    {
      name: 'mensajesMarquesina',
      label: 'Mensajes de la franja amarilla (arriba)',
      type: 'textarea',
      defaultValue: 'Envíos a todo el país\nPide por WhatsApp\nNueva colección\nOfertas por tiempo limitado',
      admin: { description: 'Un mensaje por línea. Pasan en bucle en la franja amarilla de arriba. Déjalo vacío para ocultar la franja.' },
    },
    {
      name: 'logoFestivo',
      label: 'Adornos del logo en fechas especiales',
      type: 'checkbox',
      defaultValue: true,
      admin: { description: 'Activado: el logo recibe un adorno automático en Navidad, San Valentín, Día de la Madre, etc. El logo original no se modifica. Desactívalo para mostrarlo siempre limpio.' },
    },
    {
      name: 'logoFestivoPrueba',
      label: 'Probar una fecha (opcional)',
      type: 'text',
      admin: { description: 'Para ver cómo queda el adorno de otra fecha, escribe aquí una fecha como 2026-12-24 y guarda. Bórrala para volver a la fecha real.' },
      validate: (v: string | null | undefined) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v) || 'Usa el formato año-mes-día, por ejemplo 2026-12-24.',
    },
  ],
}
