import { count, eq } from 'drizzle-orm'

// Envoi d'une ou plusieurs photos (formulaire multipart, champ « files »)
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const productId = Number(getRouterParam(event, 'id'))
  await getAdminProduct(productId) // 404 si le produit n'existe pas

  const parts = (await readMultipartFormData(event) ?? []).filter(p => p.name === 'files' && p.filename)
  if (!parts.length) throw createError({ status: 400, statusMessage: 'Aucune photo reçue' })

  const db = useDb()
  const { productImages } = schema
  const [row] = await db.select({ total: count() }).from(productImages).where(eq(productImages.productId, productId))
  const total = row?.total ?? 0
  if (total + parts.length > MAX_IMAGES_PER_PRODUCT) {
    throw createError({ status: 400, statusMessage: `${MAX_IMAGES_PER_PRODUCT} photos maximum par produit` })
  }

  let order = total
  for (const part of parts) {
    const imagePath = await storeProductImage(productId, part)
    await db.insert(productImages).values({ productId, imagePath, sortOrder: order++ })
  }
  return listProductImages(productId)
})
