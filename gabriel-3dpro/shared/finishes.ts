import type { Finish } from './types/catalog'

// Le lissage et le sablage ne sont possibles que sur l'ABS et l'ASA.
// Règle utilisée par l'admin, le panier et la commande.

export const FINISH_RULE = 'Le lissage et le sablage sont possibles uniquement en ABS ou en ASA'

export function finishKeyFor(name: string | null | undefined): Finish {
  const n = (name ?? '').toLowerCase()
  if (n.includes('liss')) return 'lissee'
  if (n.includes('sabl')) return 'sablee'
  return 'standard'
}

export function isFinishAllowed(material: string | null | undefined, finishName: string | null | undefined) {
  return finishKeyFor(finishName) === 'standard' || /\b(?:abs|asa)\b/i.test(material ?? '')
}
