import type { H3Event } from 'h3'

/**
 * Adresse publique du site (NUXT_SITE_URL). Elle ne vient jamais des en-têtes de la requête :
 * un visiteur pourrait y mettre un faux site, qui se retrouverait dans les e-mails de Gabriel.
 */
export function siteUrl(event: H3Event): string | undefined {
  const { siteUrl } = useRuntimeConfig(event)
  if (siteUrl) return new URL(siteUrl).origin
  return import.meta.dev ? getRequestURL(event).origin : undefined
}

/** Phrase des e-mails de Gabriel : lien direct si l'adresse du site est connue, sinon le menu à ouvrir */
export function adminLink(event: H3Event, path: string, menu: string) {
  const origin = siteUrl(event)
  return origin ? `Voir dans l'admin : ${origin}${path}` : `À retrouver dans l'admin, menu « ${menu} ».`
}
