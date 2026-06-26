import express from 'express'
import cors from 'cors'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { loadTools } from './tools/registry.js'
import { SERVER_ROOT } from './lib/paths.js'
import { startJobCleanup } from './lib/jobs.js'

const app = express()
app.use(cors())
app.use(express.json({ limit: '2mb' }))

const tools = await loadTools()

// Lista de herramientas disponibles (la consume el home del frontend).
app.get('/api/tools', (_req, res) => {
  res.json(tools.map((t) => t.meta))
})

// Monta el router de cada herramienta bajo /api/tools/<id>.
console.log('\n[*] Herramientas cargadas:')
for (const tool of tools) {
  const tag = tool.meta.status === 'ready' ? '[OK]' : '[--]'
  if (tool.router) {
    app.use(`/api/tools/${tool.meta.id}`, tool.router)
  }
  console.log(`   ${tag} ${tool.meta.name}  ->  /api/tools/${tool.meta.id}`)
}

app.get('/api/health', (_req, res) => res.json({ ok: true }))

// En producción (tras `npm run build`) servimos el frontend ya compilado.
const webDist = join(SERVER_ROOT, '..', 'web', 'dist')
if (existsSync(webDist)) {
  app.use(express.static(webDist))
  app.get('*', (_req, res) => res.sendFile(join(webDist, 'index.html')))
}

const PORT = Number(process.env.PORT) || 4123
app.listen(PORT, () => {
  console.log(`\n>_ La Herramienta - API lista en http://localhost:${PORT}`)
  if (!existsSync(webDist)) {
    console.log('   Frontend en dev: http://localhost:5173\n')
  }
})

startJobCleanup()
