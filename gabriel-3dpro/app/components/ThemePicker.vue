<script setup lang="ts">
// Sélecteur de thème pour comparer les essais, affiché seulement avec npm run dev
const { theme, themes } = useSiteTheme()
const items = themes.map(t => ({ label: t.label, value: t.value }))
</script>

<template>
  <div class="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-md border border-default bg-default p-1.5 pl-3 shadow-lg">
    <UIcon
      name="i-lucide-palette"
      class="size-4 text-muted"
    />
    <span class="text-sm text-muted">Thème d'essai</span>
    <USelect
      v-model="theme"
      :items="items"
      size="sm"
      class="w-48"
      aria-label="Thème d'essai"
    />
  </div>
</template>
