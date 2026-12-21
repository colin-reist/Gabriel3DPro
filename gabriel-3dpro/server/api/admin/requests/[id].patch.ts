import { requestUpdateSchema } from '#shared/schemas/custom-request'

// Statut et note interne d'une demande
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const data = await readValidatedBody(event, requestUpdateSchema.parse)
  return updateCustomRequest(Number(getRouterParam(event, 'id')), data)
})
