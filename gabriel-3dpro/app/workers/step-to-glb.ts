// Convertit un fichier STEP en GLB (maillage léger que les navigateurs savent afficher).
// Tourne dans un worker : l'admin reste utilisable pendant la conversion, et le serveur ne calcule rien.
// Le fichier STEP d'origine ne quitte pas l'ordinateur : seul l'aperçu converti est envoyé.
import occtimportjs from 'occt-import-js'
import wasmUrl from 'occt-import-js/dist/occt-import-js.wasm?url'
import { BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshStandardMaterial } from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { UNCOLORED_PART } from '#shared/models'

export type StepResult = { ok: true, glb: ArrayBuffer } | { ok: false }

interface Part { color: [number, number, number] | null, positions: number[], normals: number[], index: number[] }

self.onmessage = async (event: MessageEvent<ArrayBuffer>) => {
  try {
    const glb = await convert(new Uint8Array(event.data))
    self.postMessage({ ok: true, glb } satisfies StepResult, { transfer: [glb] })
  } catch (error) {
    console.error('[step]', error)
    self.postMessage({ ok: false } satisfies StepResult)
  }
}

async function convert(file: Uint8Array) {
  const occt = await occtimportjs({ locateFile: () => wasmUrl })
  const result = occt.ReadStepFile(file, {
    linearUnit: 'millimeter',
    linearDeflectionType: 'bounding_box_ratio',
    linearDeflection: 0.001,
    angularDeflection: 0.3
  })
  if (!result.success || !result.meshes.length) throw new Error('Fichier STEP illisible ou vide')

  // Une seule pièce par couleur, quel que soit le nombre de corps dans le fichier
  const parts = new Map<string, Part>()
  for (const mesh of result.meshes) {
    const position = mesh.attributes.position.array
    const normal = mesh.attributes.normal?.array
    const index = mesh.index.array

    // Une face peut avoir sa propre couleur, sinon elle prend celle du corps
    const faces = mesh.brep_faces.length ? mesh.brep_faces : [{ first: 0, last: index.length / 3 - 1, color: null }]
    const vertexMaps = new Map<Part, Map<number, number>>()
    for (const face of faces) {
      const color = face.color ?? mesh.color ?? null
      const key = color ? color.map(c => c.toFixed(3)).join() : ''
      let part = parts.get(key)
      if (!part) parts.set(key, part = { color, positions: [], normals: [], index: [] })
      let vertices = vertexMaps.get(part)
      if (!vertices) vertexMaps.set(part, vertices = new Map())

      for (let i = face.first * 3; i < (face.last + 1) * 3; i++) {
        const source = index[i]!
        let target = vertices.get(source)
        if (target === undefined) {
          target = part.positions.length / 3
          vertices.set(source, target)
          // STEP : axe Z vers le haut ; GLB : axe Y vers le haut
          part.positions.push(position[source * 3]!, position[source * 3 + 2]!, -position[source * 3 + 1]!)
          if (normal) part.normals.push(normal[source * 3]!, normal[source * 3 + 2]!, -normal[source * 3 + 1]!)
        }
        part.index.push(target)
      }
    }
  }

  const group = new Group()
  for (const part of parts.values()) {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(part.positions), 3))
    geometry.setIndex(new BufferAttribute(new Uint32Array(part.index), 1))
    if (part.normals.length === part.positions.length) {
      geometry.setAttribute('normal', new BufferAttribute(new Float32Array(part.normals), 3))
    } else {
      geometry.computeVertexNormals()
    }
    const material = new MeshStandardMaterial({ name: part.color ? 'couleur' : UNCOLORED_PART })
    if (part.color) material.color = new Color().setRGB(...part.color)
    group.add(new Mesh(geometry, material))
  }
  return await new GLTFExporter().parseAsync(group, { binary: true }) as ArrayBuffer
}
