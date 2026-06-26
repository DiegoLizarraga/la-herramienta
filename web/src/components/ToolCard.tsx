import type { ToolMeta } from '../api'

export default function ToolCard({
  tool,
  onOpen,
}: {
  tool: ToolMeta
  onOpen: (id: string) => void
}) {
  const ready = tool.status === 'ready'
  return (
    <button
      className={`card ${ready ? '' : 'card-soon'}`}
      onClick={() => ready && onOpen(tool.id)}
      disabled={!ready}
    >
      <div className="card-icon">{tool.icon}</div>
      <div className="card-body">
        <h3>
          {tool.name}
          {!ready && <span className="pill">Pronto</span>}
        </h3>
        <p>{tool.description}</p>
      </div>
    </button>
  )
}
