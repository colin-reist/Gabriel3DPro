import { shippingSettingsSchema } from '#shared/schemas/settings'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return saveShippingSettings(await readValidatedBody(event, shippingSettingsSchema.parse))
})
