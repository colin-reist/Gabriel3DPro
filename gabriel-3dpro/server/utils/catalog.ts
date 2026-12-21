import { and, asc, eq, inArray } from 'drizzle-orm'
import type { Finish, Material, ModelShape, Product } from '#shared/types/catalog'

const { products, finitions, coloris, productColoris, productImages, materials } = schema

const SHAPES: ModelShape[] = ['vase', 'pot', 'cylindre', 'cone']

// Forme 3D provisoire, toujours la même pour un produit donné
function shapeFor(slug: string): ModelShape {
  let hash = 0
  for (const char of slug) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return SHAPES[hash % SHAPES.length]!
}

function finishKeyFor(name: string | null): Finish {
  const n = (name ?? '').toLowerCase()
  if (n.includes('liss')) return 'lissee'
  if (n.includes('sabl')) return 'sablee'
  return 'standard'
}

/** Produits actifs de la boutique, dans l'ordre choisi par Gabriel */
export async function getProducts(filter: { slug?: string } = {}): Promise<Product[]> {
  const db = useDb()

  const rows = await db
    .select({ product: products, finitionName: finitions.name })
    .from(products)
    .leftJoin(finitions, eq(products.finitionId, finitions.id))
    .where(and(
      eq(products.isActive, 1),
      filter.slug ? eq(products.slug, filter.slug) : undefined
    ))
    .orderBy(asc(products.sortOrder), asc(products.id))

  // Les produits sans slug ou sans prix numérique ne sont pas encore prêts pour le nouveau site
  const ready = rows.filter(r => r.product.slug && r.product.priceCents !== null)
  if (!ready.length) return []

  const colorRows = await db
    .select({
      productId: productColoris.productId,
      name: coloris.name,
      hex: coloris.hex,
      inStock: productColoris.inStock,
      globalStock: coloris.inStock
    })
    .from(productColoris)
    .innerJoin(coloris, eq(productColoris.colorisId, coloris.id))
    .where(inArray(productColoris.productId, ready.map(r => r.product.id)))
    .orderBy(asc(coloris.sortOrder), asc(coloris.id))

  const imageRows = await db
    .select({ productId: productImages.productId, imagePath: productImages.imagePath })
    .from(productImages)
    .where(inArray(productImages.productId, ready.map(r => r.product.id)))
    .orderBy(asc(productImages.sortOrder), asc(productImages.id))

  return ready.map(({ product: p, finitionName }) => {
    const colors = colorRows
      .filter(c => c.productId === p.id)
      .map(c => ({ name: c.name, hex: c.hex ?? '#CCCCCC', available: c.inStock === 1 && c.globalStock !== 0 }))

    return {
      slug: p.slug!,
      name: p.name,
      material: p.material ?? '',
      finish: finitionName ? `finition ${finitionName.charAt(0).toLowerCase()}${finitionName.slice(1)}` : '',
      finishKey: finishKeyFor(finitionName),
      price: p.priceCents! / 100,
      oldPrice: p.oldPriceCents ? p.oldPriceCents / 100 : undefined,
      priceNote: p.priceNote ?? undefined,
      isNew: p.badgeType === 'new',
      inStock: p.inStock === 1 && (colors.length === 0 || colors.some(c => c.available)),
      description: p.description ?? '',
      colors,
      images: imageRows
        .filter(i => i.productId === p.id && i.imagePath.startsWith('products/'))
        .map(i => ({ src: imageUrl(i.imagePath), thumb: imageUrl(thumbPath(i.imagePath)) })),
      shape: shapeFor(p.slug!),
      model: modelUrl(p.modelPath)
    }
  })
}

export async function getMaterials(): Promise<Material[]> {
  const rows = await useDb()
    .select()
    .from(materials)
    .where(eq(materials.isActive, 1))
    .orderBy(asc(materials.sortOrder))

  return rows.map(m => ({
    name: m.cardLabel ?? m.name,
    sub: (m.subtitle ?? '').replaceAll(' · ', ', '),
    desc: m.description ?? ''
  }))
}
