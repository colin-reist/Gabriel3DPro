import { and, eq } from 'drizzle-orm'
import { z } from 'zod'

// Nouvel ordre des photos : la première est la photo principale
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const productId = Number(getRouterParam(event, 'id'))
  const { ids } = await readValidatedBody(event, z.object({ ids: z.array(z.number().int().positive()).max(50) }).parse)
  const { productImages } = schema

  await useDb().transaction(async (tx) => {
    for (const [index, id] of ids.entries()) {
      await tx.update(productImages).set({ sortOrder: index })
        .where(and(eq(productImages.id, id), eq(productImages.productId, productId)))
    }
  })
  return listProductImages(productId)
})
