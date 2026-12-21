export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return getCustomRequest(Number(getRouterParam(event, 'id')))
})
