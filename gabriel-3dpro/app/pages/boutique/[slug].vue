<script setup lang="ts">
import type { ProductColor } from '#shared/types/catalog'

const route = useRoute()
const cart = useCart()
const slug = route.params.slug as string

const { data, error } = await useFetch(`/api/products/${slug}`)

if (error.value || !data.value) {
  throw createError({ statusCode: 404, statusMessage: 'Produit introuvable', fatal: true })
}
const product = data.value

const { data: allProducts } = await useFetch('/api/products', { default: () => [] })

const url = useRequestURL()
const shareImage = product.images[0] ? new URL(product.images[0].src, url.origin).href : undefined
useSeoMeta({
  title: product.name,
  description: product.description,
  ogTitle: product.name,
  ogDescription: product.description,
  ogImage: shareImage
})

// undefined si le produit n'a pas de coloris au choix (ex. pièce en plusieurs couleurs)
const color = ref(product.colors.find(c => c.available) ?? product.colors[0])
const quantity = ref(1)

// Vue affichée : une photo (index) ou l'aperçu 3D ; la photo principale d'abord s'il y en a
// La vue 3D n'apparaît que si Gabriel a fourni le fichier 3D du produit
const has3d = ref(!!product.model)
const view = ref<number | '3d'>(product.images.length || !has3d.value ? 0 : '3d')
const currentImage = computed(() => view.value === '3d' ? undefined : product.images[view.value])
const added = ref(0)

const unavailable = computed(() => product.colors.filter(c => !c.available).map(c => c.name))
const others = computed(() => allProducts.value.filter(p => p.slug !== product.slug).slice(0, 4))

// Modèle illisible ou 3D indisponible sur l'appareil : retour à la photo principale
function on3dFailed() {
  has3d.value = false
  view.value = 0
}

function selectColor(c: ProductColor) {
  if (!c.available) return
  color.value = c
  added.value = 0
  // Les photos ne montrent qu'un coloris : on passe sur la vue 3D pour voir celui choisi
  if (has3d.value) view.value = '3d'
}

const cartFull = ref(false)

function addToCart() {
  cartFull.value = !cart.add(product.slug, color.value?.name ?? null, quantity.value)
  added.value = cartFull.value ? 0 : quantity.value
}
</script>

