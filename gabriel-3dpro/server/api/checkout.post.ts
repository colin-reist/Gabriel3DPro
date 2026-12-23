import { checkoutRequestSchema } from '#shared/schemas/order'

// Passe la commande : tout est recalculé ici, puis enregistré.
// Le paiement en ligne viendra plus tard ; pour l'instant, Gabriel envoie les informations de paiement.
export default defineEventHandler(async (event) => {
  const result = checkoutRequestSchema.safeParse(await readBody(event))
  if (!result.success) {
    throw createError({ status: 422, statusMessage: result.error.issues[0]?.message ?? 'Commande invalide' })
  }
  const { lines, customer, expectedTotal } = result.data

  const quote = await quoteCart(lines, { mode: customer.mode, country: customer.country })
  if (quote.problems.length) {
    throw createError({ status: 409, statusMessage: quote.problems[0], data: { problems: quote.problems } })
  }
  // Un prix a changé pendant que le client remplissait le formulaire
  if (quote.total !== expectedTotal) {
    throw createError({ status: 409, statusMessage: 'Le montant a changé. Vérifiez le récapitulatif avant de confirmer.' })
  }
  checkOrderRateLimit(event)

  const id = await createOrder(customer, quote)
  // La commande est enregistrée : un souci d'e-mail ne doit pas faire croire au client qu'elle a échoué
  await notifyNewOrder(event, id, quote.pickupAddress).catch(error => console.error(`[commande ${id}] e-mails :`, error))
  return { id }
})
