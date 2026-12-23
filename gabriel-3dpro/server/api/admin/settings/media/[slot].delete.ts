export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return resetSiteMedia(siteMediaSlot(getRouterParam(event, 'slot')))
})
