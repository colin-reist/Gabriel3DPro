import { and, eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const productId = Number(getRouterParam(event, 'id'))
  const imageId = Number(getRouterParam(event, 'imageId'))
  const { productImages } = schema
  const db = useDb()

  const [image] = await db.select().from(productImages)
    .where(and(eq(productImages.id, imageId), eq(productImages.productId, productId))).limit(1)
  if (!image) throw createError({ status: 404, statusMessage: 'Photo introuvable' })

  await db.delete(productImages).where(eq(productImages.id, imageId))
  await deleteProductImageFiles(image.imagePath)
  return listProductImages(productId)
})
