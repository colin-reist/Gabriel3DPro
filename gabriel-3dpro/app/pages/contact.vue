<script setup lang="ts">
import { phoneLink } from '#shared/schemas/settings'

useSeoMeta({ title: 'Contact' })

const shop = await useShop()
</script>

<template>
  <div class="mx-auto max-w-(--ui-container) px-4 pt-8 pb-14 sm:pt-14 sm:pb-24 sm:px-8">
    <h1 class="text-4xl sm:text-6xl">
      Contact
    </h1>
    <p class="mt-3 max-w-[58ch] text-[17px] sm:text-[19px] text-muted">
      Une question sur un produit ou une commande ? Écrivez-nous ou appelez-nous.
    </p>
    <div class="mt-6 grid gap-3 sm:mt-9 sm:gap-4 sm:grid-cols-3">
      <a
        :href="`mailto:${shop.email}`"
        class="rounded-md border border-default bg-default p-4 sm:p-6 hover:border-accented"
      >
        <UIcon
          name="i-lucide-mail"
          class="size-6 text-primary"
        />
        <h2 class="mt-3 text-2xl">E-mail</h2>
        <p class="text-muted">{{ shop.email }}</p>
      </a>
      <a
        v-if="shop.phone"
        :href="phoneLink(shop.phone)"
        class="rounded-md border border-default bg-default p-4 sm:p-6 hover:border-accented"
      >
        <UIcon
          name="i-lucide-phone"
          class="size-6 text-primary"
        />
        <h2 class="mt-3 text-2xl">Téléphone</h2>
        <p class="text-muted">{{ shop.phone }}</p>
      </a>
      <div class="rounded-md border border-default bg-default p-4 sm:p-6">
        <UIcon
          name="i-lucide-map-pin"
          class="size-6 text-primary"
        />
        <h2 class="mt-3 text-2xl">
          Retrait sur place
        </h2>
        <p class="text-muted">
          <template v-if="shop.address">
            {{ shop.address }}, Suisse<br>
          </template>
          Sur rendez-vous, sans frais.
        </p>
      </div>
    </div>
  </div>
</template>
