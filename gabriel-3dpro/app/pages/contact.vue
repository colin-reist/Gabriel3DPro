<script setup lang="ts">
useSeoMeta({ title: 'Contact' })
</script>

<template>
  <div class="mx-auto max-w-(--ui-container) px-4 pt-14 pb-24 sm:px-8">
    <h1 class="text-6xl">
      Contact
    </h1>
    <p class="mt-3 max-w-[58ch] text-[19px] text-muted">
      Une question sur un produit ou une commande ? Écrivez ou appelez Gabriel.
    </p>
    <div class="mt-9 grid gap-4 sm:grid-cols-3">
      <a
        href="mailto:gabrielferrara.3dpro@gmail.com"
        class="rounded-md border border-default bg-default p-6 hover:border-accented"
      >
        <UIcon
          name="i-lucide-mail"
          class="size-6 text-primary"
        />
        <h2 class="mt-3 text-2xl">E-mail</h2>
        <p class="text-muted">gabrielferrara.3dpro@gmail.com</p>
      </a>
      <a
        href="tel:+41793562127"
        class="rounded-md border border-default bg-default p-6 hover:border-accented"
      >
        <UIcon
          name="i-lucide-phone"
          class="size-6 text-primary"
        />
        <h2 class="mt-3 text-2xl">Téléphone</h2>
        <p class="text-muted">079 356 21 27</p>
      </a>
      <div class="rounded-md border border-default bg-default p-6">
        <UIcon
          name="i-lucide-map-pin"
          class="size-6 text-primary"
        />
        <h2 class="mt-3 text-2xl">
          Retrait sur place
        </h2>
        <p class="text-muted">
          Sur rendez-vous, sans frais.
        </p>
      </div>
    </div>
  </div>
</template>
