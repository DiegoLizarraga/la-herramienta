import { useEffect, useState } from 'react'
import { fetchTools, type ToolMeta } from './api'
import Home from './components/Home'
import { toolComponents } from './tools/registry'

export default function App() {
  const [tools, setTools] = useState<ToolMeta[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    fetchTools()
      .then(setTools)
      .catch((e) => setError(e instanceof Error ? e.message : String(e)))
  }, [])

  const activeTool = tools?.find((t) => t.id === active) ?? null
  const ActiveComponent = active ? toolComponents[active] : null

  return (
    <div className="app">
      <header className="app-header">
        <button className="brand" onClick={() => setActive(null)}>
          <span className="brand-icon">🧰</span>
          <span className="brand-text">La Herramienta</span>
        </button>
        {activeTool && (
          <button className="back-btn" onClick={() => setActive(null)}>
            ← Todas las herramientas
          </button>
        )}
      </header>

      <main className="app-main">
        {error && (
          <div className="banner banner-error">
            ⚠️ {error}
            <br />
            <small>¿Está corriendo el servidor? Ejecuta `npm run dev`.</small>
          </div>
        )}

        {!active && tools && <Home tools={tools} onOpen={setActive} />}
        {!active && !tools && !error && <div className="loading">Cargando herramientas…</div>}

        {activeTool && (
          <section className="tool-view">
            <div className="tool-view-head">
              <span className="tool-view-icon">{activeTool.icon}</span>
              <div>
                <h1>{activeTool.name}</h1>
                <p>{activeTool.description}</p>
              </div>
            </div>
            {ActiveComponent ? (
              <ActiveComponent />
            ) : (
              <div className="banner">Esta herramienta aún no tiene interfaz.</div>
            )}
          </section>
        )}
      </main>

      <footer className="app-footer">Hecho con ❤️ · Open source · Todo corre en tu PC</footer>
    </div>
  )
}
