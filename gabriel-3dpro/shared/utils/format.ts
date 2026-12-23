// Format suisse : « CHF 8.– » pour un prix rond, « CHF 8.50 » sinon
export function formatPrice(price: number) {
  return Number.isInteger(price) ? `CHF ${price}.–` : `CHF ${price.toFixed(2)}`
}
