import { eq } from 'drizzle-orm'
import { z } from 'zod'

// Mettre en ligne ou masquer un produit en un clic depuis la liste
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  const { isActive } = await readValidatedBody(event, z.object({ isActive: z.boolean() }).parse)
  if (isActive) {
    const product = await getAdminProduct(id)
    await assertFinishAllowed(product.material, product.finitionId)
  }
  await useDb().update(schema.products).set({ isActive: isActive ? 1 : 0 }).where(eq(schema.products.id, id))
  return { id, isActive }
})
