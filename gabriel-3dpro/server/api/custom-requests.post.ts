import { customRequestSchema, MAX_REQUEST_FILE_MB, MAX_REQUEST_FILES } from '#shared/schemas/custom-request'

// Fichiers au maximum autorisé, plus une marge pour les champs texte
const MAX_BODY_BYTES = (MAX_REQUEST_FILES * MAX_REQUEST_FILE_MB + 1) * 1024 * 1024

// Formulaire public /sur-mesure (multipart : champs texte + « files » pour les fichiers joints)
export default defineEventHandler(async (event) => {
  // À vérifier avant de lire l'envoi, qui est chargé en entier en mémoire
  requestLimiter.check(event)
  const length = Number(getRequestHeader(event, 'content-length'))
  if (length > MAX_BODY_BYTES) throw createError({ status: 413, statusMessage: 'Les fichiers sont trop lourds' })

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
  requestLimiter.hit(event)

  const id = await createCustomRequest(result.data, files)
  // Le visiteur n'attend pas l'envoi des e-mails
  event.waitUntil(notifyNewRequest(event, id).catch(error => console.error(`[demande ${id}] e-mails :`, error)))
  return { ok: true }
})
