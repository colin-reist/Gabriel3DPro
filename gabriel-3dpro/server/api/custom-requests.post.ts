import { customRequestSchema } from '#shared/schemas/custom-request'

// Formulaire public /sur-mesure (multipart : champs texte + « files » pour les fichiers joints)
export default defineEventHandler(async (event) => {
  const parts = await readMultipartFormData(event) ?? []
  const field = (name: string) => parts.find(p => p.name === name && !p.filename)?.data.toString('utf8')

  // Champ invisible pour les humains : s'il est rempli, c'est un robot. On fait comme si tout allait bien.
  if (field('website')) return { ok: true }

  const result = customRequestSchema.safeParse({
    name: field('name'),
    email: field('email'),
    phone: field('phone'),
    description: field('description'),
    dimensions: field('dimensions'),
    material: field('material')
  })
  if (!result.success) {
    throw createError({ status: 422, statusMessage: result.error.issues[0]?.message ?? 'Demande invalide' })
  }

  const files = parts.filter(p => p.name === 'files' && p.filename && p.data.length)
  validateRequestFiles(files)
  checkRequestRateLimit(event)

  const id = await createCustomRequest(result.data, files)
  await notifyNewRequest(event, id)
  return { ok: true }
})
