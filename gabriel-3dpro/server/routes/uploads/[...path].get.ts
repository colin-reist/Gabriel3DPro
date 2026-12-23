import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'

// Sert les photos et les fichiers 3D envoyés depuis l'admin. Les noms sont uniques,
// le navigateur peut donc les garder en cache très longtemps.
const ALLOWED: [RegExp, string][] = [
  [/^products\/\d+\/[0-9a-f-]+(-thumb)?\.webp$/, 'image/webp'],
  [/^models\/\d+\/[0-9a-f-]+\.stl$/, 'model/stl'],
  [/^models\/\d+\/[0-9a-f-]+\.glb$/, 'model/gltf-binary'],
  [/^site\/[0-9a-f-]+\.webp$/, 'image/webp'],
  [/^site\/[0-9a-f-]+\.stl$/, 'model/stl'],
  [/^site\/[0-9a-f-]+\.glb$/, 'model/gltf-binary']
]

export default defineEventHandler(async (event) => {
  const relative = getRouterParam(event, 'path') ?? ''
  const contentType = ALLOWED.find(([pattern]) => pattern.test(relative))?.[1]
  if (!contentType) {
    throw createError({ status: 404, statusMessage: 'Fichier introuvable' })
  }
  const full = safeUploadPath(relative)
  const info = await stat(full).catch(() => null)
  if (!info?.isFile()) {
    throw createError({ status: 404, statusMessage: 'Fichier introuvable' })
  }
  setResponseHeaders(event, {
    'Content-Type': contentType,
    'Content-Length': String(info.size),
    'Cache-Control': 'public, max-age=31536000, immutable'
  })
  return sendStream(event, createReadStream(full))
})
