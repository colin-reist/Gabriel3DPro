import { count, desc, eq, sum } from 'drizzle-orm'
import type { H3Event } from 'h3'
import type { OrderStatus } from '#shared/order-status'
import type { CheckoutData } from '#shared/schemas/order'
import { DELIVERY_LABELS } from '#shared/shipping'

// Commandes de la boutique : enregistrement, e-mails et suivi dans l'admin.
// Le paiement en ligne n'est pas encore branché : une commande arrive « en attente de paiement »
// et Gabriel envoie lui-même les informations de paiement au client.

const { shopOrders, shopOrderItems } = schema

const toCents = (chf: number) => Math.round(chf * 100)

export const orderLimiter = createRateLimiter({
  perIp: 10,
  overall: 60,
  message: 'Trop de commandes envoyées. Réessayez dans une heure ou écrivez directement à Gabriel.'
})

// Commandes récentes par identifiant de formulaire : un double clic ou un nouvel essai
// après une coupure renvoie la même commande au lieu d'en créer une deuxième.
// Gardé en mémoire : le site tourne dans un seul processus.
const recentOrders = new Map<string, { order: Promise<number>, time: number }>()

export async function createOrderOnce(requestId: string, create: () => Promise<number>) {
  const oldest = Date.now() - 60 * 60 * 1000
  for (const [key, value] of recentOrders) if (value.time < oldest) recentOrders.delete(key)

  const known = recentOrders.get(requestId)
  if (known) return known.order

  const order = create()
  recentOrders.set(requestId, { order, time: Date.now() })
  // Refusée ou en erreur : le client doit pouvoir corriger et réessayer
  order.catch(() => recentOrders.delete(requestId))
  return order
}

/** Enregistre la commande et ses articles, à partir du devis calculé par le serveur */
export async function createOrder(customer: CheckoutData, quote: Quote) {
  const { shipping, total } = quote
  if (quote.problems.length || shipping === null || total === null) {
    throw createError({ status: 409, statusMessage: 'Commande impossible' })
  }
  const byPost = customer.mode !== 'pickup'

  return await useDb().transaction(async (tx) => {
    const [result] = await tx.insert(shopOrders).values({
      firstName: customer.firstName,
      lastName: customer.lastName,
      email: customer.email,
      phone: customer.phone || null,
      street: byPost ? customer.street : null,
      zip: byPost ? customer.zip : null,
      city: byPost ? customer.city : null,
      country: customer.country,
      deliveryMode: customer.mode,
      parcel: byPost ? quote.parcel : null,
      subtotalCents: toCents(quote.subtotal),
      shippingCents: toCents(shipping),
      totalCents: toCents(total),
      notes: customer.notes || null
    })
    await tx.insert(shopOrderItems).values(quote.lines.map(line => ({
      orderId: result.insertId,
      productSlug: line.slug,
      productName: line.name,
      material: line.material || null,
      finish: line.finish || null,
      color: line.color?.name ?? null,
      quantity: line.quantity,
      unitPriceCents: toCents(line.unitPrice)
    })))
    return result.insertId
  })
}

