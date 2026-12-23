import { timingSafeEqual } from 'node:crypto'

// Accès protégé par mot de passe pour la version de développement en ligne
// (dev.gabrielferrara-3dpro.ch). Actif seulement si NUXT_SITE_ACCESS_PASSWORD est renseigné :
// le navigateur demande alors un identifiant et un mot de passe avant d'afficher le site,
// et les moteurs de recherche ne l'indexent pas. En local et en production, laisser vide.

function same(a: string, b: string) {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}

export default defineEventHandler((event) => {
  const { siteAccess } = useRuntimeConfig(event)
  if (!siteAccess.password) return

  setResponseHeader(event, 'X-Robots-Tag', 'noindex, nofollow')

  const header = getRequestHeader(event, 'authorization') ?? ''
  if (header.startsWith('Basic ')) {
    const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8')
    const separator = decoded.indexOf(':')
    const user = decoded.slice(0, separator)
    const password = decoded.slice(separator + 1)
    if (separator > 0 && same(user, siteAccess.user) && same(password, siteAccess.password)) return
  }

  setResponseHeader(event, 'WWW-Authenticate', 'Basic realm="Gabriel 3DPro (dev)", charset="UTF-8"')
  throw createError({ status: 401, statusMessage: 'Accès réservé' })
})
