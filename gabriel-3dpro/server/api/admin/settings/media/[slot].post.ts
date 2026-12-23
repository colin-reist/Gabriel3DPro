// Remplace une photo de finition ou le modèle 3D des pages (multipart, champ « file »)
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const slot = siteMediaSlot(getRouterParam(event, 'slot'))
  const part = (await readMultipartFormData(event) ?? []).find(p => p.name === 'file' && p.filename)
  if (!part) throw createError({ status: 400, statusMessage: 'Aucun fichier reçu' })
  return storeSiteMedia(slot, part)
})
