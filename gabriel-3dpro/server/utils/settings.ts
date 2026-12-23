import { asc, inArray, notInArray } from 'drizzle-orm'
import { SHOP_DEFAULTS } from '#shared/schemas/settings'
import type { ShippingSettings, ShopSettings } from '#shared/schemas/settings'
import type { ShippingService, ShippingZone } from '#shared/shipping'

// Réglages de la boutique : coordonnées et textes (table settings), formats de colis et tarifs.

const { settings, shippingFormats, shippingRates } = schema

const KEYS = {
  email: 'shop.email',
  phone: 'shop.phone',
  address: 'shop.address',
  about: 'shop.about',
  terms: 'shop.terms'
} as const satisfies Record<keyof ShopSettings, string>

export async function getShopSettings(): Promise<ShopSettings> {
  const rows = await useDb().select().from(settings).where(inArray(settings.key, Object.values(KEYS)))
  const read = (key: keyof ShopSettings) => rows.find(r => r.key === KEYS[key])?.value
  return {
    email: read('email') || SHOP_DEFAULTS.email,
    phone: read('phone') ?? SHOP_DEFAULTS.phone, // vide volontairement : numéro masqué
    address: read('address') ?? '',
    about: read('about') ?? '',
    terms: read('terms') ?? ''
  }
}

export async function saveShopSettings(input: ShopSettings) {
  await useDb().transaction(async (tx) => {
    for (const [field, key] of Object.entries(KEYS)) {
      const value = input[field as keyof ShopSettings]
      await tx.insert(settings).values({ key, value }).onDuplicateKeyUpdate({ set: { value } })
    }
  })
  return getShopSettings()
}

export async function getShippingSettings(): Promise<ShippingSettings> {
  const db = useDb()
  const [formats, rates] = await Promise.all([
    db.select().from(shippingFormats).orderBy(asc(shippingFormats.sizeRank), asc(shippingFormats.id)),
    db.select().from(shippingRates)
  ])
  return {
    formats: formats.map((f) => {
      const price = (zone: ShippingZone, service: ShippingService) => {
        const row = rates.find(r => r.shippingFormatId === f.id && r.zone === zone && r.service === service)
        return row ? row.priceCents / 100 : null
      }
      const zoneRates = (zone: ShippingZone) => ({ economy: price(zone, 'economy'), priority: price(zone, 'priority') })
      return {
        id: f.id,
        name: f.name,
        maxWeightG: f.maxWeightG,
        rates: { CH: zoneRates('CH'), EU: zoneRates('EU'), WORLD: zoneRates('WORLD') }
      }
    })
  }
}

/** Remplace la liste des formats ; les produits d'un format supprimé repassent à « Non défini » */
export async function saveShippingSettings({ formats }: ShippingSettings) {
  await useDb().transaction(async (tx) => {
    const kept = formats.flatMap(f => f.id === null ? [] : [f.id])
    await tx.delete(shippingFormats).where(kept.length ? notInArray(shippingFormats.id, kept) : undefined)

    for (const [rank, format] of formats.entries()) {
      const values = { name: format.name, maxWeightG: format.maxWeightG, sizeRank: rank + 1 }
      // Avec l'identifiant existant : mise à jour ; sans : création
      const [result] = await tx.insert(shippingFormats)
        .values(format.id === null ? values : { id: format.id, ...values })
        .onDuplicateKeyUpdate({ set: values })
      const formatId = format.id ?? result.insertId

      await tx.delete(shippingRates).where(inArray(shippingRates.shippingFormatId, [formatId]))
      const rates = (['CH', 'EU', 'WORLD'] as const).flatMap(zone =>
        (['economy', 'priority'] as const).flatMap((service) => {
          const price = format.rates[zone][service]
          return price === null ? [] : [{ shippingFormatId: formatId, zone, service, priceCents: Math.round(price * 100) }]
        }))
      if (rates.length) await tx.insert(shippingRates).values(rates)
    }
  })
  return getShippingSettings()
}
