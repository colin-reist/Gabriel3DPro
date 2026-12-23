import { randomUUID } from 'node:crypto'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join, sep } from 'node:path'
import { eq } from 'drizzle-orm'
import { MAX_MODEL_MB } from '#shared/models'

// Fichier 3D d'un produit (aperçu qu'on fait tourner dans la boutique).
// Un seul fichier par produit, enregistré dans models/<id>/<nom>.glb ou .stl.
// Les fichiers STEP sont convertis en GLB, avec leurs couleurs, par le navigateur de l'admin (app/utils/step.ts).
// Le STL ne contient pas de couleur : la pièce prend le coloris choisi par le client.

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

/** En-tête d'un GLB : « glTF », version 2, puis la taille totale du fichier */
function isGlb(data: Buffer) {
  return data.length >= 20 && data.toString('latin1', 0, 4) === 'glTF'
    && data.readUInt32LE(4) === 2 && data.readUInt32LE(8) === data.length
}

export async function getProductModel(productId: number) {
  const { products } = schema
  const [row] = await useDb().select({ modelPath: products.modelPath }).from(products).where(eq(products.id, productId)).limit(1)
  if (!row) throw createError({ status: 404, statusMessage: 'Produit introuvable' })
  return { url: modelUrl(row.modelPath) ?? null }
}

/** Refuse un fichier 3D trop lourd ou invalide ; renvoie son extension */
export function checkModelFile(file: { data: Buffer, filename?: string }) {
  const name = file.filename ?? 'fichier'
  const ext = /\.(glb|stl)$/i.exec(name)?.[1]?.toLowerCase()
  if (!ext) {
    throw createError({ status: 415, statusMessage: `« ${name} » : seuls les fichiers STEP et STL sont acceptés` })
  }
  if (file.data.length > MAX_MODEL_MB * 1024 * 1024) {
    throw createError({ status: 413, statusMessage: `« ${name} » dépasse ${MAX_MODEL_MB} Mo` })
  }
  if (!(ext === 'glb' ? isGlb(file.data) : isStl(file.data))) {
    throw createError({ status: 415, statusMessage: `« ${name} » n'est pas un fichier 3D valide` })
  }
  return ext
}

/** Enregistre le fichier 3D, met à jour le produit et supprime l'ancien fichier */
export async function storeProductModel(productId: number, file: { data: Buffer, filename?: string }) {
  const ext = checkModelFile(file)
  const { products } = schema
  const db = useDb()
  const [row] = await db.select({ modelPath: products.modelPath }).from(products).where(eq(products.id, productId)).limit(1)
  if (!row) throw createError({ status: 404, statusMessage: 'Produit introuvable' })

  const relative = join('models', String(productId), `${randomUUID()}.${ext}`).split(sep).join('/')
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
