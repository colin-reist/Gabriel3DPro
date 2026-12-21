import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'

// Téléchargement d'un fichier joint, réservé à l'admin.
// Toujours en pièce jointe et en type neutre : le navigateur n'exécute ni n'affiche jamais le fichier.
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const file = await getRequestFile(Number(getRouterParam(event, 'id')), Number(getRouterParam(event, 'fileId')))
  const info = await stat(file.fullPath).catch(() => null)
  if (!info?.isFile()) throw createError({ status: 404, statusMessage: 'Fichier introuvable sur le disque' })

  setResponseHeaders(event, {
    'Content-Type': 'application/octet-stream',
    'Content-Length': String(info.size),
    'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(file.originalName)}`,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'private, no-store'
  })
  return sendStream(event, createReadStream(file.fullPath))
})
