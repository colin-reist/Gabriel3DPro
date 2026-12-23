<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import { REQUEST_STATUSES, STATUS_COLORS, STATUS_LABELS } from '#shared/schemas/custom-request'
import type { RequestStatus } from '#shared/schemas/custom-request'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Demandes sur mesure · Admin' })

const { data: requests, error, refresh, status } = await useFetch('/api/admin/requests', { default: () => [] })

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
          v-for="request in filtered"
          :key="request.id"
        >
          <NuxtLink
            :to="`/admin/demandes/${request.id}`"
            class="flex flex-col gap-1.5 p-3"
          >
            <span class="flex items-baseline justify-between gap-3">
              <span class="font-medium text-highlighted">{{ request.name }}</span>
              <UBadge
                :label="STATUS_LABELS[request.status]"
                :color="STATUS_COLORS[request.status]"
                variant="subtle"
              />
            </span>
            <span class="line-clamp-2 text-sm">{{ request.excerpt }}</span>
            <span class="text-sm text-muted">N° {{ request.id }} · {{ formatDateTime(request.createdAt) }}</span>
          </NuxtLink>
        </li>
      </ul>
      <UTable
        v-if="!error"
        :data="filtered"
        :columns="columns"
        :loading="status === 'pending'"
        :empty="requests.length ? 'Aucune demande avec ce statut.' : 'Aucune demande pour l\'instant. Elles arrivent ici depuis la page « Sur mesure » du site.'"
        class="rounded-md border border-default"
        :class="filtered.length ? 'max-md:hidden' : ''"
      >
        <template #id-cell="{ row }">
          <span class="text-muted">{{ row.original.id }}</span>
        </template>

        <template #createdAt-cell="{ row }">
          <span class="whitespace-nowrap">{{ formatDateTime(row.original.createdAt) }}</span>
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
