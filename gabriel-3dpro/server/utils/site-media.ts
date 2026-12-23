import { randomUUID } from 'node:crypto'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { eq, inArray } from 'drizzle-orm'
import { SITE_MEDIA_DEFAULTS, SITE_MEDIA_SLOTS } from '#shared/site-media'
import type { SiteMedia, SiteMediaSlot } from '#shared/site-media'

// Fichiers envoyés dans site/<nom>.<ext> ; le chemin est gardé dans la table settings (clé media.<emplacement>)

const { settings } = schema
const keyOf = (slot: SiteMediaSlot) => `media.${slot}`

export async function getSiteMedia(): Promise<SiteMedia> {
  const rows = await useDb().select().from(settings).where(inArray(settings.key, SITE_MEDIA_SLOTS.map(keyOf)))
  const media: SiteMedia = { ...SITE_MEDIA_DEFAULTS }
  for (const slot of SITE_MEDIA_SLOTS) {
    const path = rows.find(r => r.key === keyOf(slot))?.value
    if (path) media[slot] = `/uploads/${path}`
  }
  return media
}

/** Emplacement demandé dans l'adresse ; 404 s'il n'existe pas */
export function siteMediaSlot(name: string | undefined): SiteMediaSlot {
  const slot = SITE_MEDIA_SLOTS.find(s => s === name)
  if (!slot) throw createError({ status: 404, statusMessage: 'Emplacement inconnu' })
  return slot
}

export async function storeSiteMedia(slot: SiteMediaSlot, file: { data: Buffer, type?: string, filename?: string }) {
  let data = file.data
  let ext = 'webp'
  if (slot === 'modele') {
    ext = checkModelFile(file)
  } else {
    // Les photos de finition sont affichées côte à côte : même format pour toutes
    data = await (await openImage(file)).resize({ width: 800, height: 1000, fit: 'cover' }).webp({ quality: 82 }).toBuffer()
  }

  const relative = `site/${randomUUID()}.${ext}`
  const full = safeUploadPath(relative)
  await mkdir(dirname(full), { recursive: true })
  await writeFile(full, data)

  const previous = await currentPath(slot)
  await useDb().insert(settings).values({ key: keyOf(slot), value: relative }).onDuplicateKeyUpdate({ set: { value: relative } })
  await deleteFile(previous)
  return getSiteMedia()
}

/** Revient au fichier fourni avec le site */
export async function resetSiteMedia(slot: SiteMediaSlot) {
  const previous = await currentPath(slot)
  await useDb().delete(settings).where(eq(settings.key, keyOf(slot)))
  await deleteFile(previous)
  return getSiteMedia()
}

async function currentPath(slot: SiteMediaSlot) {
  const [row] = await useDb().select({ value: settings.value }).from(settings).where(eq(settings.key, keyOf(slot))).limit(1)
  return row?.value
}

async function deleteFile(path: string | null | undefined) {
  if (path?.startsWith('site/')) await rm(safeUploadPath(path), { force: true })
}
