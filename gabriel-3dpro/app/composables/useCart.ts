// Panier minimal : juste un compteur partagé pour l'instant.
// Le vrai panier (lignes, frais de port PostPac) viendra à l'étape suivante.
export function useCart() {
  const count = useState('cart-count', () => 0)

  function add(quantity: number) {
    count.value += quantity
  }

  return { count, add }
}
