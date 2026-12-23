import { asc, eq } from 'drizzle-orm'

// Tous les produits, y compris ceux masqués, pour la liste de l'admin
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { products, finitions } = schema

  const rows = await useDb()
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
      material: products.material,
      finition: finitions.name,
      priceCents: products.priceCents,
      shippingFormatId: products.shippingFormatId,
      isActive: products.isActive,
      inStock: products.inStock,
      sortOrder: products.sortOrder,
      updatedAt: products.updatedAt
    })
    .from(products)
    .leftJoin(finitions, eq(products.finitionId, finitions.id))
    .orderBy(asc(products.sortOrder), asc(products.id))

  return rows.map(r => ({
    ...r,
    price: r.priceCents === null ? null : r.priceCents / 100,
    isActive: r.isActive === 1,
    inStock: r.inStock === 1
  }))
})
