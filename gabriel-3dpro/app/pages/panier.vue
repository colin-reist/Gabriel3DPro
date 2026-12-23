<script setup lang="ts">
import { MAX_QUANTITY } from '#shared/schemas/order'

useSeoMeta({ title: 'Panier', robots: 'noindex' })

const cart = useCart()

// Prix et disponibilité recalculés par le serveur à chaque changement du panier
const { data: quote, status } = await useFetch('/api/cart/quote', {
  method: 'POST',
  body: computed(() => ({ lines: cart.lines.value })),
  watch: [cart.lines]
})

const lines = computed(() => quote.value?.lines ?? [])
const cheapest = computed(() => {
  const prices = (quote.value?.options ?? []).filter(o => o.mode !== 'pickup' && o.price !== null).map(o => o.price!)
  return prices.length ? Math.min(...prices) : null
})
// Les lignes du devis suivent l'ordre du panier ; on vérifie quand même la correspondance
// au cas où le panier a changé pendant le recalcul
function cartIndex(slug: string, i: number) {
  return cart.lines.value[i]?.slug === slug ? i : cart.lines.value.findIndex(l => l.slug === slug)
}

// Le seul blocage possible ici vient des articles (les frais dépendent de la destination, choisie ensuite)
const lineProblems = computed(() => lines.value.filter(l => l.problem).length)
</script>

<template>
  <div class="mx-auto max-w-(--ui-container) px-4 pt-8 pb-14 sm:pt-14 sm:pb-24 sm:px-8">
    <h1 class="text-4xl sm:text-6xl">
      Panier
    </h1>

    <div
      v-if="!cart.lines.value.length"
      class="mt-8 flex flex-col items-start gap-5"
    >
      <p class="text-[17px] sm:text-[19px] text-muted">
        Votre panier est vide.
      </p>
      <UButton
        to="/boutique"
        label="Voir la boutique"
        size="xl"
        class="font-display text-[21px] font-bold"
      />
    </div>

    <div
      v-else
      class="mt-6 grid items-start gap-5 sm:mt-9 lg:gap-10 lg:grid-cols-[1fr_380px]"
    >
      <ul class="flex flex-col divide-y divide-default rounded-md border border-default bg-default">
        <li
          v-for="(line, i) in lines"
          :key="`${line.slug}-${line.color?.name}`"
          class="flex items-start gap-3 p-3 sm:items-center sm:gap-4 sm:p-4"
        >
          <NuxtLink
            :to="`/boutique/${line.slug}`"
            class="print-layers flex size-16 shrink-0 sm:size-22 items-center justify-center overflow-hidden rounded-sm bg-elevated text-xs text-muted"
          >
            <img
              v-if="line.thumb"
              :src="line.thumb"
              :alt="line.name"
              class="size-full object-cover"
            >
            <span v-else>Photo à venir</span>
          </NuxtLink>

          <div class="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <div class="min-w-0 flex-1">
              <NuxtLink
                :to="`/boutique/${line.slug}`"
                class="font-display text-lg/tight sm:text-[22px]/tight font-bold text-highlighted hover:text-primary"
              >
                {{ line.name }}
              </NuxtLink>
              <p
                v-if="line.color"
                class="mt-1 flex items-center gap-2 text-sm text-muted"
              >
                <span
                  class="size-3.5 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/20%)]"
                  :style="{ backgroundColor: line.color.hex }"
                />
                {{ line.color.name }}
              </p>
              <p class="mt-1 text-sm text-muted">
                {{ formatPrice(line.unitPrice) }} / pièce
              </p>
              <p
                v-if="line.problem"
                class="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-error"
              >
                <UIcon
                  name="i-lucide-circle-alert"
                  class="size-4"
                />
                {{ line.problem }}, retirez-le pour commander.
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
              <UInputNumber
                :model-value="line.quantity"
                :min="1"
                :max="MAX_QUANTITY"
                :disabled="!!line.problem"
                class="w-28 sm:w-32"
                :aria-label="`Quantité de ${line.name}`"
                @update:model-value="(q) => q && cart.setQuantity(cartIndex(line.slug, i), q)"
              />

              <p class="ml-auto text-right font-semibold whitespace-nowrap sm:w-24">
                {{ line.problem ? '–' : formatPrice(line.total) }}
              </p>

              <UButton
                icon="i-lucide-trash-2"
                color="neutral"
                variant="ghost"
                :aria-label="`Retirer ${line.name} du panier`"
                @click="cart.remove(cartIndex(line.slug, i))"
              />
            </div>
          </div>
        </li>
      </ul>

      <aside class="flex flex-col gap-4 rounded-md border border-default bg-default p-4 sm:p-6 lg:sticky lg:top-6">
        <h2 class="text-[28px]">
          Résumé
        </h2>
        <dl class="flex flex-col gap-2">
          <div class="flex justify-between">
            <dt>Sous-total</dt>
            <dd class="font-semibold">
              {{ formatPrice(quote?.subtotal ?? 0) }}
            </dd>
          </div>
          <div class="flex justify-between text-muted">
            <dt>Livraison</dt>
            <dd>{{ cheapest !== null ? `dès ${formatPrice(cheapest)} en Suisse` : 'à l\'étape suivante' }}</dd>
          </div>
        </dl>
        <p class="text-sm text-muted">
          Frais de port calculés à l'étape suivante selon le service et le pays. Retrait sur place gratuit.
        </p>

        <UButton
          to="/commande"
          label="Commander"
          size="xl"
          block
          :disabled="lineProblems > 0 || status === 'pending'"
          class="font-display text-[21px] font-bold"
        />
        <UButton
          to="/boutique"
          label="Continuer mes achats"
          color="neutral"
          variant="ghost"
          block
        />
      </aside>
    </div>
  </div>
</template>
