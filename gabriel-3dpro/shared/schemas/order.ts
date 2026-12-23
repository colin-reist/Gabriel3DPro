import { z } from 'zod'
import { COUNTRY_CODES } from '../shipping'

// Règles du panier et du formulaire de commande, utilisées par les pages (messages d'erreur)
// et par le serveur (qui recalcule toujours lui-même les prix et les frais de port).

export const MAX_QUANTITY = 20
export const MAX_CART_LINES = 30

export const cartLineSchema = z.object({
  slug: z.string().trim().min(1).max(160),
  color: z.string().trim().min(1).max(80).nullable(), // nom du coloris, null si le produit n'en a pas
  quantity: z.number().int().min(1).max(MAX_QUANTITY)
})

export const cartSchema = z.array(cartLineSchema).max(MAX_CART_LINES)

export type CartLine = z.infer<typeof cartLineSchema>

export const deliverySchema = z.object({
  mode: z.enum(['economy', 'priority', 'pickup']),
  country: z.enum(COUNTRY_CODES as [string, ...string[]]).default('CH')
})

export const quoteRequestSchema = z.object({
  lines: cartSchema,
  delivery: deliverySchema.optional()
})

const required = (message: string, max = 150) => z.string().trim().min(1, message).max(max)

export const checkoutSchema = z.object({
  mode: z.enum(['economy', 'priority', 'pickup']),
  firstName: required('Indiquez votre prénom', 80),
  lastName: required('Indiquez votre nom', 80),
  email: z.email('Adresse e-mail invalide').trim().toLowerCase(),
  phone: z.string().trim().max(30).regex(/^[+\d\s()./-]*$/, 'Numéro de téléphone invalide').default(''),
  street: z.string().trim().max(150).default(''),
  zip: z.string().trim().max(12).default(''),
  city: z.string().trim().max(100).default(''),
  country: z.enum(COUNTRY_CODES as [string, ...string[]], { error: 'Choisissez un pays' }),
  notes: z.string().trim().max(1000).default(''),
  acceptTerms: z.boolean().refine(v => v, 'Vous devez accepter les conditions générales de vente')
}).superRefine((data, ctx) => {
  // L'adresse n'est demandée que pour un envoi par la poste
  if (data.mode === 'pickup') return
  if (!data.street) ctx.addIssue({ code: 'custom', path: ['street'], message: 'Indiquez la rue et le numéro' })
  if (!data.zip) ctx.addIssue({ code: 'custom', path: ['zip'], message: 'Indiquez le code postal' })
  else if (data.country === 'CH' && !/^\d{4}$/.test(data.zip)) {
    ctx.addIssue({ code: 'custom', path: ['zip'], message: 'Un code postal suisse a 4 chiffres' })
  }
  if (!data.city) ctx.addIssue({ code: 'custom', path: ['city'], message: 'Indiquez la localité' })
})

export type CheckoutInput = z.input<typeof checkoutSchema>
export type CheckoutData = z.output<typeof checkoutSchema>

export const checkoutRequestSchema = z.object({
  lines: cartSchema.min(1, 'Le panier est vide'),
  customer: checkoutSchema,
  requestId: z.uuid(), // créé par la page, évite une commande en double
  expectedTotal: z.number().min(0) // total vu par le client, comparé à celui du serveur
})
