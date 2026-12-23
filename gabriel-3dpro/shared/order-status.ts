import { z } from 'zod'

// Suivi des commandes de la boutique dans l'admin.

export const ORDER_STATUSES = ['en_attente', 'payee', 'en_impression', 'prete', 'terminee', 'annulee'] as const
export type OrderStatus = typeof ORDER_STATUSES[number]

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  en_attente: 'En attente de paiement',
  payee: 'Payée',
  en_impression: 'En impression',
  prete: 'Prête ou expédiée',
  terminee: 'Terminée',
  annulee: 'Annulée'
}

export const ORDER_STATUS_COLORS: Record<OrderStatus, 'info' | 'warning' | 'primary' | 'secondary' | 'success' | 'neutral'> = {
  en_attente: 'warning',
  payee: 'info',
  en_impression: 'secondary',
  prete: 'primary',
  terminee: 'success',
  annulee: 'neutral'
}

export const orderUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  adminNotes: z.string().trim().max(10000).default('')
})
