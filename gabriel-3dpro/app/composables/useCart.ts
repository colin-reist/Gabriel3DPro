import { cartSchema, MAX_CART_LINES, MAX_QUANTITY } from '#shared/schemas/order'
import type { CartLine } from '#shared/schemas/order'

// Panier du visiteur : produit, coloris et quantité, gardé 30 jours dans un cookie.
// Le cookie est lu aussi par le serveur, donc le compteur du header est juste dès le premier affichage.
// Les prix ne sont jamais stockés ici : ils sont recalculés par /api/cart/quote.
export function useCart() {
  const cookie = useCookie<unknown>('panier', {
    default: () => [],
    maxAge: 60 * 60 * 24 * 30,
    sameSite: 'lax'
  })

  // Un cookie modifié à la main ou d'une ancienne version ne doit pas casser la page
  const lines = useState<CartLine[]>('cart', () => {
    const parsed = cartSchema.safeParse(cookie.value)
    return parsed.success ? parsed.data : []
  })

  const count = computed(() => lines.value.reduce((sum, l) => sum + l.quantity, 0))

  function save(next: CartLine[]) {
    lines.value = next
    cookie.value = next
  }

  /** Ajoute un article ; le même produit dans le même coloris est regroupé sur une seule ligne */
  function add(slug: string, color: string | null, quantity: number) {
    const existing = lines.value.find(l => l.slug === slug && l.color === color)
    if (existing) {
      save(lines.value.map(l => l === existing ? { ...l, quantity: Math.min(l.quantity + quantity, MAX_QUANTITY) } : l))
    } else if (lines.value.length < MAX_CART_LINES) {
      save([...lines.value, { slug, color, quantity: Math.min(quantity, MAX_QUANTITY) }])
    } else {
      return false
    }
    return true
  }

  function setQuantity(index: number, quantity: number) {
    save(lines.value.map((l, i) => i === index ? { ...l, quantity: Math.min(Math.max(quantity, 1), MAX_QUANTITY) } : l))
  }

  function remove(index: number) {
    save(lines.value.filter((_, i) => i !== index))
  }

  function clear() {
    save([])
  }

  return { lines: readonly(lines), count, add, setQuantity, remove, clear }
}
