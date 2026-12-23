import type { H3Event } from 'h3'

const WINDOW_MS = 60 * 60 * 1000

/**
 * Anti-abus, compté en mémoire sur une heure : `perIp` envois par visiteur et `overall` pour tout le site.
 * Le plafond global évite que le site serve à envoyer des e-mails en masse, même depuis beaucoup d'adresses.
 */
export function createRateLimiter({ perIp, overall, message }: { perIp: number, overall: number, message: string }) {
  let hits: { ip: string, time: number }[] = []

  /** Refuse la requête si une limite est atteinte, sans rien compter */
  function check(event: H3Event) {
    const oldest = Date.now() - WINDOW_MS
    hits = hits.filter(h => h.time > oldest)
    const ip = clientIp(event)
    if (hits.length >= overall || hits.filter(h => h.ip === ip).length >= perIp) {
      throw createError({ status: 429, statusMessage: message })
    }
    return ip
  }

  /** Vérifie puis compte cet envoi */
  function hit(event: H3Event) {
    const ip = check(event) // avant le push : check() remplace la liste
    hits.push({ ip, time: Date.now() })
  }

  return { check, hit }
}
