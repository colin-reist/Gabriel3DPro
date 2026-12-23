import { SITE_MEDIA_DEFAULTS } from '#shared/site-media'
import type { SiteMedia } from '#shared/site-media'

/** Photos des finitions et modèle 3D du site, remplaçables dans l'admin */
export async function useSiteMedia() {
  const { data } = await useFetch('/api/shop/media', {
    key: 'site-media',
    default: (): SiteMedia => ({ ...SITE_MEDIA_DEFAULTS })
  })
  return data
}
