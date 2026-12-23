export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return getOrder(Number(getRouterParam(event, 'id')))
})
