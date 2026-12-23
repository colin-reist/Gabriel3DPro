import { shopSettingsSchema } from '#shared/schemas/settings'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return saveShopSettings(await readValidatedBody(event, shopSettingsSchema.parse))
})
