import { z } from 'zod'

// Demandes sur mesure : règles du formulaire public et de la fiche dans l'admin.

export const REQUEST_STATUSES = ['nouvelle', 'devis_envoye', 'acceptee', 'en_impression', 'terminee', 'refusee'] as const
export type RequestStatus = typeof REQUEST_STATUSES[number]

export const STATUS_LABELS: Record<RequestStatus, string> = {
  nouvelle: 'Nouvelle',
  devis_envoye: 'Devis envoyé',
  acceptee: 'Acceptée',
  en_impression: 'En impression',
  terminee: 'Terminée',
  refusee: 'Refusée'
}

export const STATUS_COLORS: Record<RequestStatus, 'info' | 'warning' | 'primary' | 'secondary' | 'success' | 'neutral'> = {
  nouvelle: 'info',
  devis_envoye: 'warning',
  acceptee: 'primary',
  en_impression: 'secondary',
  terminee: 'success',
  refusee: 'neutral'
}

export const REQUEST_MATERIALS = ['Je ne sais pas', 'PLA', 'PETG', 'ASA / ABS', 'TPU (souple)'] as const

// Fichiers joints : modèles 3D, photos et plans
export const REQUEST_FILE_EXTENSIONS = ['stl', 'step', 'stp', '3mf', 'obj', 'jpg', 'jpeg', 'png', 'webp', 'pdf'] as const
export const MAX_REQUEST_FILES = 5
export const MAX_REQUEST_FILE_MB = 50

export const customRequestSchema = z.object({
  name: z.string().trim().min(2, 'Indiquez votre nom').max(150),
  email: z.email('Adresse e-mail invalide').trim().toLowerCase(),
  phone: z.string().trim().max(30).regex(/^[+\d\s()./-]*$/, 'Numéro de téléphone invalide').default(''),
  description: z.string().trim()
    .min(20, 'Décrivez votre projet en quelques phrases (20 caractères min.)')
    .max(5000, '5000 caractères maximum'),
  dimensions: z.string().trim().max(150).default(''),
  material: z.enum(REQUEST_MATERIALS, { error: 'Choisissez un matériau dans la liste' }).default('Je ne sais pas')
})

export type CustomRequestInput = z.input<typeof customRequestSchema>

export const requestUpdateSchema = z.object({
  status: z.enum(REQUEST_STATUSES),
  adminNotes: z.string().trim().max(10000).default('')
})
