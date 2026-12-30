<script setup lang="ts">
useSeoMeta({ title: 'À propos' })

const media = await useSiteMedia()

const shop = await useShop()

// Texte affiché tant que Gabriel n'a pas écrit sa présentation dans Réglages
const DEFAULT_ABOUT = `Nous imprimons en 3D, dans le Jura, des objets utiles et décoratifs, ainsi que des pièces sur mesure pour les particuliers et les entreprises.
Chaque pièce est imprimée à la commande dans notre atelier en Suisse, contrôlée, puis envoyée par la Poste ou remise en main propre.`
</script>

<template>
  <div class="mx-auto grid max-w-(--ui-container) items-center gap-8 lg:gap-14 px-4 pt-8 pb-14 sm:pt-14 sm:pb-24 sm:px-8 lg:grid-cols-2">
    <div>
      <h1 class="text-4xl sm:text-6xl">
        À propos
      </h1>
      <p class="mt-5 max-w-[56ch] text-[17px] sm:text-[19px] whitespace-pre-line text-muted">
        {{ shop.about || DEFAULT_ABOUT }}
      </p>
      <div class="mt-8 flex flex-wrap gap-3">
        <UButton
          to="/boutique"
          label="Voir la boutique"
          size="xl"
          class="font-display text-xl font-bold"
        />
        <UButton
          :to="`mailto:${shop.email}`"
          label="Nous contacter"
          color="neutral"
          variant="outline"
          size="xl"
          class="font-display text-xl font-bold"
        />
      </div>
    </div>
    <PrintedModel
      :src="media.modele"
      :print="false"
      label="Exemple de modèle 3D"
      class="h-70 w-full rounded-md bg-inverted sm:h-auto sm:aspect-square"
    />
  </div>
</template>
