/** Date et heure suisses, identiques sur le serveur et dans le navigateur */
export function formatDateTime(value: string | Date | null, dateStyle: 'short' | 'long' = 'short') {
  if (!value) return ''
  return new Intl.DateTimeFormat('fr-CH', { dateStyle, timeStyle: 'short', timeZone: 'Europe/Zurich' }).format(new Date(value))
}
