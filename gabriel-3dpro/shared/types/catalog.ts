// Types partagés entre le serveur (API) et les pages.

/** Forme utilisée pour l'aperçu 3D tant qu'on n'a pas les vrais fichiers STL */
export type ModelShape = 'vase' | 'pot' | 'cylindre' | 'cone'

export type Finish = 'standard' | 'lissee' | 'sablee'

export interface ProductColor {
  name: string
  hex: string
  available: boolean
}

export interface ProductImage {
  src: string // grande taille (1600 px)
  thumb: string // vignette carrée (600 px)
}

export interface Product {
  slug: string
  name: string
  material: string
  finish: string // libellé affiché, ex. « Lissée (chimique) »
  finishKey: Finish // rendu 3D
  price: number // en CHF
  oldPrice?: number
  priceNote?: string
  isNew: boolean
  inStock: boolean
  description: string
  colors: ProductColor[]
  images: ProductImage[] // la première est la photo principale
  shape: ModelShape
  model?: string // fichier .stl
}

export interface Material {
  name: string
  sub: string
  desc: string
}
