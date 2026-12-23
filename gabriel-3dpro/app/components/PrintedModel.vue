<script setup lang="ts">
// Aperçu 3D d'une pièce : elle « s'imprime » couche par couche,
// puis on peut la faire tourner à la souris (ou au doigt).
// Sans fichier 3D (décor des pages), la pièce est générée à partir d'une forme simple, posée sur un plateau.
import type { Material, Mesh, MeshStandardMaterial, Object3D } from 'three'
import { UNCOLORED_PART } from '#shared/models'
import type { Finish, ModelShape } from '#shared/types/catalog'

const props = withDefaults(defineProps<{
  shape?: ModelShape
  color?: string // coloris choisi ; vide = couleurs du fichier
  finish?: Finish
  print?: boolean // animation d'impression au premier affichage
  autoRotate?: boolean
  interactive?: boolean
  src?: string // fichier .glb (converti d'un STEP) ou .stl envoyé depuis l'admin
  label?: string
}>(), {
  shape: 'vase',
  color: undefined,
  finish: 'standard',
  print: true,
  autoRotate: true,
  interactive: true,
  src: undefined,
  label: 'Aperçu 3D de la pièce'
})

// Profil de chaque forme : hauteur totale et rayon selon la hauteur (t de 0 à 1)
const PROFILES: Record<ModelShape, { height: number, radius: (t: number) => number }> = {
  vase: { height: 2.2, radius: t => 0.42 + 0.3 * Math.sin(Math.PI * (0.1 + t * 0.95)) - 0.1 * t },
  pot: { height: 1.3, radius: t => 0.55 + 0.22 * t },
  cylindre: { height: 1.1, radius: () => 0.7 },
  cone: { height: 1.8, radius: t => 0.1 + 0.6 * Math.pow(1 - t, 0.8) }
}

// Aspect de chaque finition : relief des couches et brillance
const FINISHES: Record<Finish, { ridge: number, roughness: number }> = {
  standard: { ridge: 0.014, roughness: 0.6 },
  lissee: { ridge: 0, roughness: 0.12 },
  sablee: { ridge: 0.004, roughness: 1 }
}

const DEFAULT_COLOR = '#F2F0EB'
const LAYER_HEIGHT = 0.03
const PRINT_DURATION = 3.5 // secondes

const emit = defineEmits<{ failed: [] }>()

const container = ref<HTMLDivElement>()
const state = ref<'loading' | 'ready' | 'error'>(props.src ? 'loading' : 'ready')
let dispose: (() => void) | undefined
let setColor: ((hex?: string) => void) | undefined

watch(() => props.color, hex => setColor?.(hex))

onMounted(() => {
  const el = container.value
  if (!el) return

  // On ne démarre la 3D que quand la pièce arrive à l'écran
  const observer = new IntersectionObserver((entries) => {
    if (entries.some(e => e.isIntersecting)) {
      observer.disconnect()
      init(el).then(() => state.value = 'ready').catch((error) => {
        if (!container.value) return
        console.error('[3D]', error)
        state.value = 'error'
        emit('failed')
      })
    }
  }, { rootMargin: '100px' })
  observer.observe(el)
  dispose = () => observer.disconnect()
})

onBeforeUnmount(() => dispose?.())

