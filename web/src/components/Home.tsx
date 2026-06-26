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
      <section className="splash">
        <h1>LA HERRAMIENTA</h1>
        <p className="sub">
          Tus utilidades del dia a dia. 100% LOCAL, gratis, sin instalar y sin nube.
        </p>
        <span className="ver">v0.1 &mdash; C:\TOOLS\ listo.</span>
      </section>

      <div className="section-bar">PROGRAMAS DISPONIBLES</div>
      <div className="icon-grid">
        {tools.map((tool) => (
          <ToolCard key={tool.id} tool={tool} onOpen={onOpen} />
        ))}
      </div>
    </>
  )
}
