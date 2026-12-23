import { randomUUID } from 'node:crypto'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve, sep } from 'node:path'
import sharp from 'sharp'

// Les photos sont enregistrées en deux tailles, toujours en WebP :
//   products/<id>/<nom>.webp        → 1600 px, page produit
//   products/<id>/<nom>-thumb.webp  → 600 px, cartes et miniatures
// sharp supprime toutes les métadonnées (EXIF, donc les coordonnées GPS) à l'export.

export const MAX_IMAGE_BYTES = 15 * 1024 * 1024
export const MAX_IMAGES_PER_PRODUCT = 10
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']

/** Dossier racine des fichiers envoyés (NUXT_UPLOAD_DIR, par défaut .data/uploads) */
export function uploadRoot() {
  return resolve(useRuntimeConfig().uploadDir || '.data/uploads')
}

/** Chemin absolu d'un fichier, en refusant tout ce qui sortirait du dossier d'upload */
export function safeUploadPath(relative: string) {
  const root = uploadRoot()
  const full = resolve(root, relative)
  if (!full.startsWith(root + sep)) {
    throw createError({ status: 400, statusMessage: 'Chemin invalide' })
  }
  return full
}

export function thumbPath(imagePath: string) {
  return imagePath.replace(/\.webp$/, '-thumb.webp')
}

/** Adresse publique d'une photo (servie par server/routes/uploads/[...path].get.ts) */
export function imageUrl(imagePath: string) {
  return `/uploads/${imagePath}`
}

/** Vérifie une photo envoyée et l'ouvre, dans le bon sens et sans métadonnées */
export async function openImage(file: { data: Buffer, type?: string, filename?: string }) {
  if (!file.type || !ACCEPTED.includes(file.type)) {
    throw createError({
      status: 415,
      statusMessage: `« ${file.filename ?? 'fichier'} » : format non pris en charge (JPEG, PNG, WebP ou AVIF uniquement)`
    })
  }
  if (file.data.length > MAX_IMAGE_BYTES) {
    throw createError({ status: 413, statusMessage: `« ${file.filename ?? 'fichier'} » dépasse 15 Mo` })
  }

  // Vérifie que c'est vraiment une image lisible (pas seulement l'extension)
  try {
    await sharp(file.data).metadata()
  } catch {
    throw createError({ status: 415, statusMessage: `« ${file.filename ?? 'fichier'} » n'est pas une image valide` })
  }
  // .rotate() applique l'orientation du téléphone avant que l'EXIF soit supprimé
  return sharp(file.data).rotate()
}

/** Vérifie, redimensionne et enregistre une photo. Renvoie le chemin relatif à stocker en base. */
export async function storeProductImage(productId: number, file: { data: Buffer, type?: string, filename?: string }) {
  const base = await openImage(file)

  const relative = join('products', String(productId), `${randomUUID()}.webp`).split(sep).join('/')
  const full = safeUploadPath(relative)
  await mkdir(dirname(full), { recursive: true })

  const [large, thumb] = await Promise.all([
    base.clone().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer(),
    base.clone().resize({ width: 600, height: 600, fit: 'cover' }).webp({ quality: 78 }).toBuffer()
  ])
  await writeFile(full, large)
  await writeFile(safeUploadPath(thumbPath(relative)), thumb)

  return relative
}

export async function deleteProductImageFiles(imagePath: string) {
  // Les anciennes photos du site PHP (uploads/...) ne sont pas dans ce dossier : on n'y touche pas
  if (!imagePath.startsWith('products/')) return
  await rm(safeUploadPath(imagePath), { force: true })
  await rm(safeUploadPath(thumbPath(imagePath)), { force: true })
}
