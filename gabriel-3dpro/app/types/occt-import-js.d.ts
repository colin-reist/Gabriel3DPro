// occt-import-js ne fournit pas ses types : seulement ce qu'on utilise
declare module 'occt-import-js' {
  type Rgb = [number, number, number] // linéaire, de 0 à 1

  interface OcctMesh {
    name: string
    color?: Rgb
    brep_faces: { first: number, last: number, color: Rgb | null }[]
    attributes: { position: { array: number[] }, normal?: { array: number[] } }
    index: { array: number[] }
  }

  interface Occt {
    ReadStepFile: (content: Uint8Array, params: Record<string, unknown> | null) => { success: boolean, meshes: OcctMesh[] }
  }

  export default function occtimportjs(options?: { locateFile?: (path: string) => string }): Promise<Occt>
}
