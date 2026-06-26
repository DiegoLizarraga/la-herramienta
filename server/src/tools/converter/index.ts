import type { Tool } from '../types.js'

/**
 * Placeholder. Cuando se implemente, añade aquí un `router` de Express con los
 * endpoints de conversión (imágenes, PDF↔Word, etc.) y cambia status a "ready".
 */
const tool: Tool = {
  meta: {
    id: 'converter',
    name: 'Convertidor de archivos',
    description:
      'Convierte entre formatos: imágenes (PNG ↔ JPG ↔ WebP) y documentos (PDF ↔ Word). Próximamente.',
    icon: '<->',
    status: 'soon',
    category: 'Archivos',
  },
}

export default tool
