<script setup lang="ts">
import { phoneLink } from '#shared/schemas/settings'

useSeoMeta({ title: 'Mentions légales' })

const shop = await useShop()
</script>

<template>
  <div class="mx-auto max-w-(--ui-container) px-4 pt-8 pb-14 sm:pt-14 sm:pb-24 sm:px-8">
    <h1 class="text-4xl sm:text-6xl">
      Mentions légales
    </h1>

    <section class="mt-10">
      <h2 class="text-[28px] sm:text-4xl">
        Exploitant du site
      </h2>
      <address class="mt-3 not-italic">
        Gabriel Ferrara 3DPro (raison individuelle)<br>
        Gabriel Ferrara<br>
        <template v-if="shop.address">
          {{ shop.address }}, Suisse<br>
        </template>
        <a
          :href="`mailto:${shop.email}`"
          class="underline"
        >{{ shop.email }}</a>
        <template v-if="shop.phone">
          <br>
          <a
            :href="phoneLink(shop.phone)"
            class="underline"
          >{{ shop.phone }}</a>
        </template>
      </address>
    </section>

    <section class="mt-10">
      <h2 class="text-[28px] sm:text-4xl">
        Hébergement
      </h2>
      <p class="mt-3">
        Infomaniak Network SA, Genève, Suisse
      </p>
    </section>

    <section class="mt-10">
      <h2 class="text-[28px] sm:text-4xl">
        Contenu
      </h2>
      <p class="mt-3 max-w-[60ch]">
        Les textes, les photos et les modèles 3D de ce site ne peuvent pas être réutilisés sans l'accord de Gabriel Ferrara.
      </p>
    </section>
  </div>
</template>
