export interface ToolMeta {
  id: string
  name: string
  description: string
  icon: string
  status: 'ready' | 'soon'
  category?: string
}

export async function fetchTools(): Promise<ToolMeta[]> {
  const r = await fetch('/api/tools')
  if (!r.ok) throw new Error('No se pudo cargar la lista de herramientas.')
  return r.json()
}
