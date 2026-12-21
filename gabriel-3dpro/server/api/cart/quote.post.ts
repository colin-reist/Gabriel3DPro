import { quoteRequestSchema } from '#shared/schemas/order'

// Contenu du panier recalculé : prix, disponibilité, frais de port selon le service et le pays
export default defineEventHandler(async (event) => {
  const { lines, delivery } = await readValidatedBody(event, quoteRequestSchema.parse)
  return quoteCart(lines, delivery)
})