/** Prévient Gabriel et confirme la commande au client (sans bloquer si l'envoi échoue) */
export async function notifyNewOrder(event: H3Event, orderId: number, pickupAddress: string) {
  const order = await getOrder(orderId)
  const name = `${order.firstName} ${order.lastName}`
  const total = formatPrice(order.total)

  // Le matériau et la finition servent à Gabriel pour l'impression, le client ne voit que le coloris
  const items = (forShop: boolean) => order.items.map(i => ({
    label: `${i.quantity} × ${i.name}`,
    detail: (forShop ? [i.material, i.finish, i.color] : [i.color]).filter(Boolean).join(', ') || undefined,
    value: formatPrice(i.total)
  }))
  const totals = [
    { label: 'Sous-total', value: formatPrice(order.subtotal) },
    { label: DELIVERY_LABELS[order.deliveryMode], value: order.shipping ? formatPrice(order.shipping) : 'gratuit' },
    { label: 'Total', value: total, strong: true }
  ]
  const delivery = order.deliveryMode === 'pickup'
    ? { title: 'Retrait sur place', text: pickupAddress || 'Adresse communiquée par e-mail' }
    : { title: 'Livraison', text: `${name}\n${order.street}\n${order.country}-${order.zip} ${order.city}` }
  const notes = (title: string) => order.notes ? [{ title, text: order.notes }] : []

  const gabriel = await shopEmail()
  await Promise.all([
    sendMail({
      to: gabriel,
      replyTo: order.email,
      subject: `Nouvelle commande n° ${orderId} – ${name} – ${total}`,
      ...renderMail({
        preview: `${name}, ${total}`,
        title: `Nouvelle commande n° ${orderId}`,
        intro: [`${name} attend les informations de paiement (TWINT ou facture).`],
        items: items(true),
        totals,
        sections: [
          delivery,
          ...notes('Remarque du client'),
          { title: 'Client', rows: contactRows(name, order.email, order.phone) }
        ],
        action: adminAction(event, `/admin/commandes/${orderId}`, 'Ouvrir la commande', 'Commandes'),
        note: 'Si vous répondez à cet e-mail, votre message part directement au client.'
      })
    }),
    sendMail({
      to: order.email,
      replyTo: gabriel,
      subject: `Votre commande n° ${orderId} est bien arrivée`,
      ...renderMail({
        preview: `Total : ${total}. Gabriel vous envoie les informations de paiement par e-mail.`,
        title: `Merci pour votre commande n° ${orderId}`,
        intro: [
          `Bonjour ${name},`,
          'Vous n\'avez rien à payer pour l\'instant : Gabriel vous envoie les informations de paiement (TWINT ou facture) par e-mail.'
        ],
        items: items(false),
        totals,
        sections: [delivery, ...notes('Votre remarque')],
        note: 'Une question ? Répondez simplement à cet e-mail, Gabriel vous lira.'
      })
    })
  ])
}

export async function listOrders() {
  const db = useDb()
  const items = db.select({ orderId: shopOrderItems.orderId, pieces: sum(shopOrderItems.quantity).as('pieces') })
    .from(shopOrderItems).groupBy(shopOrderItems.orderId).as('items')
  const rows = await db
    .select({
      id: shopOrders.id,
      firstName: shopOrders.firstName,
      lastName: shopOrders.lastName,
      email: shopOrders.email,
      deliveryMode: shopOrders.deliveryMode,
      totalCents: shopOrders.totalCents,
      status: shopOrders.status,
      createdAt: shopOrders.createdAt,
      pieces: items.pieces
    })
    .from(shopOrders)
    .leftJoin(items, eq(items.orderId, shopOrders.id))
    .orderBy(desc(shopOrders.id))
  return rows.map(({ totalCents, pieces, ...r }) => ({ ...r, total: totalCents / 100, pieces: Number(pieces ?? 0) }))
}

/** Nombre de commandes en attente de paiement, pour le menu de l'admin */
export async function countPendingOrders() {
  const [row] = await useDb().select({ total: count() }).from(shopOrders).where(eq(shopOrders.status, 'en_attente'))
  return row?.total ?? 0
}

export async function getOrder(id: number) {
  if (!Number.isInteger(id)) throw createError({ status: 400, statusMessage: 'Identifiant invalide' })
  const db = useDb()
  const [row] = await db.select().from(shopOrders).where(eq(shopOrders.id, id)).limit(1)
  if (!row) throw createError({ status: 404, statusMessage: 'Commande introuvable' })
  const items = await db.select().from(shopOrderItems).where(eq(shopOrderItems.orderId, id)).orderBy(shopOrderItems.id)

  const { subtotalCents, shippingCents, totalCents, ...order } = row
  return {
    ...order,
    subtotal: subtotalCents / 100,
    shipping: shippingCents / 100,
    total: totalCents / 100,
    items: items.map(i => ({
      id: i.id,
      name: i.productName,
      material: i.material,
      finish: i.finish,
      color: i.color,
      quantity: i.quantity,
      unitPrice: i.unitPriceCents / 100,
      total: i.unitPriceCents * i.quantity / 100
    }))
  }
}

export async function updateOrder(id: number, data: { status: OrderStatus, adminNotes: string }) {
  await getOrder(id) // 404 si elle n'existe pas
  await useDb().update(shopOrders)
    .set({ status: data.status, adminNotes: data.adminNotes || null })
    .where(eq(shopOrders.id, id))
  return getOrder(id)
}
