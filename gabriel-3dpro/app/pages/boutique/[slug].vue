<script setup lang="ts">
import { products } from '~/data/products'

const route = useRoute()
const cart = useCart()

const product = products.find(p => p.slug === route.params.slug)

if (!product) {
  throw createError({ statusCode: 404, statusMessage: 'Produit introuvable', fatal: true })
}

useSeoMeta({ title: product.name, description: product.description })

const color = ref(product.colors.find(c => c.available) ?? product.colors[0]!)
const quantity = ref(1)
const added = ref(0)

// Rendu 3D selon la finition du produit
const finish = product.finish.includes('lissée') ? 'lissee' : product.finish.includes('sablée') ? 'sablee' : 'standard'

const unavailable = computed(() => product.colors.filter(c => !c.available).map(c => c.name))
const others = products.filter(p => p.slug !== product.slug).slice(0, 3)

function selectColor(c: typeof color.value) {
  if (!c.available) return
  color.value = c
  added.value = 0
}

function addToCart() {
  cart.add(quantity.value)
  added.value = quantity.value
}
</script>

<template>
  <div
    v-if="product"
    class="mx-auto max-w-(--ui-container) px-4 pt-6 pb-24 sm:px-8"
  >
    <UBreadcrumb
      class="mb-6"
      :items="[
        { label: 'Accueil', to: '/' },
        { label: 'Boutique', to: '/boutique' },
        { label: product.name }
      ]"
    />

    <div class="flex flex-wrap items-start gap-14">
      <!-- Pièce en 3D : s'imprime puis se fait tourner, dans le coloris choisi -->
      <div class="min-w-0 flex-[1_1_480px]">
        <PrintedModel
          :shape="product.shape"
          :src="product.model"
          :color="color.hex"
          :finish="finish"
          :label="`${product.name} en 3D, coloris ${color.name}`"
          class="aspect-square w-full rounded-md bg-elevated"
        />
        <p class="mt-2.5 flex items-center gap-2 text-sm text-muted">
          <UIcon
            name="i-lucide-rotate-3d"
            class="size-4"
          />
          Glissez pour faire tourner la pièce. Aperçu indicatif, les photos réelles suivront.
        </p>
      </div>

      <div class="min-w-0 flex-[1_1_420px]">
        <UBadge
          v-if="product.oldPrice"
          :label="`–${Math.round((1 - product.price / product.oldPrice) * 100)} %`"
          color="error"
        />
        <UBadge
          v-else-if="product.isNew"
          label="Nouveau"
          color="success"
        />

        <h1 class="mt-3.5 text-[52px]">
          {{ product.name }}
        </h1>
        <p class="mt-1.5 text-muted">
          {{ product.material }}, {{ product.finish }}
        </p>
        <p class="mt-4 font-display text-[38px]/none font-bold">
          {{ formatPrice(product.price) }}
          <span
            v-if="product.priceNote"
            class="font-sans text-base font-normal text-muted"
          >{{ product.priceNote }}</span>
        </p>
        <p class="mt-4.5 max-w-[56ch]">
          {{ product.description }}
        </p>

        <div class="mt-7 rounded-md border border-default bg-default p-6">
          <p class="font-semibold">
            Coloris : <span class="font-medium">{{ color.name }}</span>
          </p>
          <div
            class="mt-2.5 flex flex-wrap gap-2"
            role="radiogroup"
            aria-label="Coloris"
          >
            <button
              v-for="c in product.colors"
              :key="c.name"
              type="button"
              role="radio"
              :aria-checked="c.name === color.name"
              :aria-label="c.available ? c.name : `${c.name} (épuisé)`"
              :disabled="!c.available"
              class="size-11 rounded-full border-2 bg-default p-0.75 disabled:cursor-not-allowed disabled:opacity-35"
              :class="c.name === color.name ? 'border-primary' : 'border-transparent'"
              @click="selectColor(c)"
            >
              <span
                class="block size-full rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/20%)]"
                :style="{ backgroundColor: c.hex }"
              />
            </button>
          </div>
          <p
            v-if="unavailable.length"
            class="mt-2 text-sm text-muted"
          >
            {{ unavailable.join(', ') }} : épuisé pour le moment.
          </p>

          <p class="mt-5.5 font-semibold">
            Quantité
          </p>
          <div class="mt-2 flex flex-wrap items-stretch gap-3">
            <UInputNumber
              v-model="quantity"
              :min="1"
              :max="20"
              size="xl"
              class="w-36"
              :disabled="!product.inStock"
            />
            <UButton
              :label="product.inStock ? 'Ajouter au panier' : 'Épuisé'"
              :disabled="!product.inStock"
              size="xl"
              block
              class="flex-[1_1_220px] font-display text-[21px] font-bold"
              @click="addToCart"
            />
          </div>
          <UAlert
            v-if="added"
            role="status"
            color="success"
            variant="subtle"
            icon="i-lucide-check"
            :title="`${added} × ${product.name} (${color.name}) ajouté au panier.`"
            class="mt-3.5"
          />
        </div>

        <dl class="mt-6 grid gap-3.5 text-[15px]">
          <div>
            <dt class="font-semibold">
              Fabrication
            </dt>
            <dd class="mt-0.5 text-muted">
              Imprimé à la commande, en quelques jours selon la file d'attente.
            </dd>
          </div>
          <div>
            <dt class="font-semibold">
              Livraison
            </dt>
            <dd class="mt-0.5 text-muted">
              Suisse : PostPac Economy ou Priority, frais calculés au panier. Étranger : douane et frais à la charge du destinataire. Retrait sur place gratuit.
            </dd>
          </div>
          <div>
            <dt class="font-semibold">
              Paiement
            </dt>
            <dd class="mt-0.5 text-muted">
              TWINT, carte, Apple Pay, Google Pay.
            </dd>
          </div>
        </dl>
      </div>
    </div>

    <h2 class="mt-22 mb-6 text-4xl">
      Autres produits
    </h2>
    <div class="grid grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-6">
      <ProductCard
        v-for="p in others"
        :key="p.slug"
        :product="p"
      />
    </div>
  </div>
</template>
