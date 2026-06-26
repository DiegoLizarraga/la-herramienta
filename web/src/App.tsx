import { useEffect, useState } from 'react'
import { fetchTools, type ToolMeta } from './api'
import Home from './components/Home'
import { toolComponents } from './tools/registry'

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10_000)
    return () => clearInterval(id)
  }, [])
  return now.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })
}

export default function App() {
  const [tools, setTools] = useState<ToolMeta[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [active, setActive] = useState<string | null>(null)
  const clock = useClock()

  useEffect(() => {
    fetchTools()
      .then(setTools)
      .catch((e) => setError(e instanceof Error ? e.message : String(e)))
  }, [])

  const activeTool = tools?.find((t) => t.id === active) ?? null
  const ActiveComponent = active ? toolComponents[active] : null
  const path = `C:\\TOOLS\\${activeTool ? activeTool.id.toUpperCase() + '.EXE' : ''}`

  return (
    <div className="desktop">
      <div className="window">
        <div className="titlebar">
          <span className="tb-ico">&gt;_</span>
          <button className="tb-title" onClick={() => setActive(null)} title="Ir al inicio">
            La Herramienta - [{path}]
          </button>
          <div className="tb-controls">
            <span className="tb-btn" aria-hidden>
              _
            </span>
            <span className="tb-btn" aria-hidden>
              □
            </span>
            <span className="tb-btn" aria-hidden>
              ×
            </span>
          </div>
        </div>

        <div className="menubar">
          <span>
            <u>A</u>rchivo
          </span>
          <span>
            <u>E</u>ditar
          </span>
          <span>
            <u>V</u>er
          </span>
          <span>
            Ay<u>u</u>da
          </span>
        </div>

        <div className="window-body">
          <div className="workspace">
            {error && (
              <div className="banner err">
                <span className="bi">[!]</span>
                {error} ¿Esta corriendo el servidor? Ejecuta: npm run dev
              </div>
            )}

            {!active && tools && <Home tools={tools} onOpen={setActive} />}
            {!active && !tools && !error && <div className="loading">Cargando...</div>}

            {activeTool && (
              <section>
                <div className="toolbar">
                  <button className="btn sm" onClick={() => setActive(null)}>
                    &lt;&lt; Volver
                  </button>
                  <h1>{activeTool.name}</h1>
                </div>
                {ActiveComponent ? (
                  <ActiveComponent />
                ) : (
                  <div className="banner">
                    <span className="bi">[i]</span>
                    Esta herramienta todavia no tiene interfaz.
                  </div>
                )}
              </section>
            )}
          </div>
        </div>

        <div className="statusbar">
          <span className="cell grow">{activeTool ? activeTool.name : 'Listo.'}</span>
          <span className="cell">100% LOCAL</span>
          <span className="cell blink">{clock}</span>
        </div>
      </div>
    </div>
  )
}
