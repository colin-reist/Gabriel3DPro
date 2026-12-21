import { randomUUID } from 'node:crypto'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join, sep } from 'node:path'
import { eq } from 'drizzle-orm'

// Fichier 3D d'un produit (aperçu qu'on fait tourner dans la boutique).
// Un seul fichier par produit, enregistré tel quel dans models/<id>/<nom>.stl.
// Le STL ne contient pas de couleur : la pièce prend le coloris choisi par le client.

export const MAX_MODEL_BYTES = 50 * 1024 * 1024

/** Adresse publique du modèle, ou undefined si model_path ne pointe pas vers un fichier envoyé depuis l'admin */
export function modelUrl(modelPath: string | null) {
  return modelPath?.startsWith('models/') ? `/uploads/${modelPath}` : undefined
}

/** Vérifie que le contenu ressemble vraiment à un STL (binaire ou texte), pas seulement l'extension */
function isStl(data: Buffer) {
  if (data.length >= 84) {
    // STL binaire : en-tête de 80 octets, nombre de triangles, puis 50 octets par triangle
    const triangles = data.readUInt32LE(80)
    if (triangles > 0 && data.length === 84 + triangles * 50) return true
  }
  const start = data.subarray(0, 1024).toString('latin1').trimStart()
  return start.startsWith('solid') && data.includes('facet')
}

export async function getProductModel(productId: number) {
  const { products } = schema
  const [row] = await useDb().select({ modelPath: products.modelPath }).from(products).where(eq(products.id, productId)).limit(1)
  if (!row) throw createError({ status: 404, statusMessage: 'Produit introuvable' })
  return { url: modelUrl(row.modelPath) ?? null }
}

/** Enregistre le STL, met à jour le produit et supprime l'ancien fichier */
export async function storeProductModel(productId: number, file: { data: Buffer, filename?: string }) {
  const name = file.filename ?? 'fichier'
  if (!/\.stl$/i.test(name)) {
    throw createError({ status: 415, statusMessage: `« ${name} » : seuls les fichiers .stl sont acceptés` })
  }
  if (file.data.length > MAX_MODEL_BYTES) {
    throw createError({ status: 413, statusMessage: `« ${name} » dépasse 50 Mo` })
  }
  if (!isStl(file.data)) {
    throw createError({ status: 415, statusMessage: `« ${name} » n'est pas un fichier STL valide` })
  }

  const { products } = schema
  const db = useDb()
  const [row] = await db.select({ modelPath: products.modelPath }).from(products).where(eq(products.id, productId)).limit(1)
  if (!row) throw createError({ status: 404, statusMessage: 'Produit introuvable' })

  const relative = join('models', String(productId), `${randomUUID()}.stl`).split(sep).join('/')
  const full = safeUploadPath(relative)
  await mkdir(dirname(full), { recursive: true })
  await writeFile(full, file.data)

  await db.update(products).set({ modelPath: relative }).where(eq(products.id, productId))
  await deleteProductModelFile(row.modelPath)
  return { url: modelUrl(relative)! }
}

export async function removeProductModel(productId: number) {
  const { products } = schema
  const db = useDb()
  const [row] = await db.select({ modelPath: products.modelPath }).from(products).where(eq(products.id, productId)).limit(1)
  if (!row) throw createError({ status: 404, statusMessage: 'Produit introuvable' })

  await db.update(products).set({ modelPath: null }).where(eq(products.id, productId))
  await deleteProductModelFile(row.modelPath)
  return { url: null }
}

async function deleteProductModelFile(modelPath: string | null) {
  if (!modelPath?.startsWith('models/')) return
  await rm(safeUploadPath(modelPath), { force: true })
}
