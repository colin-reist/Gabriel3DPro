<script setup lang="ts">
useSeoMeta({ title: 'Impression 3D dans le Jura, en Suisse' })

const { data: products } = await useFetch('/api/products')
const media = await useSiteMedia()
const { data: materials } = await useFetch('/api/materials')

// Les 4 premiers produits dans l'ordre choisi par Gabriel
const featured = computed(() => (products.value ?? []).filter(p => p.inStock).slice(0, 4))

const steps = [
  { title: 'Choisissez', text: 'Un objet de la boutique, ou votre propre fichier (STL, STEP, 3MF…) pour une pièce sur mesure.' },
  { title: 'Payez', text: 'TWINT ou facture pour la boutique. Pour le sur mesure, un devis puis une facture QR.' },
  { title: 'Recevez', text: 'Par la Poste en Suisse et à l\'étranger, ou à retirer sur place, sans frais.' }
]

const finishes = [
  { key: 'standard', title: 'Standard', alt: 'Pièce en finition standard, les couches se voient', text: 'Les couches restent visibles. Pour les prototypes et les pièces fonctionnelles.' },
  { key: 'lissee', title: 'Lissée', alt: 'La même pièce en finition lissée, surface brillante', text: 'Lissage chimique : surface brillante, la pièce devient étanche. Uniquement en ABS ou ASA.' },
  { key: 'sablee', title: 'Sablée', alt: 'La même pièce en finition sablée, surface mate', text: 'Rendu mat et légèrement rugueux, qui cache les lignes de couche. Uniquement en ABS ou ASA.' }
] as const
</script>

