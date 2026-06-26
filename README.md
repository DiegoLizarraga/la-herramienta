```
  _              _   _                                _            _
 | |    __ _    | | | | ___ _ __ _ __ __ _ _ __ ___ (_) ___ _ __ | |_ __ _
 | |   / _` |   | |_| |/ _ \ '__| '__/ _` | '_ ` _ \| |/ _ \ '_ \| __/ _` |
 | |__| (_| |   |  _  |  __/ |  | | | (_| | | | | | | |  __/ | | | || (_| |
 |_____\__,_|   |_| |_|\___|_|  |_|  \__,_|_| |_| |_|_|\___|_| |_|\__\__,_|
```

**Suite de herramientas locales y gratis para el día a día.** Sin suscripciones, sin nube, sin límites: todo corre en tu propia PC.

La idea es simple: muchas cosas que pagamos con suscripciones (descargar un vídeo, convertir un PDF, comprimir una imagen) son operaciones que tu propio ordenador puede hacer gratis. *La Herramienta* las junta todas en un solo lugar, con una interfaz que no pide perdón por verse del año 2001.

> Úsala solo con contenido del que tengas derecho a descargar o convertir. Es una herramienta de uso personal.

## Herramientas

| Herramienta | Estado | Qué hace |
|---|---|---|
| Descargador de YouTube/Video | LISTA | Pega una URL y descarga audio (MP3) o vídeo (MP4) desde YouTube y cientos de webs. |
| Convertidor de archivos | EN OBRAS | Imágenes (PNG / JPG / WebP) y documentos (PDF / Word). |
| Compresor | EN OBRAS | Reduce el peso de imágenes y PDFs. |

¿Quieres añadir una herramienta? Es fácil — mira [docs/AÑADIR-HERRAMIENTA.md](docs/AÑADIR-HERRAMIENTA.md).

## Cómo usarla

Necesitas [Node.js](https://nodejs.org) 18 o superior. Nada más: los binarios de `yt-dlp` y `ffmpeg` se descargan solos al instalar.

```bash
# 1. Instala las dependencias (descarga yt-dlp + ffmpeg automáticamente)
npm install

# 2. Arranca la app
npm run dev
```

Luego abre **http://localhost:5173** en tu navegador. Listo.

(La API corre por debajo en el puerto `4123`. Si necesitas otro, usa `PORT=xxxx`.)

## Arquitectura

Monorepo con dos paquetes y un sistema modular de "plugins":

```
la-herramienta/
├── server/          # API en Node + Express + TypeScript
│   └── src/
│       ├── index.ts         # arranque del servidor
│       ├── lib/             # utilidades compartidas (jobs, paths...)
│       └── tools/           # una carpeta por herramienta (backend)
│           └── youtube/
└── web/             # Frontend en Vite + React + TypeScript
    └── src/
        ├── App.tsx
        ├── components/
        └── tools/           # una carpeta por herramienta (UI)
            └── youtube/
```

Cada herramienta se auto-registra: el backend expone su router bajo `/api/tools/<id>` y el frontend la muestra como un programa en el escritorio. No hay que tocar código central para añadir una nueva.

## Contribuir

Proyecto open source y gratis. Toda ayuda es bienvenida: nuevas herramientas, traducciones, mejoras de UI o reportes de bugs. Empieza por [docs/AÑADIR-HERRAMIENTA.md](docs/AÑADIR-HERRAMIENTA.md).

## Licencia

[MIT](LICENSE) — libre para usar, modificar y compartir.
