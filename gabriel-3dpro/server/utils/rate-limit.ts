import type { H3Event } from 'h3'

/** Anti-spam : `max` envois par heure et par adresse IP, comptés en mémoire */
export function createRateLimiter(max: number, message: string) {
  const windowMs = 60 * 60 * 1000
  const recent = new Map<string, number[]>()

  return (event: H3Event) => {
    const ip = getRequestIP(event, { xForwardedFor: true }) ?? 'inconnue'
    const now = Date.now()
    const times = (recent.get(ip) ?? []).filter(t => now - t < windowMs)
    if (times.length >= max) throw createError({ status: 429, statusMessage: message })
    times.push(now)
    recent.set(ip, times)
  }
}
