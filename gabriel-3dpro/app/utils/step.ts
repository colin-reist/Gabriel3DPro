import { MAX_MODEL_MB } from '#shared/models'
import type { StepResult } from '~/workers/step-to-glb'

/** Convertit un fichier STEP en GLB dans le navigateur, sans bloquer la page */
export async function stepToGlb(file: File): Promise<File> {
  const buffer = await file.arrayBuffer()
  const worker = new Worker(new URL('../workers/step-to-glb.ts', import.meta.url), { type: 'module' })
  try {
    const result = await new Promise<StepResult>((resolve, reject) => {
      worker.onmessage = (e: MessageEvent<StepResult>) => resolve(e.data)
      worker.onerror = e => reject(new Error(e.message))
      worker.postMessage(buffer, [buffer])
    })
    if (!result.ok) throw new Error('Conversion impossible')
    return new File([result.glb], file.name.replace(/\.(step|stp)$/i, '.glb'), { type: 'model/gltf-binary' })
  } finally {
    worker.terminate()
  }
}

/** Problème expliqué à la personne qui envoie le fichier */
class UploadError extends Error {}

/** Prépare un fichier 3D avant l'envoi : STEP converti, taille vérifiée */
export async function prepareModelFile(file: File): Promise<File> {
  let ready = file
  if (/\.(step|stp)$/i.test(file.name)) {
    ready = await stepToGlb(file).catch(() => {
      throw new UploadError('Fichier STEP illisible. Exportez-le à nouveau depuis votre logiciel 3D, puis réessayez.')
    })
  }
  if (ready.size > MAX_MODEL_MB * 1024 * 1024) throw new UploadError(`Le modèle 3D dépasse ${MAX_MODEL_MB} Mo.`)
  return ready
}

export function uploadErrorMessage(e: unknown) {
  if (e instanceof UploadError) return e.message
  return (e as { data?: { statusMessage?: string } }).data?.statusMessage ?? 'Réessayez avec un autre fichier.'
}
