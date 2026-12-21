import { checkoutRequestSchema } from '#shared/schemas/order'

// Vérifie la commande complète (coordonnées + panier recalculé).
// Étape suivante : enregistrer la commande et rediriger vers le paiement en ligne.
export default defineEventHandler(async (event) => {
  const result = checkoutRequestSchema.safeParse(await readBody(event))
  if (!result.success) {
    throw createError({ status: 422, statusMessage: result.error.issues[0]?.message ?? 'Commande invalide' })
  }
  const { lines, customer } = result.data

  const quote = await quoteCart(lines, { mode: customer.mode, country: customer.country })
  if (quote.problems.length) {
    throw createError({ status: 409, statusMessage: quote.problems[0], data: { problems: quote.problems } })
  }

  return { quote, paymentAvailable: false }
})
