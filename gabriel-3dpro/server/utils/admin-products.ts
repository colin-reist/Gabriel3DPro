import { asc, eq } from 'drizzle-orm'
import { FINISH_RULE, isFinishAllowed } from '#shared/finishes'
import { slugify } from '#shared/schemas/product'
import type { ProductInput } from '#shared/schemas/product'

// Prix au format de l'ancien site (« CHF 8.– »)
const legacyPrice = (chf: number) => Number.isInteger(chf) ? `CHF ${chf}.–` : `CHF ${chf.toFixed(2)}`

const { products, productColoris } = schema

/** Fiche produit telle que l'admin l'édite (prix en CHF, pas en centimes) */
export async function getAdminProduct(id: number): Promise<ProductInput & { id: number }> {
  const db = useDb()
  const [p] = await db.select().from(products).where(eq(products.id, id)).limit(1)
  if (!p) throw createError({ status: 404, statusMessage: 'Produit introuvable' })

  const colors = await db
    .select({ colorisId: productColoris.colorisId, inStock: productColoris.inStock })
    .from(productColoris)
    .where(eq(productColoris.productId, id))

  return {
    id: p.id,
    name: p.name,
    slug: p.slug ?? slugify(p.name),
    description: p.description ?? '',
    material: p.material,
    finitionId: p.finitionId,
    price: (p.priceCents ?? 0) / 100,
    oldPrice: p.oldPriceCents === null ? null : p.oldPriceCents / 100,
    priceNote: p.priceNote,
    isNew: p.badgeType === 'new',
    isActive: p.isActive === 1,
    sortOrder: p.sortOrder ?? 0,
    shippingFormatId: p.shippingFormatId,
    weightG: p.weightG,
    colors: colors.map(c => ({ colorisId: c.colorisId, inStock: c.inStock === 1 }))
  }
}

/** Refuse une pièce lissée ou sablée dans un matériau qui ne le permet pas */
export async function assertFinishAllowed(material: string | null, finitionId: number | null) {
  if (finitionId === null) return
  const [finition] = await useDb().select({ name: schema.finitions.name }).from(schema.finitions)
    .where(eq(schema.finitions.id, finitionId)).limit(1)
  if (!isFinishAllowed(material, finition?.name)) throw createError({ status: 422, statusMessage: FINISH_RULE })
}

/** Crée ou met à jour un produit et ses coloris, en une seule transaction */
export async function saveAdminProduct(input: ProductInput, id?: number) {
  const db = useDb()

  // Le slug doit être unique : message clair plutôt qu'une erreur SQL
  const [sameSlug] = await db.select({ id: products.id }).from(products).where(eq(products.slug, input.slug)).limit(1)
  if (sameSlug && sameSlug.id !== id) {
    throw createError({ status: 409, statusMessage: 'Cette adresse de page est déjà utilisée par un autre produit' })
  }

  await assertFinishAllowed(input.material, input.finitionId)

  const priceCents = Math.round(input.price * 100)
  const discount = input.oldPrice ? Math.round((1 - input.price / input.oldPrice) * 100) : 0

  const values = {
    name: input.name,
    slug: input.slug,
    description: input.description,
    material: input.material,
    finitionId: input.finitionId,
    priceCents,
    oldPriceCents: input.oldPrice === null ? null : Math.round(input.oldPrice * 100),
    // Colonnes de l'ancien site, tenues à jour tant qu'il tourne sur la même base
    price: legacyPrice(input.price),
    priceNote: input.priceNote || null,
    badge: input.oldPrice ? `–${discount} %` : input.isNew ? 'Nouveau' : null,
    badgeType: input.oldPrice ? 'promo' : input.isNew ? 'new' : '',
    isActive: input.isActive ? 1 : 0,
    sortOrder: input.sortOrder,
    shippingFormatId: input.shippingFormatId,
    weightG: input.weightG,
    // Un produit est « en stock » s'il a au moins un coloris disponible (ou aucun coloris)
    inStock: input.colors.length === 0 || input.colors.some(c => c.inStock) ? 1 : 0
  }

  return await db.transaction(async (tx) => {
    let productId = id
    if (productId) {
      await tx.update(products).set(values).where(eq(products.id, productId))
    } else {
      const [result] = await tx.insert(products).values(values)
      productId = result.insertId
    }

    await tx.delete(productColoris).where(eq(productColoris.productId, productId))
    if (input.colors.length) {
      await tx.insert(productColoris).values(input.colors.map(c => ({
        productId: productId!,
        colorisId: c.colorisId,
        inStock: c.inStock ? 1 : 0
      })))
    }
    return productId
  })
}

/** Listes pour les menus déroulants du formulaire */
export async function getAdminOptions() {
  const db = useDb()
  const [materials, finitions, coloris, shippingFormats] = await Promise.all([
    db.select({ id: schema.materials.id, name: schema.materials.name }).from(schema.materials).orderBy(asc(schema.materials.sortOrder)),
    db.select({ id: schema.finitions.id, name: schema.finitions.name }).from(schema.finitions).orderBy(asc(schema.finitions.sortOrder)),
    db.select({ id: schema.coloris.id, name: schema.coloris.name, hex: schema.coloris.hex }).from(schema.coloris).orderBy(asc(schema.coloris.sortOrder)),
    db.select({ id: schema.shippingFormats.id, name: schema.shippingFormats.name }).from(schema.shippingFormats).orderBy(asc(schema.shippingFormats.sizeRank))
  ])
  return { materials, finitions, coloris, shippingFormats }
}

/** Photos d'un produit, dans l'ordre d'affichage (la première est la principale) */
export async function listProductImages(productId: number) {
  const { productImages } = schema
  const rows = await useDb().select().from(productImages)
    .where(eq(productImages.productId, productId))
    .orderBy(asc(productImages.sortOrder), asc(productImages.id))
  return rows.map(r => ({
    id: r.id,
    src: imageUrl(r.imagePath),
    thumb: r.imagePath.startsWith('products/') ? imageUrl(thumbPath(r.imagePath)) : imageUrl(r.imagePath)
  }))
}
