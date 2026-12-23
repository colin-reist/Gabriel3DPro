/**
 * Lit un prix tapé à la main : « 9,50 », « 9.50 », « 1'200 » ou « CHF 20.– ».
 * Vide → null ; illisible → NaN, que les schémas refusent avec un message clair.
 */
export function parsePrice(text: string): number | null {
  const cleaned = text.replace(/chf/i, '').replace(/[\s'’]/g, '').replace(/[.,][–—-]+$/, '').replace(',', '.')
  if (!cleaned) return null
  return /^\d+(?:\.\d{1,2})?$/.test(cleaned) ? Number(cleaned) : Number.NaN
}
