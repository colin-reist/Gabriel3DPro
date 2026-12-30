<script setup lang="ts">
import { phoneLink } from '#shared/schemas/settings'

const shop = await useShop()

const links = [
  { label: 'Contact', to: '/contact' },
  { label: 'Livraison et retrait', to: '/livraison' },
  { label: 'Conditions générales de vente', to: '/cgv' },
  { label: 'Mentions légales', to: '/mentions-legales' },
  { label: 'Protection des données', to: '/protection-des-donnees' }
]
</script>

<template>
  <footer class="bg-inverted text-(--ui-color-neutral-300)">
    <div class="print-bed h-2" />
    <div class="mx-auto grid max-w-(--ui-container) gap-6 px-4 pt-8 pb-4 sm:gap-8 sm:pt-12 sm:pb-6 sm:grid-cols-3 sm:px-8">
      <div>
        <p class="font-display text-[22px] font-extrabold sm:text-[26px] text-inverted">
          Gabriel Ferrara 3DPro
        </p>
        <p class="mt-1.5 max-w-[34ch]">
          Impression 3D dans le Jura, en Suisse : objets prêts à commander et pièces sur mesure.
        </p>
      </div>
      <div>
        <p class="mb-2 font-semibold text-inverted">
          Contact
        </p>
        <p>
          <a
            :href="`mailto:${shop.email}`"
            class="inline-block py-2 text-inverted underline sm:py-0"
          >{{ shop.email }}</a>
        </p>
        <p v-if="shop.address">
          {{ shop.address }}, Suisse
        </p>
        <p v-if="shop.phone">
          <a
            :href="phoneLink(shop.phone)"
            class="inline-block py-2 text-inverted underline sm:py-0"
          >{{ shop.phone }}</a>
        </p>
      </div>
      <div>
        <p class="mb-2 font-semibold text-inverted">
          Infos
        </p>
        <ul class="flex flex-col sm:gap-1">
          <li
            v-for="link in links"
            :key="link.to"
          >
            <NuxtLink
              :to="link.to"
              class="block py-2.5 hover:text-inverted hover:underline sm:py-0"
            >{{ link.label }}</NuxtLink>
          </li>
        </ul>
      </div>
    </div>
    <div class="mx-auto max-w-(--ui-container) border-t border-(--ui-color-neutral-700) px-4 pt-4 pb-7 text-sm text-(--ui-color-neutral-400) sm:px-8">
      © Gabriel Ferrara 3DPro
    </div>
  </footer>
</template>
