<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import { ORDER_STATUSES, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '#shared/order-status'
import type { OrderStatus } from '#shared/order-status'
import { DELIVERY_LABELS } from '#shared/shipping'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Commandes · Admin' })

const { data: orders, status } = await useFetch('/api/admin/orders', { default: () => [] })

type Row = (typeof orders.value)[number]

// Par défaut : tout ce qui n'est pas terminé ou annulé
const filter = ref<'en-cours' | 'toutes' | OrderStatus>('en-cours')
const filterItems = [
  { label: 'En cours', value: 'en-cours' },
  { label: 'Toutes', value: 'toutes' },
  ...ORDER_STATUSES.map(s => ({ label: ORDER_STATUS_LABELS[s], value: s }))
]

const filtered = computed(() => orders.value.filter((r) => {
  if (filter.value === 'toutes') return true
  if (filter.value === 'en-cours') return r.status !== 'terminee' && r.status !== 'annulee'
  return r.status === filter.value
}))

const columns: TableColumn<Row>[] = [
  { accessorKey: 'id', header: 'N°' },
  { accessorKey: 'createdAt', header: 'Reçue le' },
  { accessorKey: 'lastName', header: 'Client' },
  { accessorKey: 'pieces', header: 'Pièces' },
  { accessorKey: 'deliveryMode', header: 'Livraison' },
  { accessorKey: 'total', header: 'Total' },
  { accessorKey: 'status', header: 'Statut' }
]

const dateFormat = new Intl.DateTimeFormat('fr-CH', { dateStyle: 'short', timeStyle: 'short' })
const formatDate = (value: string | Date | null) => value ? dateFormat.format(new Date(value)) : ''
</script>

<template>
  <UDashboardPanel>
    <template #header>
      <UDashboardNavbar title="Commandes">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <USelect
          v-model="filter"
          :items="filterItems"
          class="w-48"
          aria-label="Filtrer par statut"
        />
        <p class="text-sm text-muted">
          {{ orders.filter(r => r.status === 'en_attente').length }} en attente de paiement · {{ orders.length }} au total
        </p>
      </div>

      <UTable
        :data="filtered"
        :columns="columns"
        :loading="status === 'pending'"
        :empty="orders.length ? 'Aucune commande avec ce statut.' : 'Aucune commande pour l\'instant. Elles arrivent ici depuis le panier du site.'"
        class="rounded-md border border-default"
      >
        <template #id-cell="{ row }">
          <span class="text-muted">{{ row.original.id }}</span>
        </template>

        <template #createdAt-cell="{ row }">
          <span class="whitespace-nowrap">{{ formatDate(row.original.createdAt) }}</span>
        </template>

        <template #lastName-cell="{ row }">
          <NuxtLink
            :to="`/admin/commandes/${row.original.id}`"
            class="font-medium text-highlighted hover:text-primary"
          >
            {{ row.original.firstName }} {{ row.original.lastName }}
          </NuxtLink>
          <p class="text-sm text-muted">
            {{ row.original.email }}
          </p>
        </template>

        <template #deliveryMode-cell="{ row }">
          {{ DELIVERY_LABELS[row.original.deliveryMode] }}
        </template>

        <template #total-cell="{ row }">
          <span class="font-medium whitespace-nowrap text-highlighted">{{ formatPrice(row.original.total) }}</span>
        </template>

        <template #status-cell="{ row }">
          <UBadge
            :label="ORDER_STATUS_LABELS[row.original.status]"
            :color="ORDER_STATUS_COLORS[row.original.status]"
            variant="subtle"
          />
        </template>
      </UTable>
    </template>
  </UDashboardPanel>
</template>
