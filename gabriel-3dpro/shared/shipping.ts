// Zones et services d'expédition, partagés entre le serveur (calcul des frais) et les pages.

export type ShippingZone = 'CH' | 'EU' | 'WORLD'
export type ShippingService = 'economy' | 'priority'
export type DeliveryMode = ShippingService | 'pickup'

export const DELIVERY_LABELS: Record<DeliveryMode, string> = {
  economy: 'PostPac Economy',
  priority: 'PostPac Priority',
  pickup: 'Retrait sur place'
}

export const ZONE_LABELS: Record<ShippingZone, string> = {
  CH: 'Suisse et Liechtenstein',
  EU: 'Union européenne',
  WORLD: 'Autres pays'
}

// Le Liechtenstein est desservi par la Poste suisse au tarif national
const DOMESTIC = ['CH', 'LI']

const EU = [
  'AT', 'BE', 'BG', 'CY', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'FR', 'GR', 'HR', 'HU',
  'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PL', 'PT', 'RO', 'SE', 'SI', 'SK'
]

// Autres pays proposés (tarif « monde ») ; la liste peut être allongée sans autre changement
const WORLD = ['AD', 'AU', 'CA', 'GB', 'IS', 'JP', 'MC', 'NO', 'NZ', 'SM', 'US']

export const COUNTRY_CODES = [...DOMESTIC, ...EU, ...WORLD]

export function zoneFor(country: string): ShippingZone {
  if (DOMESTIC.includes(country)) return 'CH'
  return EU.includes(country) ? 'EU' : 'WORLD'
}
