<script setup lang="ts">
// Données pas chargées : à afficher à la place d'une liste, pour ne pas faire croire qu'elle est vide
withDefaults(defineProps<{ title?: string }>(), { title: 'Impossible de charger ces informations' })
const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <UAlert
    role="alert"
    color="error"
    variant="subtle"
    icon="i-lucide-circle-alert"
    :title="title"
    description="Vérifiez votre connexion, puis réessayez."
    :actions="[{ label: 'Réessayer', color: 'error', variant: 'outline', onClick: () => emit('retry') }]"
  />
</template>
