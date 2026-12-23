<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import { ORDER_STATUSES, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '#shared/order-status'
import type { OrderStatus } from '#shared/order-status'
import { DELIVERY_LABELS } from '#shared/shipping'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Commandes · Admin' })

const { data: orders, error, refresh, status } = await useFetch('/api/admin/orders', { default: () => [] })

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

      <LoadError
        v-if="error"
        @retry="refresh()"
      />
      <!-- Téléphone : une carte par ligne au lieu d'un tableau coupé -->
      <ul
        v-if="!error && filtered.length"
        class="divide-y divide-default rounded-md border border-default md:hidden"
      >
        <li
          v-for="order in filtered"
          :key="order.id"
        >
          <NuxtLink
            :to="`/admin/commandes/${order.id}`"
            class="flex flex-col gap-1.5 p-3"
          >
            <span class="flex items-baseline justify-between gap-3">
              <span class="font-medium text-highlighted">{{ order.firstName }} {{ order.lastName }}</span>
              <span class="font-medium whitespace-nowrap text-highlighted">{{ formatPrice(order.total) }}</span>
            </span>
            <span class="flex items-center justify-between gap-3 text-sm text-muted">
              N° {{ order.id }} · {{ formatDateTime(order.createdAt) }}
              <UBadge
                :label="ORDER_STATUS_LABELS[order.status]"
                :color="ORDER_STATUS_COLORS[order.status]"
                variant="subtle"
              />
            </span>
          </NuxtLink>
        </li>
      </ul>
      <UTable
        v-if="!error"
        :data="filtered"
        :columns="columns"
        :loading="status === 'pending'"
        :empty="orders.length ? 'Aucune commande avec ce statut.' : 'Aucune commande pour l\'instant. Elles arrivent ici depuis le panier du site.'"
        class="rounded-md border border-default"
        :class="filtered.length ? 'max-md:hidden' : ''"
      >
        <template #id-cell="{ row }">
          <span class="text-muted">{{ row.original.id }}</span>
        </template>

        <template #createdAt-cell="{ row }">
          <span class="whitespace-nowrap">{{ formatDateTime(row.original.createdAt) }}</span>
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
