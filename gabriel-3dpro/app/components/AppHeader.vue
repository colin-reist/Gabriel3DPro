<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'

const { count } = useCart()

const links = [
  { label: 'Boutique', to: '/boutique' },
  { label: 'Sur mesure', to: '/sur-mesure' },
  { label: 'Matériaux', to: '/#materiaux' },
  { label: 'À propos', to: '/a-propos' }
]

// Sélecteur de langue : branché sur @nuxtjs/i18n plus tard
const languages: DropdownMenuItem[] = [
  { label: 'Français' },
  { label: 'Deutsch' },
  { label: 'Italiano' },
  { label: 'English' }
]

const mobileMenu: DropdownMenuItem[] = links.map(l => ({ label: l.label, to: l.to }))
</script>

<template>
  <header class="bg-default border-b border-default">
    <div class="mx-auto flex h-19 max-w-(--ui-container) items-center gap-4 px-4 sm:gap-8 sm:px-8">
      <NuxtLink
        to="/"
        class="flex shrink-0 items-center gap-3 text-highlighted"
      >
        <!-- Remplacer par le logo actuel de Gabriel (public/logo.png) -->
        <span class="flex size-12 items-center justify-center rounded-md bg-inverted">
          <UIcon
            name="i-lucide-box"
            class="size-7 text-primary"
          />
        </span>
        <span class="font-display text-xl/none font-extrabold sm:text-[22px]/none">
          Gabriel Ferrara
          <span class="mt-1 hidden font-sans text-[13px] font-medium text-muted sm:block">3DPro · impression 3D</span>
        </span>
      </NuxtLink>

      <nav class="ml-auto hidden gap-1 md:flex">
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="px-3.5 py-2 font-medium text-highlighted hover:text-primary"
          :active-class="link.to.includes('#') ? '' : 'font-semibold shadow-[inset_0_-3px_0_var(--color-bronze-500)]'"
        >
          {{ link.label }}
        </NuxtLink>
      </nav>

      <div class="ml-auto flex items-center gap-1.5 sm:gap-2 md:ml-0">
        <UDropdownMenu :items="languages">
          <UButton
            label="FR"
            trailing-icon="i-lucide-chevron-down"
            color="neutral"
            variant="outline"
            size="lg"
            aria-label="Langue : français"
          />
        </UDropdownMenu>

        <UChip
          :text="count"
          :show="count > 0"
          size="3xl"
        >
          <UButton
            to="/panier"
            icon="i-lucide-shopping-cart"
            color="neutral"
            variant="outline"
            size="lg"
            :aria-label="`Panier, ${count} articles`"
          />
        </UChip>

        <UDropdownMenu
          :items="mobileMenu"
          class="md:hidden"
        >
          <UButton
            icon="i-lucide-menu"
            color="neutral"
            variant="ghost"
            size="lg"
            aria-label="Menu"
          />
        </UDropdownMenu>
      </div>
    </div>
  </header>
</template>
