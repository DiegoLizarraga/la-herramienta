import { useEffect, useState } from 'react'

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

/** Spinner ASCII de la epoca: | / - \ (no spinner CSS redondo). */
function useAsciiSpinner(active: boolean): string {
  const [f, setF] = useState(0)
  useEffect(() => {
    if (!active) return
    const id = setInterval(() => setF((x) => x + 1), 120)
    return () => clearInterval(id)
  }, [active])
  return ['|', '/', '-', '\\'][f % 4]
}

const TOTAL_BLOCKS = 30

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

  const spin = useAsciiSpinner(analyzing || downloading)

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
    setStage('Iniciando...')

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
          setDoneMsg('Listo. La descarga deberia empezar automaticamente.')
          setDownloading(false)
        } else if (job.status === 'error') {
          es.close()
          setError(job.error || 'La descarga fallo.')
          setDownloading(false)
        }
      }

      es.onerror = () => {
        es.close()
        setError('Se perdio la conexion con el servidor durante la descarga.')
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

  const lit = Math.round((progress / 100) * TOTAL_BLOCKS)
  const asciiFill = Math.round((progress / 100) * 12)
  const asciiMeter = '[' + '#'.repeat(asciiFill) + '.'.repeat(12 - asciiFill) + ']'

  return (
    <div className="panel-tool">
      <div className="group">
        <span className="group-title">Enlace</span>
        <div className="row">
          <input
            className="input"
            type="text"
            placeholder="http://www.youtube.com/watch?v=..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !analyzing && analyze()}
          />
          <button className="btn" onClick={analyze} disabled={analyzing || !url.trim()}>
            {analyzing ? `Analizando ${spin}` : 'Analizar'}
          </button>
        </div>

        {info && (
          <div className="preview">
            {info.thumbnail && (
              <span className="preview-frame">
                <img src={info.thumbnail} alt="" />
              </span>
            )}
            <div className="preview-meta">
              <strong>{info.title}</strong>
              <span>
                {info.uploader ? `${info.uploader}  ` : ''}
                {formatDuration(info.duration)}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="group">
        <span className="group-title">Formato</span>
        <div className="radios">
          <button
            className="radio"
            onClick={() => setMode('audio')}
            aria-pressed={mode === 'audio'}
          >
            <span className="mark">{mode === 'audio' ? '(•)' : '( )'}</span> Audio MP3
          </button>
          <button
            className="radio"
            onClick={() => setMode('video')}
            aria-pressed={mode === 'video'}
          >
            <span className="mark">{mode === 'video' ? '(•)' : '( )'}</span> Video MP4
          </button>
        </div>

        {mode === 'video' && (
          <>
            <label className="field-label">Calidad maxima:</label>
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
      </div>

      {downloading && (
        <div className="group">
          <span className="group-title">Progreso</span>
          <div className="progress">
            {Array.from({ length: lit }, (_, i) => (
              <span key={i} className="blk" />
            ))}
          </div>
          <div className="lcd">
            {asciiMeter} {String(Math.round(progress)).padStart(3, '0')}% &mdash; {stage} {spin}
          </div>
        </div>
      )}

      {error && (
        <div className="banner err">
          <span className="bi">[!]</span>
          {error}
        </div>
      )}
      {doneMsg && (
        <div className="banner ok">
          <span className="bi">[OK]</span>
          {doneMsg}
        </div>
      )}

      <div className="actions">
        <button
          className="btn default"
          onClick={startDownload}
          disabled={downloading || !url.trim()}
        >
          {downloading ? `Descargando ${spin}` : `Descargar ${mode === 'audio' ? 'MP3' : 'MP4'}`}
        </button>
      </div>
    </div>
  )
}
