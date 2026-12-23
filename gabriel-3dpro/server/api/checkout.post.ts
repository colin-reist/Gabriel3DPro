import { checkoutRequestSchema } from '#shared/schemas/order'

// Passe la commande : tout est recalculé ici, puis enregistré.
// Le paiement en ligne viendra plus tard ; pour l'instant, Gabriel envoie les informations de paiement.
export default defineEventHandler(async (event) => {
  const result = checkoutRequestSchema.safeParse(await readBody(event))
  if (!result.success) {
    throw createError({ status: 422, statusMessage: result.error.issues[0]?.message ?? 'Commande invalide' })
  }
  const { lines, customer, expectedTotal, requestId } = result.data

  const id = await createOrderOnce(requestId, async () => {
    const quote = await quoteCart(lines, { mode: customer.mode, country: customer.country })
    if (quote.problems.length) {
      throw createError({ status: 409, statusMessage: quote.problems[0], data: { problems: quote.problems } })
    }
    // Un prix a changé pendant que le client remplissait le formulaire
    if (quote.total !== expectedTotal) {
      throw createError({ status: 409, statusMessage: 'Le montant a changé. Vérifiez le récapitulatif avant de confirmer.' })
    }
    // Sur le site définitif, on n'accepte pas de commande sans conditions de vente publiées
    if (useRuntimeConfig(event).siteIndexable && !(await getShopSettings()).terms) {
      throw createError({ status: 409, statusMessage: 'La boutique n\'est pas encore ouverte. Contactez Gabriel pour commander.' })
    }
    orderLimiter.hit(event)

    const orderId = await createOrder(customer, quote)
    // Le client n'attend pas les e-mails : la commande est déjà enregistrée
    event.waitUntil(notifyNewOrder(event, orderId, quote.pickupAddress)
      .catch(error => console.error(`[commande ${orderId}] e-mails :`, error)))
    return orderId
  })
  return { id }
})
