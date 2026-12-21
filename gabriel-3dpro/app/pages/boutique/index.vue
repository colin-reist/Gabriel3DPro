<script setup lang="ts">
useSeoMeta({ title: 'Boutique' })

const { data: products } = await useFetch('/api/products', { default: () => [] })

// Filtres de matériau construits à partir des produits réellement en vente
const materialFilters = computed(() => [...new Set(products.value.map(p => p.material).filter(Boolean))])

const search = ref('')
const material = ref<string | null>(null)
const onlyInStock = ref(false)

const filtered = computed(() => {
  const query = search.value.trim().toLowerCase()
  return products.value.filter(p =>
    (!query || p.name.toLowerCase().includes(query))
    && (!material.value || p.material === material.value)
    && (!onlyInStock.value || p.inStock)
  )
})
</script>

<template>
  <div class="mx-auto max-w-(--ui-container) px-4 pt-14 pb-24 sm:px-8">
    <h1 class="text-6xl">
      Boutique
    </h1>
    <p class="mt-3 max-w-[58ch] text-[19px] text-muted">
      Des objets imprimés en 3D, prêts à commander. Chaque pièce est imprimée à la commande, dans le coloris de votre choix.
    </p>

    <div class="mt-9 mb-7 flex flex-wrap items-center gap-x-6 gap-y-3">
      <UInput
        v-model="search"
        icon="i-lucide-search"
        placeholder="Rechercher un produit"
        aria-label="Rechercher un produit"
        size="xl"
        class="w-full max-w-85 flex-[1_1_260px]"
      />

      <div
        class="flex flex-wrap gap-1.5"
        role="group"
        aria-label="Filtrer par matériau"
      >
        <UButton
          label="Tous"
          :color="material === null ? 'neutral' : 'neutral'"
          :variant="material === null ? 'solid' : 'outline'"
          :aria-pressed="material === null"
          size="lg"
          class="rounded-full px-4"
          @click="material = null"
        />
        <UButton
          v-for="m in materialFilters"
          :key="m"
          :label="m"
          color="neutral"
          :variant="material === m ? 'solid' : 'outline'"
          :aria-pressed="material === m"
          size="lg"
          class="rounded-full px-4"
          @click="material = m"
        />
      </div>

      <UCheckbox
        v-model="onlyInStock"
        label="Disponibles uniquement"
      />

      <span class="ml-auto text-[15px] text-muted">
        {{ filtered.length }} produit{{ filtered.length > 1 ? 's' : '' }}
      </span>
    </div>

    <div
      v-if="filtered.length"
      class="grid grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-6"
    >
      <ProductCard
        v-for="product in filtered"
        :key="product.slug"
        :product="product"
      />
    </div>
    <p
      v-else
      class="py-16 text-center text-muted"
    >
      Aucun produit ne correspond à votre recherche.
    </p>

    <div class="mt-14 flex flex-wrap items-center justify-between gap-5 rounded-md border border-dashed border-accented px-8 py-7">
      <div>
        <h2 class="text-[28px]">
          Vous ne trouvez pas ce qu'il vous faut ?
        </h2>
        <p class="mt-1 text-muted">
          Gabriel peut imprimer une pièce sur mesure, à partir de votre fichier ou de votre idée.
        </p>
      </div>
      <UButton
        to="/sur-mesure"
        label="Demander un devis"
        color="neutral"
        size="xl"
        class="font-display text-[19px] font-bold"
      />
    </div>
  </div>
</template>
