import { and, asc, eq, inArray } from 'drizzle-orm'
import { isFinishAllowed } from '#shared/finishes'
import type { CartLine } from '#shared/schemas/order'
import { DELIVERY_LABELS, zoneFor } from '#shared/shipping'
import type { DeliveryMode, ShippingService, ShippingZone } from '#shared/shipping'

// Calcul du panier côté serveur : les prix, la disponibilité et les frais de port
// viennent toujours de la base, jamais de ce que le navigateur envoie.

export interface QuoteLine {
  slug: string
  name: string
  material: string
  finish: string
  color: { name: string, hex: string } | null
  quantity: number
  unitPrice: number
  total: number
  thumb: string | null
  problem: string | null // produit retiré, coloris épuisé… : la ligne n'est pas comptée
}

export interface DeliveryOption {
  mode: DeliveryMode
  label: string
  price: number | null // null : pas proposé pour ce colis ou cette destination
}

export interface Quote {
  lines: QuoteLine[]
  subtotal: number
  zone: ShippingZone
  parcel: string | null // format de colis retenu
  options: DeliveryOption[]
  mode: DeliveryMode
  shipping: number | null
  total: number | null
  pickupAddress: string
  problems: string[] // tant qu'il y en a, la commande n'est pas possible
}

const cents = (value: number) => Math.round(value * 100)

export async function quoteCart(lines: CartLine[], delivery: { mode: DeliveryMode, country: string } = { mode: 'economy', country: 'CH' }): Promise<Quote> {
  const db = useDb()
  const { products, shippingFormats, shippingRates } = schema
  const problems: string[] = []

  // Mêmes données que la boutique (prix, coloris disponibles, photos)
  const slugs = [...new Set(lines.map(l => l.slug))]
  const catalog = slugs.length ? (await getProducts()).filter(p => slugs.includes(p.slug)) : []
  const parcelRows = slugs.length
    ? await db.select({ slug: products.slug, formatId: products.shippingFormatId, weightG: products.weightG })
        .from(products).where(and(inArray(products.slug, slugs), eq(products.isActive, 1)))
    : []

  const quoteLines: QuoteLine[] = lines.map((line) => {
    const product = catalog.find(p => p.slug === line.slug)
    if (!product) {
      return { ...line, name: line.slug, material: '', finish: '', color: null, unitPrice: 0, total: 0, thumb: null, problem: 'Ce produit n\'est plus en vente' }
    }
    const color = product.colors.find(c => c.name === line.color) ?? null
    let problem: string | null = null
    if (product.colors.length && !color) problem = 'Ce coloris n\'est plus proposé'
    else if (color && !color.available) problem = `Coloris ${color.name} épuisé pour le moment`
    else if (!product.inStock) problem = 'Épuisé pour le moment'
    // Fiche mal réglée (ex. PLA lissé) : on ne vend pas une pièce impossible à fabriquer
    else if (!isFinishAllowed(product.material, product.finish)) problem = 'Cette finition n\'est pas possible dans ce matériau, contactez Gabriel'

    return {
      slug: product.slug,
      name: product.name,
      material: product.material,
      finish: product.finish,
      color: color ? { name: color.name, hex: color.hex } : null,
      quantity: line.quantity,
      unitPrice: product.price,
      total: problem ? 0 : cents(product.price) * line.quantity / 100,
      thumb: product.images[0]?.thumb ?? null,
      problem
    }
  })

  for (const line of quoteLines) {
    if (line.problem) problems.push(`${line.name} : ${line.problem.charAt(0).toLowerCase()}${line.problem.slice(1)}`)
  }
  if (!quoteLines.length) problems.push('Le panier est vide')

  const subtotal = quoteLines.reduce((sum, l) => sum + cents(l.total), 0) / 100
  const zone = zoneFor(delivery.country)

  // Format du colis : au moins aussi grand que le plus grand article,
  // et assez solide pour le poids total. Un article sans format ne part pas par la poste :
  // le compter comme le plus petit ferait payer trop peu de port.
  const formats = await db.select().from(shippingFormats).orderBy(asc(shippingFormats.sizeRank))
  const counted = quoteLines.filter(l => !l.problem)
  let requiredRank = formats[0]?.sizeRank ?? 0
  let weightG = 0
  const unshippable: string[] = []
  for (const line of counted) {
    const row = parcelRows.find(r => r.slug === line.slug)
    const format = formats.find(f => f.id === row?.formatId)
    if (!format) unshippable.push(line.name)
    if (format && format.sizeRank > requiredRank) requiredRank = format.sizeRank
    weightG += (row?.weightG ?? 0) * line.quantity
  }
  const parcel = counted.length && !unshippable.length
    ? formats.find(f => f.sizeRank >= requiredRank && (f.maxWeightG === null || f.maxWeightG >= weightG))
    : undefined

  const rates = parcel
    ? await db.select().from(shippingRates).where(and(eq(shippingRates.shippingFormatId, parcel.id), eq(shippingRates.zone, zone)))
    : []
  const rateFor = (service: ShippingService) => {
    const rate = rates.find(r => r.service === service)
    return rate ? rate.priceCents / 100 : null
  }

  const options: DeliveryOption[] = [
    { mode: 'economy', label: DELIVERY_LABELS.economy, price: rateFor('economy') },
    { mode: 'priority', label: DELIVERY_LABELS.priority, price: rateFor('priority') },
    { mode: 'pickup', label: DELIVERY_LABELS.pickup, price: 0 }
  ]
  const shipping = options.find(o => o.mode === delivery.mode)?.price ?? null

  if (counted.length && delivery.mode !== 'pickup') {
    if (!formats.length) problems.push('L\'envoi postal n\'est pas disponible pour le moment : choisissez le retrait sur place ou contactez Gabriel')
    else if (unshippable.length) problems.push(`${[...new Set(unshippable)].join(', ')} : pas d'envoi postal pour le moment, choisissez le retrait sur place ou contactez Gabriel`)
    else if (!parcel) problems.push('Ce colis est trop lourd pour un envoi postal : choisissez le retrait sur place ou contactez Gabriel')
    else if (shipping === null) problems.push('Pas de tarif d\'envoi pour cette destination : choisissez un autre service ou contactez Gabriel')
  }

  const { address } = await getShopSettings()

  return {
    lines: quoteLines,
    subtotal,
    zone,
    parcel: parcel?.name ?? null,
    options,
    mode: delivery.mode,
    shipping,
    total: shipping === null ? null : (cents(subtotal) + cents(shipping)) / 100,
    pickupAddress: address,
    problems
  }
}
