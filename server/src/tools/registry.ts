import { readdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import type { Tool } from './types.js'

const here = dirname(fileURLToPath(import.meta.url))

/**
 * Auto-descubre las herramientas: recorre las subcarpetas de tools/ y carga
 * el `default export` de cada index. Para añadir una herramienta basta con
 * crear una carpeta con su index.ts — no hay que tocar este archivo.
 */
export async function loadTools(): Promise<Tool[]> {
  const entries = readdirSync(here, { withFileTypes: true })
  const tools: Tool[] = []

  for (const entry of entries) {
    if (!entry.isDirectory()) continue

    const indexTs = join(here, entry.name, 'index.ts')
    const indexJs = join(here, entry.name, 'index.js')
    const file = existsSync(indexTs) ? indexTs : existsSync(indexJs) ? indexJs : null
    if (!file) continue

    const mod = await import(pathToFileURL(file).href)
    const tool = mod.default as Tool | undefined
    if (tool?.meta?.id) {
      tools.push(tool)
    } else {
      console.warn(`[!] La carpeta tools/${entry.name} no exporta una herramienta válida.`)
    }
  }

  return tools.sort((a, b) => a.meta.name.localeCompare(b.meta.name, 'es'))
}
