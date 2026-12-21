export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return removeProductModel(Number(getRouterParam(event, 'id')))
})
