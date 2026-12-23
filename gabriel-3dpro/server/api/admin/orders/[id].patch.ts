import { orderUpdateSchema } from '#shared/order-status'

// Statut et note interne d'une commande
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const data = await readValidatedBody(event, orderUpdateSchema.parse)
  return updateOrder(Number(getRouterParam(event, 'id')), data)
})
