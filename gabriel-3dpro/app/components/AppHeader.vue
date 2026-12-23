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
  <header class="sticky top-0 z-40 border-b border-default bg-default md:static">
    <div class="mx-auto flex h-16 max-w-(--ui-container) items-center gap-3 px-4 sm:h-19 sm:gap-8 sm:px-8">
      <NuxtLink
        to="/"
        class="flex shrink-0 items-center gap-3 text-highlighted"
      >
        <span class="flex size-10 sm:size-12 items-center justify-center rounded-md bg-inverted">
          <AppLogo class="w-7.5 sm:w-9 text-inverted" />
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
        <!-- Masqué sur téléphone tant que les traductions n'existent pas : la place sert au menu et au panier -->
        <UDropdownMenu :items="languages">
          <UButton
            label="FR"
            trailing-icon="i-lucide-chevron-down"
            color="neutral"
            variant="outline"
            size="lg"
            aria-label="Langue : français"
            class="hidden md:inline-flex"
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
            class="md:hidden"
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