<template>
  <div
    v-if="product"
    class="mx-auto max-w-(--ui-container) px-4 pt-4 pb-14 sm:px-8 sm:pt-6 sm:pb-24"
  >
    <UBreadcrumb
      class="mb-4 sm:mb-6"
      :items="[
        { label: 'Accueil', to: '/' },
        { label: 'Boutique', to: '/boutique' },
        { label: product.name }
      ]"
    />

    <div class="flex flex-wrap items-start gap-6 lg:gap-14">
      <!-- Galerie : photos de Gabriel + aperçu 3D qu'on fait tourner, dans le coloris choisi -->
      <div class="min-w-0 basis-full sm:flex-[1_1_480px]">
        <img
          v-if="currentImage"
          :src="currentImage.src"
          :alt="`${product.name}, photo principale`"
          class="aspect-square w-full rounded-md bg-elevated object-cover"
        >
        <div
          v-else-if="!has3d"
          class="print-layers flex aspect-square w-full items-center justify-center rounded-md bg-elevated text-muted"
        >
          Photo à venir
        </div>
        <PrintedModel
          v-else
          :shape="product.shape"
          :src="product.model"
          :color="color?.hex"
          :finish="product.finishKey"
          :print="false"
          :label="color ? `${product.name} en 3D, coloris ${color.name}` : `${product.name} en 3D`"
          class="aspect-square w-full rounded-md bg-elevated"
          @failed="on3dFailed"
        />

        <div
          v-if="product.images.length + (has3d ? 1 : 0) > 1"
          class="mt-3 flex flex-wrap gap-2.5"
          role="group"
          aria-label="Choisir la vue"
        >
          <button
            v-for="(image, i) in product.images"
            :key="image.src"
            type="button"
            :aria-label="`Photo ${i + 1}`"
            :aria-pressed="view === i"
            class="size-18 sm:size-21 overflow-hidden rounded-sm border-2 bg-elevated"
            :class="view === i ? 'border-primary' : 'border-transparent'"
            @click="view = i"
          >
            <img
              :src="image.thumb"
              alt=""
              class="size-full object-cover"
            >
          </button>
          <button
            v-if="has3d"
            type="button"
            aria-label="Vue 3D"
            :aria-pressed="view === '3d'"
            class="flex size-18 sm:size-21 flex-col items-center justify-center gap-1 rounded-sm border-2 bg-inverted text-xs font-semibold text-inverted"
            :class="view === '3d' ? 'border-primary' : 'border-transparent'"
            @click="view = '3d'"
          >
            <UIcon
              name="i-lucide-rotate-3d"
              class="size-6 text-primary"
            />
            Vue 3D
          </button>
        </div>

        <p
          v-if="view === '3d'"
          class="mt-2.5 flex items-center gap-2 text-sm text-muted"
        >
          <UIcon
            name="i-lucide-rotate-3d"
            class="size-4"
          />
          Glissez pour faire tourner la pièce.
        </p>
      </div>

      <div class="min-w-0 basis-full sm:flex-[1_1_420px]">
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

        <h1 class="mt-2 text-[32px] wrap-break-word sm:mt-3.5 sm:text-[52px]">
          {{ product.name }}
        </h1>
        <p class="mt-3 font-display text-[28px]/none sm:mt-4 sm:text-[38px]/none font-bold">
          {{ formatPrice(product.price) }}
          <span
            v-if="product.priceNote"
            class="font-sans text-base font-normal text-muted"
          >{{ product.priceNote }}</span>
        </p>
        <p class="mt-3.5 max-w-[56ch]">
          {{ product.description }}
        </p>
        <p
          v-if="product.material"
          class="mt-2 text-sm text-muted"
        >
          Matériau : {{ [product.material, product.finish].filter(Boolean).join(', ') }}
        </p>

        <div class="mt-5 rounded-md border border-default bg-default p-4 sm:mt-7 sm:p-6">
          <p
            v-if="color"
            class="font-semibold"
          >
            Coloris : <span class="font-medium">{{ color.name }}</span>
          </p>
          <div
            v-if="color"
            class="mt-2.5 flex flex-wrap gap-2"
            role="radiogroup"
            aria-label="Coloris"
          >
            <button
              v-for="c in product.colors"
              :key="c.name"
              type="button"
              role="radio"
              :aria-checked="c.name === color?.name"
              :aria-label="c.available ? c.name : `${c.name} (épuisé)`"
              :disabled="!c.available"
              class="size-11 rounded-full border-2 bg-default p-0.75 disabled:cursor-not-allowed disabled:opacity-35"
              :class="c.name === color?.name ? 'border-primary' : 'border-transparent'"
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

          <p
            class="font-semibold"
            :class="color ? 'mt-5.5' : ''"
          >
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
              class="font-display sm:flex-[1_1_220px] text-[21px] font-bold"
              @click="addToCart"
            />
          </div>
          <UAlert
            v-if="added"
            role="status"
            color="success"
            variant="subtle"
            icon="i-lucide-check"
            :title="`${added} × ${product.name}${color ? ` (${color.name})` : ''} ajouté au panier.`"
            :actions="[{ label: 'Voir le panier', to: '/panier', color: 'success', variant: 'outline' }]"
            orientation="horizontal"
            class="mt-3.5"
          />
          <UAlert
            v-if="cartFull"
            role="status"
            color="warning"
            variant="subtle"
            icon="i-lucide-circle-alert"
            title="Votre panier est plein (30 articles différents). Passez commande ou retirez un article."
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
              TWINT ou facture : Gabriel vous envoie les informations de paiement après la commande.
            </dd>
          </div>
        </dl>
      </div>
    </div>

    <h2 class="mt-14 mb-5 sm:mt-22 sm:mb-6 text-[28px] sm:text-4xl">
      Autres produits
    </h2>
    <div class="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(270px,1fr))] sm:gap-6">
      <ProductCard
        v-for="p in others"
        :key="p.slug"
        :product="p"
      />
    </div>
  </div>
</template>
