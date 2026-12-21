<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import { REQUEST_STATUSES, STATUS_COLORS, STATUS_LABELS } from '#shared/schemas/custom-request'
import type { RequestStatus } from '#shared/schemas/custom-request'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Demandes sur mesure · Admin' })

const { data: requests, status } = await useFetch('/api/admin/requests', { default: () => [] })

type Row = (typeof requests.value)[number]

// Par défaut : tout ce qui n'est pas terminé ou refusé
const filter = ref<'en-cours' | 'toutes' | RequestStatus>('en-cours')
const filterItems = [
  { label: 'En cours', value: 'en-cours' },
  { label: 'Toutes', value: 'toutes' },
  ...REQUEST_STATUSES.map(s => ({ label: STATUS_LABELS[s], value: s }))
]

const filtered = computed(() => requests.value.filter((r) => {
  if (filter.value === 'toutes') return true
  if (filter.value === 'en-cours') return r.status !== 'terminee' && r.status !== 'refusee'
  return r.status === filter.value
}))

const columns: TableColumn<Row>[] = [
  { accessorKey: 'id', header: 'N°' },
  { accessorKey: 'createdAt', header: 'Reçue le' },
  { accessorKey: 'name', header: 'Client' },
  { accessorKey: 'excerpt', header: 'Projet' },
  { accessorKey: 'status', header: 'Statut' }
]

const dateFormat = new Intl.DateTimeFormat('fr-CH', { dateStyle: 'short', timeStyle: 'short' })
const formatDate = (value: string | Date | null) => value ? dateFormat.format(new Date(value)) : ''
</script>

<template>
  <UDashboardPanel>
    <template #header>
      <UDashboardNavbar title="Demandes sur mesure">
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
          {{ requests.filter(r => r.status === 'nouvelle').length }} nouvelle(s) · {{ requests.length }} au total
        </p>
      </div>

      <UTable
        :data="filtered"
        :columns="columns"
        :loading="status === 'pending'"
        :empty="requests.length ? 'Aucune demande avec ce statut.' : 'Aucune demande pour l\'instant. Elles arrivent ici depuis la page « Sur mesure » du site.'"
        class="rounded-md border border-default"
      >
        <template #id-cell="{ row }">
          <span class="text-muted">{{ row.original.id }}</span>
        </template>

        <template #createdAt-cell="{ row }">
          <span class="whitespace-nowrap">{{ formatDate(row.original.createdAt) }}</span>
        </template>

        <template #name-cell="{ row }">
          <NuxtLink
            :to="`/admin/demandes/${row.original.id}`"
            class="font-medium text-highlighted hover:text-primary"
            :class="row.original.status === 'nouvelle' ? 'font-bold' : ''"
          >
            {{ row.original.name }}
          </NuxtLink>
          <p class="text-sm text-muted">
            {{ row.original.email }}
          </p>
        </template>

        <template #excerpt-cell="{ row }">
          <p class="max-w-md text-sm whitespace-normal">
            {{ row.original.excerpt }}
          </p>
          <p
            v-if="row.original.files"
            class="mt-1 flex items-center gap-1 text-xs text-muted"
          >
            <UIcon
              name="i-lucide-paperclip"
              class="size-3.5"
            />
            {{ row.original.files }} fichier(s)
          </p>
        </template>

        <template #status-cell="{ row }">
          <UBadge
            :label="STATUS_LABELS[row.original.status]"
            :color="STATUS_COLORS[row.original.status]"
            variant="subtle"
          />
        </template>
      </UTable>
    </template>
  </UDashboardPanel>
</template>
