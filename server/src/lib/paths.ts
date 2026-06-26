import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mkdirSync } from 'node:fs'

const here = dirname(fileURLToPath(import.meta.url))

/** Carpeta raíz del paquete server/ */
export const SERVER_ROOT = join(here, '..', '..')

/** Donde se guardan los archivos temporales que generan las herramientas. */
export const DOWNLOADS_DIR = join(SERVER_ROOT, 'downloads')

mkdirSync(DOWNLOADS_DIR, { recursive: true })
