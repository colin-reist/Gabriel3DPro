import { z } from 'zod'

// Réglages de la boutique, modifiables par Gabriel dans l'admin (/admin/reglages).

/** Coordonnées affichées et utilisées tant que rien n'est réglé dans l'admin */
export const SHOP_DEFAULTS = {
  email: 'gabrielferrara.3dpro@gmail.com',
  phone: '079 356 21 27'
}

export const shopSettingsSchema = z.object({
  email: z.email('Adresse e-mail invalide').trim().toLowerCase(),
  phone: z.string().trim().max(30).regex(/^[+\d\s()./-]*$/, 'Numéro de téléphone invalide'),
  address: z.string().trim().max(200),
  about: z.string().trim().max(5000),
  terms: z.string().trim().max(50000)
})

export type ShopSettings = z.infer<typeof shopSettingsSchema>

/** Lien tel: à partir d'un numéro écrit à la suisse : « 079 356 21 27 » → « tel:+41793562127 » */
export function phoneLink(phone: string) {
  return `tel:${phone.replace('(0)', '').replace(/[^+\d]/g, '').replace(/^00/, '+').replace(/^0/, '+41')}`
}

// Prix en CHF ; vide = envoi pas proposé
const rate = z.number({ error: 'Prix illisible, par exemple 9.50' }).min(0, 'Le prix ne peut pas être négatif').max(10000).nullish().transform(v => v ?? null)
const zoneRates = z.object({ economy: rate, priority: rate })

export const shippingFormatSchema = z.object({
  id: z.number().int().positive().nullable(), // null : nouveau format
  name: z.string().trim().min(1, 'Indiquez un nom').max(100),
  maxWeightG: z.number().int().min(1, 'Le poids doit être positif').max(1000000).nullish().transform(v => v ?? null),
  rates: z.object({ CH: zoneRates, EU: zoneRates, WORLD: zoneRates })
})

/** Du plus petit au plus grand format : l'ordre sert à choisir le colis */
export const shippingSettingsSchema = z.object({
  formats: z.array(shippingFormatSchema).max(20)
})

export type ShippingSettings = z.output<typeof shippingSettingsSchema>
export type ShippingSettingsInput = z.input<typeof shippingSettingsSchema>
