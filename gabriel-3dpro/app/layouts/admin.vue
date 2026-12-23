<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const { user, clear } = useUserSession()

useHead({ meta: [{ name: 'robots', content: 'noindex, nofollow' }] })

// Nombre de demandes sur mesure pas encore traitées, affiché dans le menu
const route = useRoute()
const { data: requests } = await useFetch('/api/admin/requests', {
  key: 'admin-new-requests',
  default: () => [],
  watch: [() => route.path]
})
const newRequests = computed(() => requests.value.filter(r => r.status === 'nouvelle').length)

const { data: pendingOrders, error: sessionError } = await useFetch('/api/admin/orders/pending', {
  key: 'admin-pending-orders',
  default: () => ({ count: 0 }),
  watch: [() => route.path]
})

// Session expirée (12 heures) : retour à la connexion plutôt que des pages vides
watch(sessionError, async (error) => {
  if (error?.statusCode !== 401) return
  await clear()
  await navigateTo({ path: '/admin/connexion', query: { redirect: route.fullPath } })
}, { immediate: true })

const links = computed<NavigationMenuItem[]>(() => [
  { label: 'Produits', icon: 'i-lucide-package', to: '/admin/produits' },
  {
    label: 'Commandes',
    icon: 'i-lucide-receipt',
    to: '/admin/commandes',
    badge: pendingOrders.value.count ? { label: String(pendingOrders.value.count), color: 'warning' } : undefined
  },
  {
    label: 'Sur mesure',
    icon: 'i-lucide-ruler',
    to: '/admin/demandes',
    badge: newRequests.value ? { label: String(newRequests.value), color: 'info' } : undefined
  },
  { label: 'Réglages', icon: 'i-lucide-settings', to: '/admin/reglages' }
])

async function logout() {
  await clear()
  await navigateTo('/admin/connexion')
}
</script>

<template>
  <UDashboardGroup>
    <UDashboardSidebar
      collapsible
      :ui="{ footer: 'border-t border-default' }"
    >
      <template #header="{ collapsed }">
        <NuxtLink
          to="/admin/produits"
          class="flex items-center gap-2 font-display text-lg font-extrabold text-highlighted"
        >
          <span class="flex size-8 shrink-0 items-center justify-center rounded-sm bg-inverted">
            <AppLogo class="w-6 text-inverted" />
          </span>
          <span v-if="!collapsed">Admin 3DPro</span>
        </NuxtLink>
      </template>

      <template #default="{ collapsed }">
        <UNavigationMenu
          :items="links"
          :collapsed="collapsed"
          orientation="vertical"
        />
        <UButton
          to="/"
          target="_blank"
          icon="i-lucide-external-link"
          :label="collapsed ? undefined : 'Voir le site'"
          color="neutral"
          variant="ghost"
          class="mt-auto"
        />
      </template>

      <template #footer="{ collapsed }">
        <div class="flex w-full items-center gap-2">
          <UAvatar
            :alt="user?.name"
            size="sm"
          />
          <span
            v-if="!collapsed"
            class="flex-1 truncate text-sm font-medium"
          >{{ user?.name }}</span>
          <UButton
            icon="i-lucide-log-out"
            color="neutral"
            variant="ghost"
            aria-label="Se déconnecter"
            @click="logout"
          />
        </div>
      </template>
    </UDashboardSidebar>

    <slot />
  </UDashboardGroup>
</template>
