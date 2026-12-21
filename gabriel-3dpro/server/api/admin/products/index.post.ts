import { productSchema } from '#shared/schemas/product'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const input = await readValidatedBody(event, productSchema.parse)
  const id = await saveAdminProduct(input)
  return { id }
})
