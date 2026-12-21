export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return listProductImages(Number(getRouterParam(event, 'id')))
})
