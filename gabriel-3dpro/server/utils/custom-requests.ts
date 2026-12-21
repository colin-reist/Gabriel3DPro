import { randomUUID } from 'node:crypto'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { dirname, extname } from 'node:path'
import { count, desc, eq } from 'drizzle-orm'
import type { H3Event } from 'h3'
import { MAX_REQUEST_FILE_MB, MAX_REQUEST_FILES, REQUEST_FILE_EXTENSIONS, STATUS_LABELS } from '#shared/schemas/custom-request'
import type { RequestStatus } from '#shared/schemas/custom-request'

// Demandes sur mesure : enregistrement, fichiers joints et e-mails.
// Les fichiers vont dans requests/<id>/ : ce dossier n'est PAS servi par /uploads,
// seul l'admin connecté peut les télécharger.

const { customRequests, customRequestFiles } = schema

// Anti-spam : 5 demandes par heure et par adresse IP
const RATE_LIMIT = 5
const RATE_WINDOW_MS = 60 * 60 * 1000
const recent = new Map<string, number[]>()

export function checkRequestRateLimit(event: H3Event) {
  const ip = getRequestIP(event, { xForwardedFor: true }) ?? 'inconnue'
  const now = Date.now()
  const times = (recent.get(ip) ?? []).filter(t => now - t < RATE_WINDOW_MS)
  if (times.length >= RATE_LIMIT) {
    throw createError({ status: 429, statusMessage: 'Trop de demandes envoyées. Réessayez dans une heure ou écrivez directement à Gabriel.' })
  }
  times.push(now)
  recent.set(ip, times)
}

export interface UploadedFile { data: Buffer, filename?: string }

/** Vérifie les fichiers avant d'enregistrer quoi que ce soit */
export function validateRequestFiles(files: UploadedFile[]) {
  if (files.length > MAX_REQUEST_FILES) {
    throw createError({ status: 400, statusMessage: `${MAX_REQUEST_FILES} fichiers maximum` })
  }
  for (const file of files) {
    const name = file.filename ?? 'fichier'
    const ext = extname(name).slice(1).toLowerCase()
    if (!(REQUEST_FILE_EXTENSIONS as readonly string[]).includes(ext)) {
      throw createError({ status: 415, statusMessage: `« ${name} » : format non accepté (${REQUEST_FILE_EXTENSIONS.join(', ')})` })
    }
    if (file.data.length > MAX_REQUEST_FILE_MB * 1024 * 1024) {
      throw createError({ status: 413, statusMessage: `« ${name} » dépasse ${MAX_REQUEST_FILE_MB} Mo` })
    }
  }
}

