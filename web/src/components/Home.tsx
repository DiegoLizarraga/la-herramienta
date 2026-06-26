import type { ToolMeta } from '../api'
import ToolCard from './ToolCard'

export default function Home({
  tools,
  onOpen,
}: {
  tools: ToolMeta[]
  onOpen: (id: string) => void
}) {
  return (
    <>
      <section className="hero">
        <h1>
          Tus herramientas del día a día, <span className="grad">gratis</span> y locales.
        </h1>
        <p>Descarga, convierte y comprime sin suscripciones ni subir nada a la nube.</p>
      </section>

      <div className="tool-grid">
        {tools.map((tool) => (
          <ToolCard key={tool.id} tool={tool} onOpen={onOpen} />
        ))}
      </div>
    </>
  )
}
