export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return getProductModel(Number(getRouterParam(event, 'id')))
})
