import { useState } from 'react'

interface Info {
  title: string
  thumbnail: string | null
  duration: number | null
  uploader: string | null
  qualities: number[]
}

type Mode = 'audio' | 'video'

const API = '/api/tools/youtube'

function formatDuration(seconds: number | null): string {
  if (!seconds) return ''
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  const mm = String(m).padStart(h ? 2 : 1, '0')
  const ss = String(s).padStart(2, '0')
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

export default function YoutubeTool() {
  const [url, setUrl] = useState('')
  const [info, setInfo] = useState<Info | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [mode, setMode] = useState<Mode>('audio')
  const [quality, setQuality] = useState<number>(1080)
  const [downloading, setDownloading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [stage, setStage] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [doneMsg, setDoneMsg] = useState<string | null>(null)

  async function analyze() {
    if (!url.trim()) return
    setAnalyzing(true)
    setError(null)
    setInfo(null)
    setDoneMsg(null)
    try {
      const r = await fetch(`${API}/info`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      })
      const data = await r.json()
      if (!r.ok) throw new Error(data.error || 'No se pudo analizar el enlace.')
      setInfo(data)
      if (data.qualities?.length) setQuality(data.qualities[0])
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setAnalyzing(false)
    }
  }

  async function startDownload() {
    if (!url.trim()) return
    setDownloading(true)
    setError(null)
    setDoneMsg(null)
    setProgress(0)
    setStage('Iniciando…')

    try {
      const r = await fetch(`${API}/download`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim(), mode, quality }),
      })
      const data = await r.json()
      if (!r.ok) throw new Error(data.error || 'No se pudo iniciar la descarga.')

      const jobId: string = data.jobId
      const es = new EventSource(`${API}/progress/${jobId}`)

      es.onmessage = (ev) => {
        const job = JSON.parse(ev.data)
        setProgress(job.progress ?? 0)
        setStage(job.stage ?? '')

        if (job.status === 'done') {
          es.close()
          triggerFileDownload(jobId)
          setDoneMsg('¡Listo! La descarga debería empezar automáticamente.')
          setDownloading(false)
        } else if (job.status === 'error') {
          es.close()
          setError(job.error || 'La descarga falló.')
          setDownloading(false)
        }
      }

      es.onerror = () => {
        es.close()
        setError('Se perdió la conexión con el servidor durante la descarga.')
        setDownloading(false)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setDownloading(false)
    }
  }

  function triggerFileDownload(jobId: string) {
    const a = document.createElement('a')
    a.href = `${API}/file/${jobId}`
    a.download = ''
    document.body.appendChild(a)
    a.click()
    a.remove()
  }

  return (
    <div className="panel">
      <div className="input-row">
        <input
          className="input"
          type="text"
          placeholder="Pega aquí el enlace de YouTube (o de otra web)…"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !analyzing && analyze()}
        />
        <button className="btn btn-ghost" onClick={analyze} disabled={analyzing || !url.trim()}>
          {analyzing ? 'Analizando…' : 'Analizar'}
        </button>
      </div>

      {info && (
        <div className="preview">
          {info.thumbnail && <img src={info.thumbnail} alt="" />}
          <div className="preview-meta">
            <strong>{info.title}</strong>
            <span>
              {info.uploader ? `${info.uploader} · ` : ''}
              {formatDuration(info.duration)}
            </span>
          </div>
        </div>
      )}

      <label className="field-label">Formato</label>
      <div className="segment">
        <button className={mode === 'audio' ? 'active' : ''} onClick={() => setMode('audio')}>
          🎵 Audio (MP3)
        </button>
        <button className={mode === 'video' ? 'active' : ''} onClick={() => setMode('video')}>
          🎬 Vídeo (MP4)
        </button>
      </div>

      {mode === 'video' && (
        <>
          <label className="field-label">Calidad máxima</label>
          <select
            className="select"
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
          >
            {(info?.qualities ?? [1080, 720, 480, 360]).map((q) => (
              <option key={q} value={q}>
                {q}p
              </option>
            ))}
          </select>
        </>
      )}

      {downloading && (
        <div className="progress">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="progress-text">
            <span>{stage}</span>
            <span>{Math.round(progress)}%</span>
          </div>
        </div>
      )}

      {error && <div className="banner banner-error" style={{ marginTop: 18 }}>⚠️ {error}</div>}
      {doneMsg && (
        <div className="banner banner-success" style={{ marginTop: 18 }}>✅ {doneMsg}</div>
      )}

      <div className="actions">
        <button className="btn" onClick={startDownload} disabled={downloading || !url.trim()}>
          {downloading ? 'Descargando…' : `Descargar ${mode === 'audio' ? 'MP3' : 'MP4'}`}
        </button>
      </div>
    </div>
  )
}
