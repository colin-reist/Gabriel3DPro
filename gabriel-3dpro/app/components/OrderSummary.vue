<script setup lang="ts">
import type { Quote } from '~~/server/utils/cart'

// Récapitulatif de la commande : à côté du formulaire sur ordinateur, juste avant le bouton sur téléphone
const props = defineProps<{ quote?: Quote | null }>()

const delivery = computed(() => props.quote?.options.find(o => o.mode === props.quote?.mode)?.label ?? 'Livraison')
const amount = (value: number | null | undefined) => typeof value === 'number' ? formatPrice(value) : '–'
</script>

<template>
  <div class="flex flex-col gap-4 rounded-md border border-default bg-default p-4 sm:p-6">
    <h2 class="text-[22px] sm:text-[28px]">
      Récapitulatif
    </h2>
    <ul class="flex flex-col gap-3">
      <li
        v-for="line in quote?.lines ?? []"
        :key="`${line.slug}-${line.color?.name}`"
        class="flex gap-3 text-sm"
      >
        <span class="font-semibold">{{ line.quantity }} ×</span>
        <span class="flex-1">
          {{ line.name }}<template v-if="line.color">, {{ line.color.name.toLowerCase() }}</template>
          <span
            v-if="line.problem"
            class="block text-error"
          >{{ line.problem }}</span>
        </span>
        <span class="whitespace-nowrap">{{ line.problem ? '–' : formatPrice(line.total) }}</span>
      </li>
    </ul>
    <USeparator />
    <dl class="flex flex-col gap-2">
      <div class="flex justify-between">
        <dt>Sous-total</dt>
        <dd>{{ formatPrice(quote?.subtotal ?? 0) }}</dd>
      </div>
      <div class="flex justify-between">
        <dt>{{ delivery }}</dt>
        <dd>{{ quote?.shipping === 0 ? 'Gratuit' : amount(quote?.shipping) }}</dd>
      </div>
      <div class="flex justify-between font-display text-[22px] font-bold sm:text-[26px]">
        <dt>Total</dt>
        <dd>{{ amount(quote?.total) }}</dd>
      </div>
    </dl>
    <p class="text-xs text-muted">
      Prix en francs suisses. Imprimé à la commande, expédié en quelques jours.
    </p>
    <ul
      v-if="quote?.problems.length"
      class="flex flex-col gap-1 text-sm font-medium text-error"
    >
      <li
        v-for="problem in quote.problems"
        :key="problem"
      >
        {{ problem }}
      </li>
    </ul>
  </div>
</template>
