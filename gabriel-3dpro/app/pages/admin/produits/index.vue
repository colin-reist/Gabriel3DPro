<script setup lang="ts">
import { isFinishAllowed } from '#shared/finishes'
import type { TableColumn } from '@nuxt/ui'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Produits · Admin' })

const toast = useToast()
const { data: products, error, refresh, status } = await useFetch('/api/admin/products', { default: () => [] })

type Row = (typeof products.value)[number]

const search = ref('')
const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return q ? products.value.filter(p => p.name.toLowerCase().includes(q)) : products.value
})

const columns: TableColumn<Row>[] = [
  { accessorKey: 'name', header: 'Produit' },
  { accessorKey: 'price', header: 'Prix' },
  { accessorKey: 'inStock', header: 'Stock' },
  { accessorKey: 'isActive', header: 'En ligne' },
  { id: 'actions', header: '' }
]

async function toggleVisibility(row: Row, isActive: boolean) {
  try {
    await $fetch(`/api/admin/products/${row.id}/visibility`, { method: 'PATCH', body: { isActive } })
    row.isActive = isActive
    toast.add({
      title: isActive ? `« ${row.name} » est en ligne` : `« ${row.name} » est masqué`,
      color: 'success',
      icon: 'i-lucide-check'
    })
  } catch {
    toast.add({ title: 'La modification n\'a pas pu être enregistrée', color: 'error' })
    await refresh()
  }
}
</script>

<template>
  <UDashboardPanel>
    <template #header>
      <UDashboardNavbar title="Produits">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
        <template #right>
          <UButton
            to="/admin/produits/nouveau"
            label="Nouveau produit"
            icon="i-lucide-plus"
          />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <UInput
          v-model="search"
          icon="i-lucide-search"
          placeholder="Rechercher un produit"
          class="w-full max-w-xs"
        />
        <p class="text-sm text-muted">
          {{ products.filter(p => p.isActive).length }} en ligne sur {{ products.length }}
        </p>
      </div>

      <LoadError
        v-if="error"
        @retry="refresh()"
      />
      <UTable
        v-else
        :data="filtered"
        :columns="columns"
        :loading="status === 'pending'"
        empty="Aucun produit pour l'instant. Cliquez sur « Nouveau produit » pour commencer."
        class="rounded-md border border-default"
      >
        <template #name-cell="{ row }">
          <NuxtLink
            :to="`/admin/produits/${row.original.id}`"
            class="font-medium text-highlighted hover:text-primary"
          >
            {{ row.original.name }}
          </NuxtLink>
          <p class="text-sm text-muted">
            {{ [row.original.material, row.original.finition].filter(Boolean).join(' · ') }}
          </p>
          <p
            v-if="!isFinishAllowed(row.original.material, row.original.finition)"
            class="text-sm font-medium text-error"
          >
            Finition impossible dans ce matériau : non commandable
          </p>
          <p
            v-if="row.original.shippingFormatId === null"
            class="text-sm text-muted"
          >
            Sans format de colis : retrait sur place seulement
          </p>
        </template>

        <template #price-cell="{ row }">
          <span v-if="row.original.price !== null">{{ formatPrice(row.original.price) }}</span>
          <UBadge
            v-else
            label="Prix manquant"
            color="warning"
            variant="subtle"
          />
        </template>

        <template #inStock-cell="{ row }">
          <UBadge
            :label="row.original.inStock ? 'Disponible' : 'Épuisé'"
            :color="row.original.inStock ? 'success' : 'neutral'"
            variant="subtle"
          />
        </template>

        <template #isActive-cell="{ row }">
          <USwitch
            :model-value="row.original.isActive"
            :aria-label="`Mettre « ${row.original.name} » en ligne`"
            @update:model-value="toggleVisibility(row.original, $event)"
          />
        </template>

        <template #actions-cell="{ row }">
          <UButton
            :to="`/admin/produits/${row.original.id}`"
            icon="i-lucide-pencil"
            label="Modifier"
            color="neutral"
            variant="ghost"
          />
        </template>
      </UTable>
    </template>
  </UDashboardPanel>
</template>
