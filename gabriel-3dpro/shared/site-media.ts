// Images et modèle 3D des pages du site, remplaçables par Gabriel dans l'admin (Réglages).
// Tant qu'il n'a rien envoyé, on affiche les fichiers fournis avec le site.

export const SITE_MEDIA_DEFAULTS = {
  'finition-standard': '/finitions/standard.webp',
  'finition-lissee': '/finitions/lissee.webp',
  'finition-sablee': '/finitions/sablee.webp',
  'modele': '/modeles/carte-electronique.glb'
} as const

export type SiteMediaSlot = keyof typeof SITE_MEDIA_DEFAULTS
export type SiteMedia = Record<SiteMediaSlot, string>

export const SITE_MEDIA_SLOTS = Object.keys(SITE_MEDIA_DEFAULTS) as SiteMediaSlot[]
