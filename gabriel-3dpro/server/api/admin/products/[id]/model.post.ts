// Envoi du fichier 3D (formulaire multipart, champ « file ») ; remplace l'ancien s'il y en a un
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const productId = Number(getRouterParam(event, 'id'))

  const part = (await readMultipartFormData(event) ?? []).find(p => p.name === 'file' && p.filename)
  if (!part) throw createError({ status: 400, statusMessage: 'Aucun fichier reçu' })

  return storeProductModel(productId, part)
})
