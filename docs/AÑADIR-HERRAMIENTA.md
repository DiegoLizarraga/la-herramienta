# Cómo añadir una herramienta

La Herramienta es modular: cada herramienta es un "plugin" con dos partes —
su **backend** (carpeta en `server/`) y su **interfaz** (carpeta en `web/`).
No hace falta tocar código central; el sistema descubre las herramientas solo.

A modo de ejemplo, vamos a crear una herramienta imaginaria llamada `qr`
(generador de códigos QR).

## 1. Backend — `server/src/tools/qr/index.ts`

Crea la carpeta y exporta por defecto un objeto `Tool`:

```ts
import { Router } from 'express'
import type { Tool } from '../types.js'

const router = Router()

router.post('/generar', (req, res) => {
  const { texto } = req.body ?? {}
  // ...tu lógica...
  res.json({ ok: true })
})

const tool: Tool = {
  meta: {
    id: 'qr',                       // define la ruta /api/tools/qr
    name: 'Generador de QR',
    description: 'Convierte texto o enlaces en un código QR descargable.',
    icon: '[#]',                    // glifo ASCII, sin emojis
    status: 'ready',                // 'ready' = funcional, 'soon' = próximamente
    category: 'Utilidades',
  },
  router,                           // se monta automáticamente en /api/tools/qr
}

export default tool
```

El servidor (`server/src/tools/registry.ts`) recorre las subcarpetas de
`tools/` al arrancar y carga este `export default`. **Eso es todo en el backend.**

### Tareas largas (con barra de progreso)

Si tu herramienta tarda (descargas, conversiones), usa el sistema de _jobs_ ya
incluido en `server/src/lib/jobs.ts`. Mira `tools/youtube/index.ts` como
referencia: crea un job, lánzalo en segundo plano, emite progreso con
`updateJob()` y expónlo por _Server-Sent Events_. El frontend lo consume con un
`EventSource`.

Para archivos temporales usa `DOWNLOADS_DIR` de `server/src/lib/paths.ts`
(se limpian solos cada hora).

## 2. Interfaz — `web/src/tools/qr/QrTool.tsx`

Crea el componente de React con la UI de tu herramienta:

```tsx
export default function QrTool() {
  return <div className="panel">{/* tu interfaz */}</div>
}
```

Reutiliza las clases CSS existentes (`.panel`, `.input`, `.btn`,
`.progress`, `.banner`…) para mantener el estilo coherente.

## 3. Registra la UI — `web/src/tools/registry.tsx`

Añade una línea que asocie el `id` con tu componente:

```tsx
import QrTool from './qr/QrTool'

export const toolComponents: Record<string, ComponentType> = {
  youtube: YoutubeTool,
  qr: QrTool, // <- nueva línea
}
```

## Listo

Arranca con `npm run dev` y tu herramienta aparecerá como una tarjeta en el
home, lista para usarse. Si pusiste `status: 'soon'` y sin `router`, saldrá como
"Próximamente" (útil para reservar el hueco antes de implementarla).

### Checklist

- [ ] `server/src/tools/<id>/index.ts` con `export default` de tipo `Tool`.
- [ ] (Si hay UI) `web/src/tools/<id>/<Nombre>Tool.tsx`.
- [ ] (Si hay UI) línea añadida en `web/src/tools/registry.tsx`.
- [ ] `id` igual en backend y en el registro del frontend.
- [ ] Si añades dependencias npm, instálalas en el paquete correcto
      (`npm install <pkg> -w server` o `-w web`).
