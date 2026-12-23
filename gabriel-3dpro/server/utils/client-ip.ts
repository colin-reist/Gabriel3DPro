import { isIP } from 'node:net'
import type { H3Event } from 'h3'

const PRIVATE = /^(?:10\.|127\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.|169\.254\.|::1$|f[cd]|fe80:)/i

/**
 * Adresse du visiteur derrière le proxy de l'hébergeur.
 * Chaque proxy ajoute à la FIN de X-Forwarded-For l'adresse qu'il a vue ; le début peut être inventé
 * par le visiteur. On prend donc la dernière adresse publique, jamais la première.
 */
export function clientIp(event: H3Event) {
  const chain = (getRequestHeader(event, 'x-forwarded-for') ?? '').split(',')
    .map(ip => ip.trim().replace(/^::ffff:/i, ''))
    .filter(ip => isIP(ip))
  return chain.findLast(ip => !PRIVATE.test(ip)) ?? chain.at(-1) ?? getRequestIP(event) ?? 'inconnue'
}
