<script setup lang="ts">
// Logo de Gabriel Ferrara 3DPro, redessiné en vectoriel à partir de son fichier d'origine.
// « plein » : formes remplies de la couleur du texte (currentColor), pour les petites tailles et les fonds foncés.
// « contour » : formes blanches cernées d'un trait, comme le dessin d'origine, pour les grands formats sur fond clair.
withDefaults(defineProps<{
  variant?: 'plein' | 'contour'
  label?: string
}>(), {
  variant: 'plein',
  label: undefined
})

const shapes = [
  '854,1 801,193 906,228', // triangle du haut
  '349,274 666,170 978,275 661,379',
  '1045,274 1362,170 1674,275 1357,379',
  '1,390 317,286 629,391 312,495',
  '697,390 1014,286 1326,391 1009,495',
  '801,448 906,482 854,885' // triangle du bas
]
</script>

<template>
  <svg
    viewBox="0 0 1675 887"
    xmlns="http://www.w3.org/2000/svg"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
  >
    <polygon
      v-for="points in shapes"
      :key="points"
      :points="points"
      :fill="variant === 'plein' ? 'currentColor' : '#fff'"
      :stroke="variant === 'plein' ? 'none' : 'currentColor'"
      stroke-width="1.5"
      stroke-linejoin="round"
      vector-effect="non-scaling-stroke"
    />
  </svg>
</template>
