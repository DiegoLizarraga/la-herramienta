import type { ComponentType } from 'react'
import YoutubeTool from './youtube/YoutubeTool'

/**
 * Mapa de id de herramienta -> componente de su interfaz.
 * Para añadir la UI de una herramienta nueva, impórtala y añádela aquí.
 */
export const toolComponents: Record<string, ComponentType> = {
  youtube: YoutubeTool,
}
