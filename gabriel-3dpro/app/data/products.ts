// Données fictives reprises des maquettes, en attendant les vrais produits de Gabriel.
// Plus tard, elles viendront de la base de données (gérée depuis l'admin).

/** Forme utilisée pour l'aperçu 3D tant qu'on n'a pas les vrais fichiers STL */
export type ModelShape = 'vase' | 'pot' | 'cylindre' | 'cone'

export interface ProductColor {
  name: string
  hex: string
  available: boolean
}

export interface Product {
  slug: string
  name: string
  material: string
  finish: string
  price: number
  oldPrice?: number
  priceNote?: string
  isNew?: boolean
  inStock: boolean
  featured: boolean
  description: string
  colors: ProductColor[]
  shape: ModelShape
  model?: string // chemin d'un fichier .stl dans /public, plus tard
}

const c = (name: string, hex: string, available = true): ProductColor => ({ name, hex, available })

const blanc = c('Blanc', '#F2F0EB')
const noir = c('Noir', '#1A1A1A')
const jaune = c('Jaune', '#E0B800')
const vert = c('Vert', '#2E9940')
const bleu = c('Bleu', '#2A52C0')
const rouge = c('Rouge', '#C82828')

export const materialFilters = ['PLA', 'PETG', 'TPU']

export const products: Product[] = [
  {
    slug: 'support-telephone-bureau',
    name: 'Support téléphone bureau',
    material: 'PLA',
    finish: 'finition standard',
    price: 8,
    isNew: true,
    inStock: true,
    featured: true,
    description: 'Support de bureau ajustable pour smartphone. Stable et compact, imprimé en PLA rigide.',
    colors: [blanc, noir, c('Jaune', '#E0B800', false), vert, bleu, rouge],
    shape: 'cone'
  },
  {
    slug: 'boitier-electronique',
    name: 'Boîtier électronique',
    material: 'PLA',
    finish: 'finition sablée',
    price: 15,
    priceNote: 'selon taille',
    inStock: true,
    featured: true,
    description: 'Boîtier de protection pour montages électroniques, avec couvercle à clipser.',
    colors: [noir, blanc],
    shape: 'cylindre'
  },
  {
    slug: 'pieds-meuble-antiderapants',
    name: 'Pieds de meuble antidérapants',
    material: 'TPU',
    finish: 'lot de 4',
    price: 6,
    priceNote: 'le lot',
    inStock: false,
    featured: false,
    description: 'Pieds souples qui protègent le sol et empêchent le meuble de glisser.',
    colors: [noir],
    shape: 'cylindre'
  },
  {
    slug: 'vase-decoratif',
    name: 'Vase décoratif',
    material: 'PETG',
    finish: 'finition lissée',
    price: 20,
    isNew: true,
    inStock: true,
    featured: true,
    description: 'Vase aux courbes douces, étanche grâce au lissage. Pour fleurs fraîches ou séchées.',
    colors: [bleu, vert, blanc],
    shape: 'vase'
  },
  {
    slug: 'coque-protection',
    name: 'Coque de protection',
    material: 'TPU',
    finish: 'sur mesure',
    price: 12,
    priceNote: 'selon modèle',
    inStock: true,
    featured: false,
    description: 'Coque souple adaptée à votre appareil. Indiquez le modèle lors de la commande.',
    colors: [noir, rouge],
    shape: 'pot'
  },
  {
    slug: 'figurine-decorative',
    name: 'Figurine décorative',
    material: 'PLA',
    finish: 'finition standard',
    price: 10,
    oldPrice: 12,
    inStock: true,
    featured: true,
    description: 'Petite figurine à poser sur une étagère ou un bureau.',
    colors: [blanc, noir, jaune, vert, bleu, rouge],
    shape: 'cone'
  }
]

export const materials = [
  { name: 'PLA', sub: 'Décoratif, prototype, précis', desc: 'Facile à imprimer, idéal pour les objets décoratifs et les prototypes simples.' },
  { name: 'PETG', sub: 'Résistant à l\'eau, usage quotidien', desc: 'Solide et légèrement flexible, pour des pièces qui servent tous les jours.' },
  { name: 'ASA et ABS', sub: 'Robuste, chaleur, extérieur', desc: 'Supportent la chaleur et les intempéries, pour les pièces techniques exigeantes.' },
  { name: 'TPU', sub: 'Souple et élastique', desc: 'Pour les objets qui doivent plier : coques de protection, joints, pieds antidérapants.' }
]
