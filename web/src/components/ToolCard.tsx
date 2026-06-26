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
      className={`card ${ready ? '' : 'soon'}`}
      onClick={() => ready && onOpen(tool.id)}
      disabled={!ready}
    >
      <span className="card-ico">{tool.icon}</span>
      <span className="card-body">
        <h3>
          {tool.name}
          {!ready && <span className="pill">PRONTO</span>}
        </h3>
        <p>{tool.description}</p>
        {!ready && <span className="construction">EN OBRAS</span>}
      </span>
    </button>
  )
}
