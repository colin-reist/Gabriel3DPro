export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  const [product] = await getProducts({ slug })
  if (!product) {
    throw createError({ statusCode: 404, statusMessage: 'Produit introuvable' })
  }
  return product
})
