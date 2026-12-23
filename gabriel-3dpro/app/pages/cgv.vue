<script setup lang="ts">
useSeoMeta({ title: 'Conditions générales de vente' })

const { data } = await useFetch('/api/shop/terms', { default: () => ({ terms: '' }) })
</script>

<template>
  <div class="mx-auto max-w-(--ui-container) px-4 pt-8 pb-14 sm:pt-14 sm:pb-24 sm:px-8">
    <h1 class="text-4xl sm:text-6xl">
      Conditions générales de vente
    </h1>
    <!-- Texte écrit par Gabriel dans l'admin (Réglages) -->
    <p
      v-if="data.terms"
      class="mt-8 max-w-[70ch] whitespace-pre-line"
    >
      {{ data.terms }}
    </p>
    <p
      v-else
      class="mt-6 max-w-[60ch] text-[17px] sm:text-[19px] text-muted"
    >
      Les conditions générales de vente seront publiées ici prochainement.
    </p>
  </div>
</template>
