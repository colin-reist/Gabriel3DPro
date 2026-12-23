<script setup lang="ts">
import type { Product } from '#shared/types/catalog'

defineProps<{ product: Product }>()
</script>

<template>
  <NuxtLink
    :to="`/boutique/${product.slug}`"
    class="group flex flex-col overflow-hidden rounded-md border border-default bg-default text-highlighted transition hover:border-accented hover:shadow-md"
  >
    <div
      class="print-layers relative flex aspect-square items-center justify-center overflow-hidden bg-elevated text-sm text-muted"
      :class="product.inStock ? '' : 'opacity-55'"
    >
      <img
        v-if="product.images[0]"
        :src="product.images[0].thumb"
        :alt="product.name"
        loading="lazy"
        class="size-full object-cover transition duration-300 group-hover:scale-105"
      >
      <span v-else>Photo à venir</span>
      <UBadge
        v-if="product.oldPrice"
        :label="`–${Math.round((1 - product.price / product.oldPrice) * 100)} %`"
        color="error"
        class="absolute top-2 left-2 sm:top-3 sm:left-3"
      />
      <UBadge
        v-else-if="product.isNew"
        label="Nouveau"
        color="success"
        class="absolute top-2 left-2 sm:top-3 sm:left-3"
      />
      <UBadge
        v-if="!product.inStock"
        label="Épuisé"
        color="neutral"
        variant="outline"
        class="absolute top-2 right-2 sm:top-3 sm:right-3 bg-default"
      />
    </div>

    <div class="flex flex-1 flex-col px-3 pt-3 pb-3.5 sm:px-4.5 sm:pt-4 sm:pb-4.5">
      <span class="font-display text-[17px]/tight wrap-break-word hyphens-auto sm:text-[23px]/tight font-bold group-hover:text-primary">{{ product.name }}</span>

      <div
        class="mt-2 flex flex-wrap gap-1.5 sm:mt-3"
        aria-label="Coloris disponibles"
      >
        <span
          v-for="color in product.colors"
          :key="color.name"
          :title="color.name"
          class="size-3.5 rounded-full sm:size-4 shadow-[inset_0_0_0_1px_rgb(0_0_0/20%)]"
          :style="{ backgroundColor: color.hex }"
        />
      </div>

      <div class="mt-auto flex flex-wrap items-baseline gap-x-2 pt-2.5 sm:pt-3.5">
        <span class="font-display text-lg font-bold sm:text-2xl">{{ formatPrice(product.price) }}</span>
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
