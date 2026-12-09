<script setup lang="ts">
useSeoMeta({ title: 'À propos' })
</script>

<template>
  <div class="mx-auto grid max-w-(--ui-container) items-center gap-14 px-4 pt-14 pb-24 sm:px-8 lg:grid-cols-2">
    <div>
      <h1 class="text-6xl">
        À propos
      </h1>
      <!-- Texte provisoire : à remplacer par la présentation de Gabriel -->
      <p class="mt-5 max-w-[56ch] text-[19px] text-muted">
        Gabriel Ferrara imprime en 3D des objets utiles et décoratifs, ainsi que des pièces sur mesure pour les particuliers et les entreprises.
        Chaque pièce est imprimée à la commande en Suisse, contrôlée, puis envoyée par la Poste ou remise en main propre.
      </p>
      <div class="mt-8 flex flex-wrap gap-3">
        <UButton
          to="/boutique"
          label="Voir la boutique"
          size="xl"
          class="font-display text-xl font-bold"
        />
        <UButton
          to="mailto:gabrielferrara.3dpro@gmail.com"
          label="Écrire à Gabriel"
          color="neutral"
          variant="outline"
          size="xl"
          class="font-display text-xl font-bold"
        />
      </div>
    </div>
    <PrintedModel
      shape="vase"
      color="#B07A1E"
      label="Vase imprimé en 3D"
      class="aspect-square w-full rounded-md bg-inverted"
    />
  </div>
</template>
