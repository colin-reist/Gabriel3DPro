import { productSchema } from '#shared/schemas/product'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id)) throw createError({ status: 400, statusMessage: 'Identifiant invalide' })
  await getAdminProduct(id) // 404 si le produit n'existe pas
  const input = await readValidatedBody(event, productSchema.parse)
  await saveAdminProduct(input, id)
  return { id }
})
