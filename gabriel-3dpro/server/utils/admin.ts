import type { H3Event } from 'h3'

/**
 * Bloque la requête si personne n'est connecté à l'admin,
 * ou si le compte n'a pas le rôle demandé (ex. « technique » pour l'IBAN).
 */
export async function requireAdmin(event: H3Event, role?: 'technique') {
  const { user } = await requireUserSession(event, { status: 401, message: 'Connexion requise' })
  if (role && user.role !== role) {
    throw createError({ status: 403, statusMessage: 'Action réservée au compte technique' })
  }
  return user
}
