import type { Router } from 'express'

export interface ToolMeta {
  /** Identificador único y url-safe, p.ej. "youtube". Define la ruta /api/tools/<id>. */
  id: string
  /** Nombre visible en la interfaz. */
  name: string
  /** Descripción corta de qué hace. */
  description: string
  /** Emoji que se usa como icono. */
  icon: string
  /** "ready" = funcional, "soon" = placeholder/próximamente. */
  status: 'ready' | 'soon'
  /** Categoría para agrupar en el home (opcional). */
  category?: string
}

export interface Tool {
  meta: ToolMeta
  /** Router de Express que se monta en /api/tools/<id>. Opcional para placeholders. */
  router?: Router
}
