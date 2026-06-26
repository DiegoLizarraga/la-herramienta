import type { Tool } from '../types.js'

/** Placeholder. Reducirá el peso de imágenes y PDFs sin perder calidad notable. */
const tool: Tool = {
  meta: {
    id: 'compressor',
    name: 'Compresor de imágenes y PDF',
    description: 'Reduce el peso de tus archivos manteniendo la calidad. Próximamente.',
    icon: '>|<',
    status: 'soon',
    category: 'Archivos',
  },
}

export default tool
