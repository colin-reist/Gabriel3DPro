<script setup lang="ts">
useSeoMeta({ title: 'Impression 3D en Suisse' })

const { data: products } = await useFetch('/api/products')
const { data: materials } = await useFetch('/api/materials')

// Les 4 premiers produits dans l'ordre choisi par Gabriel
const featured = computed(() => (products.value ?? []).filter(p => p.inStock).slice(0, 4))

const steps = [
  { title: 'Choisissez', text: 'Un objet de la boutique, ou votre propre fichier (STL, STEP, 3MF…) pour une pièce sur mesure.' },
  { title: 'Payez', text: 'TWINT ou facture pour la boutique. Pour le sur mesure, un devis puis une facture QR.' },
  { title: 'Recevez', text: 'Par la Poste en Suisse et à l\'étranger, ou à retirer sur place, sans frais.' }
]

const finishes = [
  { key: 'standard', title: 'Standard', text: 'Les couches restent visibles. Pour les prototypes et les pièces fonctionnelles.' },
  { key: 'lissee', title: 'Lissée', text: 'Lissage chimique : surface brillante, la pièce devient étanche. Uniquement en ABS ou ASA.' },
  { key: 'sablee', title: 'Sablée', text: 'Rendu mat et légèrement rugueux, qui cache les lignes de couche. Uniquement en ABS ou ASA.' }
] as const
</script>

<template>
  <div>
    <!-- Bannière : titre « imprimé » + pièce 3D qui s'imprime -->
    <section class="bg-inverted text-inverted">
      <div class="mx-auto grid max-w-(--ui-container) items-end gap-12 px-4 pt-16 pb-12 sm:px-8 lg:grid-cols-[1fr_420px] lg:pt-22 lg:pb-16">
        <div>
          <PrintedTitle
            text="Des objets imprimés en 3D, couche après couche."
            class="max-w-[13ch] text-5xl sm:text-6xl lg:text-[76px]"
          />
          <p class="mt-6 max-w-[46ch] text-lg text-(--ui-color-neutral-300) sm:text-xl">
            Des pièces prêtes à commander, ou fabriquées sur mesure à partir de votre fichier.
            Imprimées par Gabriel en Suisse, envoyées par la Poste ou à retirer sur place.
          </p>
          <div class="mt-9 flex flex-wrap gap-3">
            <UButton
              to="/boutique"
              label="Voir la boutique"
              size="xl"
              class="px-6.5 py-3.5 font-display text-xl font-bold"
            />
            <UButton
              to="/sur-mesure"
              label="Demander un devis"
              size="xl"
              variant="outline"
              color="neutral"
              class="bg-transparent px-6 py-3 font-display text-xl font-bold text-inverted ring-2 ring-(--ui-text-inverted) hover:bg-(--ui-color-neutral-800)"
            />
          </div>
        </div>

        <figure>
          <PrintedModel
            shape="vase"
            color="#F2F0EB"
            label="Vase en cours d'impression, qu'on peut faire tourner"
            class="aspect-4/5 w-full"
          />
          <figcaption class="mt-2.5 text-sm text-(--ui-color-neutral-400)">
            Glissez pour faire tourner la pièce.
          </figcaption>
        </figure>
      </div>
      <div class="print-bed h-4.5" />
    </section>

    <!-- Comment ça marche -->
    <section class="mx-auto max-w-(--ui-container) px-4 pt-18 sm:px-8">
      <h2 class="mb-7 text-[40px]">
        Comment ça marche
      </h2>
      <ol class="grid sm:grid-cols-3">
        <li
          v-for="(step, i) in steps"
          :key="step.title"
          class="border-t-2 border-t-(--ui-text-highlighted) py-6 sm:px-7 sm:first:pl-0"
          :class="i > 0 ? 'sm:border-l sm:border-l-default' : ''"
        >
          <span class="font-display text-5xl/none font-extrabold text-primary">{{ i + 1 }}</span>
          <h3 class="mt-2.5 text-[26px]">
            {{ step.title }}
          </h3>
          <p class="mt-1.5 text-muted">
            {{ step.text }}
          </p>
        </li>
      </ol>
    </section>

    <!-- Dans la boutique -->
    <section class="mx-auto max-w-(--ui-container) px-4 pt-20 sm:px-8">
      <div class="mb-7 flex flex-wrap items-end justify-between gap-4">
        <h2 class="text-[40px]">
          Dans la boutique
        </h2>
        <NuxtLink
          to="/boutique"
          class="font-display text-xl font-bold text-highlighted underline decoration-primary decoration-2 underline-offset-5"
        >
          Voir tous les produits
        </NuxtLink>
      </div>
      <div class="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">
        <ProductCard
          v-for="product in featured"
          :key="product.slug"
          :product="product"
        />
      </div>
    </section>

    <!-- Finitions : la même pièce en 3D, avec trois rendus -->
    <section class="mx-auto max-w-(--ui-container) px-4 pt-22 sm:px-8">
      <h2 class="text-[40px]">
        Une même pièce, trois finitions
      </h2>
      <p class="mt-2.5 max-w-[60ch] text-muted">
        La finition change l'aspect et l'usage. Faites tourner les pièces pour voir la différence.
      </p>
      <div class="mt-8 grid gap-6 sm:grid-cols-3">
        <figure
          v-for="finish in finishes"
          :key="finish.key"
        >
          <PrintedModel
            shape="pot"
            color="#2C3036"
            :finish="finish.key"
            :print="false"
            :label="`Pièce en finition ${finish.title.toLowerCase()}`"
            class="aspect-4/5 w-full rounded-md bg-elevated"
          />
          <h3 class="mt-4 text-[26px]">
            {{ finish.title }}
          </h3>
          <p class="mt-1 text-muted">
            {{ finish.text }}
          </p>
        </figure>
      </div>
    </section>

    <!-- Matériaux -->
    <section
      id="materiaux"
      class="mx-auto max-w-(--ui-container) scroll-mt-6 px-4 pt-22 sm:px-8"
    >
      <h2 class="mb-7 text-[40px]">
        Les matériaux
      </h2>
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="material in materials"
          :key="material.name"
          class="rounded-md border border-default bg-default px-5.5 py-5"
        >
          <h3 class="text-[28px]">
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
    <section class="mx-auto max-w-(--ui-container) px-4 pt-22 pb-24 sm:px-8">
      <div class="flex flex-wrap items-center justify-between gap-8 rounded-md bg-inverted p-8 text-inverted sm:p-12">
        <div class="flex-[1_1_480px]">
          <h2 class="text-[40px]">
            Une pièce introuvable ?
          </h2>
          <p class="mt-2.5 max-w-[52ch] text-(--ui-color-neutral-300)">
            Envoyez votre fichier ou décrivez votre idée. Gabriel vous répond avec un prix et un délai sous 48 heures ouvrables.
          </p>
        </div>
        <UButton
          to="/sur-mesure"
          label="Demander un devis"
          size="xl"
          class="px-6.5 py-3.5 font-display text-xl font-bold"
        />
      </div>
    </section>
  </div>
</template>
