import { SHOP_DEFAULTS } from '#shared/schemas/settings'

/** Coordonnées de la boutique, réglées dans l'admin ; chargées une seule fois pour tout le site */
export async function useShop() {
  const { data } = await useFetch('/api/shop', {
    key: 'shop',
    default: () => ({ ...SHOP_DEFAULTS, address: '', about: '' })
  })
  return data
}
