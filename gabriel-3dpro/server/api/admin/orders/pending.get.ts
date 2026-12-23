// Compteur du menu de l'admin
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return { count: await countPendingOrders() }
})
