import { EventEmitter } from 'node:events'
import { randomUUID } from 'node:crypto'
import { rmSync } from 'node:fs'
import { join } from 'node:path'
import { DOWNLOADS_DIR } from './paths.js'

export type JobStatus = 'pending' | 'running' | 'done' | 'error'

export interface Job {
  id: string
  status: JobStatus
  /** 0–100 */
  progress: number
  /** Texto legible del paso actual ("Descargando audio", "Procesando"...) */
  stage: string
  fileName?: string
  filePath?: string
  error?: string
  createdAt: number
}

const jobs = new Map<string, Job>()
const emitters = new Map<string, EventEmitter>()

export function createJob(): Job {
  const job: Job = {
    id: randomUUID(),
    status: 'pending',
    progress: 0,
    stage: 'En cola',
    createdAt: Date.now(),
  }
  jobs.set(job.id, job)
  emitters.set(job.id, new EventEmitter())
  return job
}

export function getJob(id: string): Job | undefined {
  return jobs.get(id)
}

export function updateJob(id: string, patch: Partial<Job>): void {
  const job = jobs.get(id)
  if (!job) return
  Object.assign(job, patch)
  emitters.get(id)?.emit('update', job)
}

/** Escucha cambios de un job. Devuelve una función para cancelar la suscripción. */
export function subscribe(id: string, fn: (job: Job) => void): () => void {
  const em = emitters.get(id)
  if (!em) return () => {}
  em.on('update', fn)
  return () => em.off('update', fn)
}

const ONE_HOUR = 60 * 60 * 1000

/** Borra periódicamente jobs y archivos viejos para no llenar el disco. */
export function startJobCleanup(): void {
  setInterval(() => {
    const now = Date.now()
    for (const [id, job] of jobs) {
      if (now - job.createdAt > ONE_HOUR) {
        try {
          rmSync(join(DOWNLOADS_DIR, id), { recursive: true, force: true })
        } catch {
          /* ignore */
        }
        jobs.delete(id)
        emitters.delete(id)
      }
    }
  }, 15 * 60 * 1000).unref()
}
