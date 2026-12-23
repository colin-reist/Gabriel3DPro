// Coordonnées et présentation, affichées sur tout le site
export default defineEventHandler(async () => {
  const { email, phone, address, about } = await getShopSettings()
  return { email, phone, address, about }
})
