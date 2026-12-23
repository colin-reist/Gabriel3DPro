import { z } from 'zod'

// Règles du formulaire produit, utilisées à la fois par l'admin (messages d'erreur)
// et par le serveur (rien n'est enregistré si elles ne sont pas respectées).

export const productColorSchema = z.object({
  colorisId: z.number().int().positive(),
  inStock: z.boolean()
})

export const productSchema = z.object({
  name: z.string().trim().min(2, 'Le nom doit faire au moins 2 caractères').max(150),
  slug: z.string().trim()
    .min(2, 'L\'adresse doit faire au moins 2 caractères')
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Uniquement des minuscules, des chiffres et des tirets (ex. vase-decoratif)'),
  description: z.string().trim().max(5000).default(''),
  material: z.string().trim().max(150).nullable(),
  finitionId: z.number().int().positive().nullable(),
  price: z.number({ error: 'Indiquez un prix, par exemple 9.50' }).min(0, 'Le prix ne peut pas être négatif').max(100000),
  oldPrice: z.number({ error: 'Prix illisible, par exemple 9.50' }).min(0).max(100000).nullable(),
  priceNote: z.string().trim().max(100).nullable(),
  isNew: z.boolean(),
  isActive: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
  shippingFormatId: z.number().int().positive().nullable(),
  weightG: z.number().int().min(0).max(100000).nullable(),
  colors: z.array(productColorSchema)
}).refine(p => p.oldPrice === null || p.oldPrice > p.price, {
  message: 'L\'ancien prix doit être plus élevé que le prix actuel',
  path: ['oldPrice']
})

export type ProductInput = z.infer<typeof productSchema>

export const loginSchema = z.object({
  email: z.email('Adresse e-mail invalide').trim().toLowerCase(),
  password: z.string().min(1, 'Indiquez votre mot de passe')
})

/** Transforme un nom en adresse de page : « Vase décoratif » → « vase-decoratif » */
export function slugify(text: string) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 160)
}