<template>
  <div>
    <!-- Bannière : titre « imprimé » + modèle 3D -->
    <section class="bg-inverted text-inverted">
      <div class="mx-auto grid max-w-(--ui-container) items-end gap-4 px-4 pt-10 pb-4 sm:gap-12 sm:px-8 sm:pt-16 sm:pb-12 lg:grid-cols-[1fr_420px] lg:pt-22 lg:pb-16">
        <div>
          <PrintedTitle
            text="Des objets imprimés en 3D, couche après couche."
            :duration="1.8"
            class="max-w-[13ch] text-[40px] sm:text-6xl lg:text-[76px]"
          />
          <p class="mt-4 max-w-[46ch] text-[17px] text-(--ui-color-neutral-300) sm:mt-6 sm:text-xl">
            Des pièces prêtes à commander, ou fabriquées sur mesure à partir de votre fichier.
            Imprimées dans le Jura, en Suisse, puis envoyées par la Poste ou à retirer sur place.
          </p>
          <div class="mt-6 flex flex-wrap gap-3 sm:mt-9">
            <UButton
              to="/boutique"
              label="Voir la boutique"
              size="xl"
              class="flex-1 justify-center px-3 py-3 font-display text-base font-bold whitespace-nowrap sm:flex-none sm:px-6.5 sm:py-3.5 sm:text-xl"
            />
            <UButton
              to="/sur-mesure"
              label="Demander un devis"
              size="xl"
              variant="outline"
              color="neutral"
              class="flex-1 justify-center bg-transparent px-3 py-3 font-display text-base font-bold whitespace-nowrap sm:flex-none sm:px-6 sm:text-xl text-inverted ring-2 ring-(--ui-text-inverted) hover:bg-(--ui-color-neutral-800)"
            />
          </div>
        </div>

        <figure>
          <PrintedModel
            :src="media.modele"
            :print="false"
            label="Modèle 3D qu'on peut faire tourner"
            class="h-70 w-full sm:aspect-square sm:h-auto"
          />
          <figcaption class="mt-1 text-center text-sm sm:mt-2.5 sm:text-left text-(--ui-color-neutral-400)">
            Glissez pour faire tourner la pièce.
          </figcaption>
        </figure>
      </div>
      <div class="print-bed h-4.5" />
    </section>

    <!-- Comment ça marche -->
    <section class="mx-auto max-w-(--ui-container) px-4 pt-12 sm:px-8 sm:pt-18">
      <h2 class="mb-5 sm:mb-7 text-[28px] sm:text-[40px]">
        Comment ça marche
      </h2>
      <ol class="grid sm:grid-cols-3">
        <li
          v-for="(step, i) in steps"
          :key="step.title"
          class="grid grid-cols-[2rem_1fr] gap-x-3 border-t-2 border-t-(--ui-text-highlighted) py-4 sm:block sm:px-7 sm:py-6 sm:first:pl-0"
          :class="i > 0 ? 'sm:border-l sm:border-l-default' : ''"
        >
          <span class="row-span-2 font-display text-4xl/none sm:text-5xl/none font-extrabold text-primary">{{ i + 1 }}</span>
          <h3 class="text-[22px] sm:mt-2.5 sm:text-[26px]">
            {{ step.title }}
          </h3>
          <p class="mt-1.5 text-muted">
            {{ step.text }}
          </p>
        </li>
      </ol>
    </section>

    <!-- Dans la boutique -->
    <section class="mx-auto max-w-(--ui-container) px-4 pt-12 sm:px-8 sm:pt-20">
      <div class="mb-5 flex flex-wrap items-end justify-between gap-4">
        <h2 class="text-[28px] sm:text-[40px]">
          Dans la boutique
        </h2>
        <NuxtLink
          to="/boutique"
          class="py-2 font-display text-base font-bold text-highlighted underline sm:text-xl decoration-primary decoration-2 underline-offset-5"
        >
          Voir tous les produits
        </NuxtLink>
      </div>
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] sm:gap-6">
        <ProductCard
          v-for="product in featured"
          :key="product.slug"
          :product="product"
        />
      </div>
    </section>

    <!-- Finitions : photos de Gabriel, la même pièce traitée de trois façons -->
    <section class="mx-auto max-w-(--ui-container) px-4 pt-14 sm:px-8 sm:pt-22">
      <h2 class="text-[28px] sm:text-[40px]">
        Une même pièce, trois finitions
      </h2>
      <p class="mt-2.5 max-w-[60ch] text-muted">
        La finition change l'aspect et l'usage. Ces photos montrent la même pièce, imprimée puis traitée de trois façons.
      </p>
      <div class="mt-6 grid gap-5 sm:mt-8 sm:grid-cols-3 sm:gap-6">
        <figure
          v-for="finish in finishes"
          :key="finish.key"
          class="grid grid-cols-[7rem_1fr] content-center items-center gap-x-4 sm:block"
        >
          <img
            :src="media[`finition-${finish.key}`]"
            :alt="finish.alt"
            width="800"
            height="1000"
            loading="lazy"
            class="aspect-4/5 w-full rounded-md bg-elevated object-cover"
          >
          <div>
            <h3 class="text-[22px] sm:mt-4 sm:text-[26px]">
              {{ finish.title }}
            </h3>
            <p class="mt-1 text-[15px] text-muted sm:text-base">
              {{ finish.text }}
            </p>
          </div>
        </figure>
      </div>
    </section>

    <!-- Matériaux -->
    <section
      id="materiaux"
      class="mx-auto max-w-(--ui-container) scroll-mt-6 px-4 pt-14 sm:px-8 sm:pt-22"
    >
      <h2 class="mb-5 sm:mb-7 text-[28px] sm:text-[40px]">
        Les matériaux
      </h2>
      <div class="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        <div
          v-for="material in materials"
          :key="material.name"
          class="rounded-md border border-default bg-default px-4 py-3.5 sm:px-5.5 sm:py-5"
        >
          <h3 class="text-[22px] sm:text-[28px]">
            {{ material.name }}
          </h3>
          <p class="mt-1 text-[15px] font-semibold text-(--ui-color-primary-700)">
            {{ material.sub }}
          </p>
          <p class="mt-2 text-[15px] text-muted">
            {{ material.desc }}
          </p>
        </div>
      </div>
    </section>

    <!-- Appel au sur mesure -->
    <section class="mx-auto max-w-(--ui-container) px-4 pt-14 pb-14 sm:px-8 sm:pt-22 sm:pb-24">
      <div class="flex flex-wrap items-center justify-between gap-6 rounded-md bg-inverted p-6 sm:gap-8 text-inverted sm:p-12">
        <div class="sm:flex-[1_1_480px]">
          <h2 class="text-[28px] sm:text-[40px]">
            Une pièce introuvable ?
          </h2>
          <p class="mt-2.5 max-w-[52ch] text-(--ui-color-neutral-300)">
            Envoyez votre fichier ou décrivez votre idée. Nous vous répondons avec un prix et un délai sous 48 heures ouvrables.
          </p>
        </div>
        <UButton
          to="/sur-mesure"
          label="Demander un devis"
          size="xl"
          class="w-full justify-center px-6.5 py-3.5 font-display text-lg font-bold sm:w-auto sm:text-xl"
        />
      </div>
    </section>
  </div>
</template>
