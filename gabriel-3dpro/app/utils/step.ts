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
