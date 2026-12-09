<script setup lang="ts">
import type { Product } from '~/data/products'

defineProps<{ product: Product }>()
</script>

<template>
  <NuxtLink
    :to="`/boutique/${product.slug}`"
    class="group flex flex-col overflow-hidden rounded-md border border-default bg-default text-highlighted transition hover:border-accented hover:shadow-md"
  >
    <!-- Emplacement photo (les vraies photos de Gabriel viendront ici) -->
    <div
      class="print-layers relative flex aspect-square items-center justify-center bg-elevated text-sm text-muted"
      :class="product.inStock ? '' : 'opacity-55'"
    >
      Photo à venir
      <UBadge
        v-if="product.oldPrice"
        :label="`–${Math.round((1 - product.price / product.oldPrice) * 100)} %`"
        color="error"
        class="absolute top-3 left-3"
      />
      <UBadge
        v-else-if="product.isNew"
        label="Nouveau"
        color="success"
        class="absolute top-3 left-3"
      />
      <UBadge
        v-if="!product.inStock"
        label="Épuisé"
        color="neutral"
        variant="outline"
        class="absolute top-3 right-3 bg-default"
      />
    </div>

    <div class="flex flex-1 flex-col px-4.5 pt-4 pb-4.5">
      <span class="font-display text-[23px]/tight font-bold group-hover:text-primary">{{ product.name }}</span>
      <span class="mt-0.5 text-[15px] text-muted">{{ product.material }}, {{ product.finish }}</span>

      <div
        class="mt-3 flex gap-1.5"
        aria-label="Coloris disponibles"
      >
        <span
          v-for="color in product.colors"
          :key="color.name"
          :title="color.name"
          class="size-4 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/20%)]"
          :style="{ backgroundColor: color.hex }"
        />
      </div>

      <div class="mt-auto flex items-baseline gap-2 pt-3.5">
        <span class="font-display text-2xl font-bold">{{ formatPrice(product.price) }}</span>
        <span
          v-if="product.oldPrice"
          class="text-sm text-muted"
        >au lieu de {{ formatPrice(product.oldPrice).replace('CHF ', '') }}</span>
        <span
          v-else-if="product.priceNote"
          class="text-sm text-muted"
        >{{ product.priceNote }}</span>
      </div>
    </div>
  </NuxtLink>
</template>