/** Nom affiché et proposé au téléchargement : sans chemin ni caractères de contrôle */
function cleanName(name: string) {
  // eslint-disable-next-line no-control-regex
  return name.split(/[/\\]/).pop()!.replace(/[\u0000-\u001F"]/g, '').slice(0, 200) || 'fichier'
}

export async function createCustomRequest(
  data: { name: string, email: string, phone: string, description: string, dimensions: string, material: string },
  files: UploadedFile[]
) {
  const db = useDb()
  const [result] = await db.insert(customRequests).values({
    name: data.name,
    email: data.email,
    phone: data.phone || null,
    description: data.description,
    dimensions: data.dimensions || null,
    material: data.material
  })
  const requestId = result.insertId

  const written: string[] = []
  try {
    for (const file of files) {
      const ext = extname(file.filename ?? '').toLowerCase()
      const relative = `requests/${requestId}/${randomUUID()}${ext}`
      const full = safeUploadPath(relative)
      await mkdir(dirname(full), { recursive: true })
      await writeFile(full, file.data)
      written.push(full)
      await db.insert(customRequestFiles).values({
        requestId,
        filePath: relative,
        originalName: cleanName(file.filename ?? 'fichier'),
        sizeBytes: file.data.length
      })
    }
  } catch (error) {
    // Pas de demande à moitié enregistrée
    await Promise.all(written.map(f => rm(f, { force: true })))
    await db.delete(customRequests).where(eq(customRequests.id, requestId))
    throw error
  }
  return requestId
}

/** Prévient Gabriel et confirme la réception au client (sans bloquer si l'envoi échoue) */
export async function notifyNewRequest(event: H3Event, requestId: number) {
  const request = await getCustomRequest(requestId)
  // En production, le site est derrière le proxy d'Infomaniak : on se fie aux en-têtes X-Forwarded-…
  const origin = getRequestURL(event, { xForwardedHost: true, xForwardedProto: true }).origin
  const adminUrl = `${origin}/admin/demandes/${requestId}`
  const files = request.files.length ? `\n${request.files.map(f => `- ${f.originalName}`).join('\n')}` : ' aucun'
  const details = [
    `Nom : ${request.name}`,
    `E-mail : ${request.email}`,
    request.phone ? `Téléphone : ${request.phone}` : null,
    request.dimensions ? `Dimensions : ${request.dimensions}` : null,
    `Matériau : ${request.material}`,
    '',
    request.description,
    '',
    `Fichiers joints :${files}`
  ].filter(line => line !== null).join('\n')

  const gabriel = await shopEmail()
  await Promise.all([
    gabriel && sendMail({
      to: gabriel,
      replyTo: request.email,
      subject: `Nouvelle demande sur mesure n° ${requestId} – ${request.name}`,
      text: `${details}\n\nVoir la demande dans l'admin : ${adminUrl}\n\nRépondre à cet e-mail écrit directement au client.`
    }),
    sendMail({
      to: request.email,
      replyTo: gabriel,
      subject: 'Votre demande d\'impression sur mesure est bien arrivée',
      text: `Bonjour ${request.name},\n\nMerci pour votre demande (n° ${requestId}). Gabriel l'étudie et vous répond avec un prix et un délai sous 48 heures ouvrables.\n\nRécapitulatif :\n\n${details}\n\nGabriel Ferrara 3DPro`
    })
  ])
}

export async function listCustomRequests() {
  const db = useDb()
  const files = db.select({ requestId: customRequestFiles.requestId, total: count().as('total') })
    .from(customRequestFiles).groupBy(customRequestFiles.requestId).as('files')
  const rows = await db
    .select({
      id: customRequests.id,
      name: customRequests.name,
      email: customRequests.email,
      description: customRequests.description,
      status: customRequests.status,
      createdAt: customRequests.createdAt,
      files: files.total
    })
    .from(customRequests)
    .leftJoin(files, eq(files.requestId, customRequests.id))
    .orderBy(desc(customRequests.createdAt), desc(customRequests.id))
  return rows.map(r => ({
    ...r,
    statusLabel: STATUS_LABELS[r.status],
    excerpt: r.description.length > 120 ? `${r.description.slice(0, 120)}…` : r.description,
    files: Number(r.files ?? 0)
  }))
}

export async function getCustomRequest(id: number) {
  if (!Number.isInteger(id)) throw createError({ status: 400, statusMessage: 'Identifiant invalide' })
  const db = useDb()
  const [request] = await db.select().from(customRequests).where(eq(customRequests.id, id)).limit(1)
  if (!request) throw createError({ status: 404, statusMessage: 'Demande introuvable' })
  const files = await db.select({
    id: customRequestFiles.id,
    originalName: customRequestFiles.originalName,
    sizeBytes: customRequestFiles.sizeBytes
  }).from(customRequestFiles).where(eq(customRequestFiles.requestId, id)).orderBy(customRequestFiles.id)
  return { ...request, files }
}

export async function updateCustomRequest(id: number, data: { status: RequestStatus, adminNotes: string }) {
  await getCustomRequest(id) // 404 si elle n'existe pas
  await useDb().update(customRequests)
    .set({ status: data.status, adminNotes: data.adminNotes || null })
    .where(eq(customRequests.id, id))
  return getCustomRequest(id)
}

export async function getRequestFile(requestId: number, fileId: number) {
  const [file] = await useDb().select().from(customRequestFiles)
    .where(eq(customRequestFiles.id, fileId)).limit(1)
  if (!file || file.requestId !== requestId) throw createError({ status: 404, statusMessage: 'Fichier introuvable' })
  return { ...file, fullPath: safeUploadPath(file.filePath) }
}
