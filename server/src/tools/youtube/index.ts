import { Router } from 'express'
import { join } from 'node:path'
import { mkdirSync, readdirSync, existsSync } from 'node:fs'
import youtubeDl from 'youtube-dl-exec'
import ffmpegStatic from 'ffmpeg-static'
import type { Tool } from '../types.js'
import { DOWNLOADS_DIR } from '../../lib/paths.js'
import { createJob, getJob, updateJob, subscribe } from '../../lib/jobs.js'

const FFMPEG = (ffmpegStatic as string | null) || undefined

const router = Router()

// ── Helpers ────────────────────────────────────────────────────────────────

function isValidUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false
  try {
    const u = new URL(url)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

/** Extrae las resoluciones de vídeo disponibles, de mayor a menor. */
function extractQualities(formats: any[]): number[] {
  const heights = new Set<number>()
  for (const f of formats) {
    if (f?.vcodec && f.vcodec !== 'none' && typeof f.height === 'number') {
      heights.add(f.height)
    }
  }
  const sorted = [...heights].sort((a, b) => b - a)
  return sorted.length ? sorted : [1080, 720, 480, 360]
}

/** Devuelve el archivo final dentro de la carpeta del job (ignora .part). */
function findOutputFile(dir: string): string | undefined {
  if (!existsSync(dir)) return undefined
  return readdirSync(dir).find((f) => !f.endsWith('.part'))
}

// ── Descarga en segundo plano ────────────────────────────────────────────────

async function runDownload(
  jobId: string,
  url: string,
  mode: 'audio' | 'video',
  quality?: number,
): Promise<void> {
  const dir = join(DOWNLOADS_DIR, jobId)
  mkdirSync(dir, { recursive: true })

  updateJob(jobId, { status: 'running', stage: 'Preparando', progress: 0 })

  const flags: Record<string, unknown> = {
    output: join(dir, '%(title).180B.%(ext)s'),
    noPlaylist: true,
    noWarnings: true,
    noCheckCertificates: true,
    newline: true,
    ...(FFMPEG ? { ffmpegLocation: FFMPEG } : {}),
  }

  if (mode === 'audio') {
    flags.format = 'bestaudio/best'
    flags.extractAudio = true
    flags.audioFormat = 'mp3'
    flags.audioQuality = 0 // mejor calidad VBR
  } else {
    const h = Number(quality) || 1080
    flags.format = `bestvideo[height<=${h}]+bestaudio/best[height<=${h}]/best`
    flags.mergeOutputFormat = 'mp4'
  }

  const subprocess = youtubeDl.exec(url, flags as never)
  let stderrTail = ''

  subprocess.stdout?.on('data', (buf: Buffer) => {
    const text = buf.toString()
    const m = text.match(/\[download\]\s+(\d+(?:\.\d+)?)%/)
    if (m) {
      updateJob(jobId, {
        progress: Math.min(99, parseFloat(m[1])),
        stage: mode === 'audio' ? 'Descargando audio' : 'Descargando vídeo',
      })
    }
    if (/\[(ExtractAudio|Merger|VideoConvertor|VideoRemuxer)\]/.test(text)) {
      updateJob(jobId, { stage: 'Procesando con ffmpeg', progress: 99 })
    }
  })

  subprocess.stderr?.on('data', (buf: Buffer) => {
    stderrTail = (stderrTail + buf.toString()).slice(-500)
  })

  try {
    await subprocess
  } catch {
    throw new Error(
      stderrTail.trim() || 'yt-dlp falló al descargar. Revisa el enlace e inténtalo de nuevo.',
    )
  }

  const file = findOutputFile(dir)
  if (!file) throw new Error('La descarga terminó pero no se generó ningún archivo.')

  updateJob(jobId, {
    status: 'done',
    progress: 100,
    stage: 'Completado',
    fileName: file,
    filePath: join(dir, file),
  })
}

// ── Rutas ────────────────────────────────────────────────────────────────────

/** Lee metadatos del enlace sin descargar nada. */
router.post('/info', async (req, res) => {
  const { url } = req.body ?? {}
  if (!isValidUrl(url)) return res.status(400).json({ error: 'La URL no es válida.' })

  try {
    const info = (await youtubeDl(url, {
      dumpSingleJson: true,
      noWarnings: true,
      noCheckCertificates: true,
      noPlaylist: true,
    })) as any

    res.json({
      title: info.title ?? 'Sin título',
      thumbnail: info.thumbnail ?? null,
      duration: info.duration ?? null,
      uploader: info.uploader ?? info.channel ?? null,
      qualities: extractQualities(info.formats ?? []),
    })
  } catch {
    res
      .status(502)
      .json({ error: 'No se pudo leer la información del enlace. ¿La URL es correcta?' })
  }
})

/** Inicia una descarga y devuelve el id del job para seguir el progreso. */
router.post('/download', (req, res) => {
  const { url, mode = 'audio', quality } = req.body ?? {}
  if (!isValidUrl(url)) return res.status(400).json({ error: 'La URL no es válida.' })
  if (mode !== 'audio' && mode !== 'video') {
    return res.status(400).json({ error: 'El modo debe ser "audio" o "video".' })
  }

  const job = createJob()
  res.json({ jobId: job.id })

  runDownload(job.id, url, mode, quality).catch((e: unknown) => {
    updateJob(job.id, {
      status: 'error',
      stage: 'Error',
      error: e instanceof Error ? e.message : String(e),
    })
  })
})

/** Stream de progreso en tiempo real (Server-Sent Events). */
router.get('/progress/:jobId', (req, res) => {
  const job = getJob(req.params.jobId)
  if (!job) return res.status(404).end()

  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders?.()

  const send = (j: unknown) => res.write(`data: ${JSON.stringify(j)}\n\n`)
  send(job)

  if (job.status === 'done' || job.status === 'error') {
    return res.end()
  }

  const unsub = subscribe(req.params.jobId, (j) => {
    send(j)
    if (j.status === 'done' || j.status === 'error') res.end()
  })
  req.on('close', unsub)
})

/** Entrega el archivo descargado al navegador. */
router.get('/file/:jobId', (req, res) => {
  const job = getJob(req.params.jobId)
  if (!job || job.status !== 'done' || !job.filePath || !existsSync(job.filePath)) {
    return res.status(404).json({ error: 'El archivo no está disponible.' })
  }
  res.download(job.filePath, job.fileName ?? 'descarga')
})

const tool: Tool = {
  meta: {
    id: 'youtube',
    name: 'Descargador de YouTube',
    description:
      'Pega un enlace y descarga el audio (MP3) o el vídeo (MP4). Funciona con YouTube y cientos de webs.',
    icon: '|>',
    status: 'ready',
    category: 'Descargas',
  },
  router,
}

export default tool
