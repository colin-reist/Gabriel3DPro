<script setup lang="ts">
const { theme, canSwitch } = useSiteTheme()

useHead({
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' }
  ],
  link: [
    { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
    { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
    { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }
  ],
  htmlAttrs: {
    'lang': 'fr',
    'data-theme': theme
  }
})

useSeoMeta({
  titleTemplate: '%s · Gabriel Ferrara 3DPro',
  description: 'Objets imprimés en 3D en Suisse : produits prêts à commander et pièces sur mesure.'
})
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <ThemePicker v-if="canSwitch" />
  </UApp>
</template>