async function init(el: HTMLDivElement) {
  const THREE = await import('three')
  const { OrbitControls } = await import('three/addons/controls/OrbitControls.js')
  if (!container.value) return // composant démonté pendant le chargement

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const finish = FINISHES[props.finish]

  // --- Pièce ---
  const newMaterial = () => new THREE.MeshStandardMaterial({ color: DEFAULT_COLOR })
  let piece: Object3D
  let height: number
  let radiusAt: (t: number) => number
  let boundingRadius = 0 // vrais modèles seulement : sert à les cadrer au plus juste

  if (props.src) {
    if (props.src.endsWith('.glb')) {
      const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
      piece = (await new GLTFLoader().loadAsync(props.src)).scene
    } else {
      const { STLLoader } = await import('three/addons/loaders/STLLoader.js')
      const geometry = await new STLLoader().loadAsync(props.src)
      geometry.rotateX(-Math.PI / 2) // les STL sont en Z vers le haut
      geometry.computeVertexNormals()
      piece = new THREE.Mesh(geometry, newMaterial())
    }
    if (!container.value) return // composant démonté pendant le téléchargement

    // Pièce centrée, posée à y = 0, sa plus grande dimension ramenée à 2
    const box = new THREE.Box3().setFromObject(piece)
    const size = box.getSize(new THREE.Vector3())
    const scale = 2 / Math.max(size.x, size.y, size.z)
    piece.scale.setScalar(scale)
    piece.position.set(-(box.min.x + size.x / 2) * scale, -box.min.y * scale, -(box.min.z + size.z / 2) * scale)
    height = size.y * scale
    boundingRadius = size.length() * scale / 2
    const r = Math.max(size.x, size.z) * scale / 2
    radiusAt = () => r
  } else {
    const profile = PROFILES[props.shape]
    height = profile.height
    radiusAt = profile.radius
    // Chaque couche = un petit bourrelet, comme une vraie impression FDM
    const layers = Math.round(height / LAYER_HEIGHT)
    const points = [new THREE.Vector2(0.001, 0)]
    for (let i = 0; i < layers; i++) {
      const y = i * LAYER_HEIGHT
      const r = radiusAt(i / layers)
      points.push(new THREE.Vector2(r, y + LAYER_HEIGHT * 0.15))
      points.push(new THREE.Vector2(r + finish.ridge, y + LAYER_HEIGHT * 0.5))
      points.push(new THREE.Vector2(r, y + LAYER_HEIGHT * 0.85))
    }
    points.push(new THREE.Vector2(radiusAt(1), height))
    piece = new THREE.Mesh(new THREE.LatheGeometry(points, 96), newMaterial())
  }

  // --- Scène ---
  const scene = new THREE.Scene()
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.localClippingEnabled = true
  el.appendChild(renderer.domElement)
  renderer.domElement.style.display = 'block'

  scene.add(new THREE.HemisphereLight(0xFFFFFF, 0x555C65, 1.6))
  const sun = new THREE.DirectionalLight(0xFFFFFF, 2.2)
  sun.position.set(3, 5, 2)
  scene.add(sun)
  const rim = new THREE.DirectionalLight(0xFFE2B0, 0.8)
  rim.position.set(-3, 2, -3)
  scene.add(rim)

  // Plan de coupe qui monte pendant l'impression
  const clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), props.print && !reducedMotion ? 0 : height + 1)

  const meshes: Mesh[] = []
  piece.traverse((obj) => {
    if (obj instanceof THREE.Mesh) meshes.push(obj)
  })
  const materials = meshes.map(m => m.material as MeshStandardMaterial)
  const fileColors = materials.map(m => m.color.clone())
  for (const material of materials) {
    material.roughness = finish.roughness
    material.metalness = 0.05
    material.side = THREE.DoubleSide
    material.clippingPlanes = [clip]
  }
  scene.add(piece)

  // Une pièce d'une seule couleur prend le coloris choisi ; un fichier multicolore garde ses couleurs,
  // sauf les parties qui n'en ont pas
  setColor = hex => materials.forEach((material, i) => {
    const uncolored = material.name === UNCOLORED_PART
    if (hex && (materials.length === 1 || uncolored)) material.color.set(hex)
    else if (uncolored) material.color.set(DEFAULT_COLOR)
    else material.color.copy(fileColors[i]!)
  })
  setColor(props.color)

  // Plateau d'impression : seulement pour les pièces de décor, il gênerait la vue d'un vrai produit
  const maxRadius = Math.max(...Array.from({ length: 11 }, (_, i) => radiusAt(i / 10)))
  const bedSize = maxRadius * 2 + (props.src ? 0 : 0.6)
  if (!props.src) {
    const bed = new THREE.Mesh(
      new THREE.BoxGeometry(bedSize, 0.08, bedSize),
      new THREE.MeshStandardMaterial({ color: 0xB07A1E, roughness: 0.85 })
    )
    bed.position.y = -0.041
    scene.add(bed)
  }

  // Buse de l'imprimante (visible seulement pendant l'impression)
  const nozzle = new THREE.Group()
  const metal = new THREE.MeshStandardMaterial({ color: 0xC9CDD2, metalness: 0.7, roughness: 0.3 })
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 20), metal)
  tip.rotation.x = Math.PI
  tip.position.y = 0.07
  const block = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.22), new THREE.MeshStandardMaterial({ color: 0x22252A, roughness: 0.5 }))
  block.position.y = 0.21
  nozzle.add(tip, block)
  nozzle.visible = clip.constant < height
  scene.add(nozzle)

  // --- Caméra et contrôles ---
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100)
  const target = new THREE.Vector3(0, height * (props.src ? 0.5 : 0.4), 0)
  const distance = Math.max(height, bedSize * 1.4) * 2.2 + 0.4
  camera.position.copy(target).add(new THREE.Vector3(1, 0.55, 1).normalize().multiplyScalar(distance))

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.target.copy(target)
  // OrbitControls bloque le défilement au doigt : on garde le glissement horizontal pour tourner,
  // le vertical fait défiler la page
  renderer.domElement.style.touchAction = props.interactive ? 'pan-y' : 'auto'
  controls.enableZoom = false
  controls.enablePan = false
  controls.enabled = props.interactive
  controls.enableDamping = true
  controls.autoRotateSpeed = 1.5
  // Sans plateau, on peut aussi regarder la pièce par-dessous
  controls.minPolarAngle = props.src ? 0.05 : 0.3
  controls.maxPolarAngle = props.src ? Math.PI - 0.05 : Math.PI / 2 - 0.05

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = el
    if (!w || !h) return
    renderer.setSize(w, h)
    camera.aspect = w / h
    if (boundingRadius) {
      // Le modèle entier reste visible sous tous les angles, que le cadre soit large ou haut
      const vertical = THREE.MathUtils.degToRad(camera.fov) / 2
      const horizontal = Math.atan(Math.tan(vertical) * camera.aspect)
      const fit = boundingRadius / Math.sin(Math.min(vertical, horizontal))
      camera.position.sub(target).setLength(fit).add(target)
    }
    camera.updateProjectionMatrix()
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(el)
  resize()

  // --- Animation ---
  const layers = Math.round(height / LAYER_HEIGHT)
  const start = performance.now()
  let frame = 0
  // Indépendant du plan de coupe : la dernière couche peut dépasser la hauteur de la pièce,
  // et la buse doit quand même disparaître à la fin
  let printing = clip.constant < height

  const loop = (now: number) => {
    frame = requestAnimationFrame(loop)

    if (printing) {
      const progress = Math.min((now - start) / 1000 / PRINT_DURATION, 1)
      const layer = Math.floor(progress * layers) // avance couche par couche
      const h = (layer + 1) * LAYER_HEIGHT
      clip.constant = progress >= 1 ? height + 1 : h
      printing = progress < 1

      const angle = now / 90 // la buse fait le tour de la couche
      const r = radiusAt(Math.min(h / height, 1))
      nozzle.position.set(Math.cos(angle) * r, h, Math.sin(angle) * r)
      nozzle.visible = progress < 1
    } else {
      controls.autoRotate = props.autoRotate && !reducedMotion
    }

    controls.update()
    renderer.render(scene, camera)
  }
  frame = requestAnimationFrame(loop)

  dispose = () => {
    cancelAnimationFrame(frame)
    resizeObserver.disconnect()
    controls.dispose()
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose()
        ;(obj.material as Material).dispose()
      }
    })
    renderer.dispose()
    renderer.domElement.remove()
  }
}
</script>

<template>
  <div
    ref="container"
    :role="state === 'error' ? undefined : 'img'"
    :aria-label="state === 'error' ? undefined : label"
    :aria-busy="state === 'loading'"
    class="relative"
    :class="interactive && state === 'ready' ? 'cursor-grab active:cursor-grabbing' : ''"
  >
    <p
      v-if="state !== 'ready'"
      class="absolute inset-0 flex items-center justify-center gap-2 p-4 text-center text-sm text-muted"
    >
      <UIcon
        :name="state === 'loading' ? 'i-lucide-loader-circle' : 'i-lucide-box'"
        class="size-5 shrink-0"
        :class="state === 'loading' ? 'motion-safe:animate-spin' : ''"
      />
      {{ state === 'loading' ? 'Chargement de la vue 3D…' : 'La vue 3D n\'est pas disponible.' }}
    </p>
  </div>
</template>
