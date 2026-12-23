// Conditions générales de vente (texte long, chargé seulement sur /cgv)
export default defineEventHandler(async () => ({ terms: (await getShopSettings()).terms }))
