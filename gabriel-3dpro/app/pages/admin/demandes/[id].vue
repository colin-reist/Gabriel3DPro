<script setup lang="ts">
import { REQUEST_STATUSES, STATUS_COLORS, STATUS_LABELS } from '#shared/schemas/custom-request'
import type { RequestStatus } from '#shared/schemas/custom-request'

definePageMeta({ layout: 'admin', middleware: 'admin' })

const route = useRoute()
const toast = useToast()
const id = Number(route.params.id)

const { data: request, error } = await useFetch(`/api/admin/requests/${id}`)
if (error.value || !request.value) {
  const missing = error.value?.statusCode === 404
  throw createError({
    status: error.value?.statusCode ?? 500,
    statusMessage: missing ? 'Demande introuvable' : 'Impossible de charger cette page, réessayez',
    fatal: true
  })
}

useSeoMeta({ title: () => `Demande n° ${id} · Admin` })

const form = reactive({
  status: request.value.status as RequestStatus,
  adminNotes: request.value.adminNotes ?? ''
})
const statusItems = REQUEST_STATUSES.map(s => ({ label: STATUS_LABELS[s], value: s }))
const dirty = computed(() => form.status !== request.value?.status || form.adminNotes !== (request.value?.adminNotes ?? ''))

const saving = ref(false)
async function save() {
  saving.value = true
  try {
    request.value = await $fetch(`/api/admin/requests/${id}`, { method: 'PATCH', body: form })
    toast.add({ title: 'Demande enregistrée', color: 'success', icon: 'i-lucide-check' })
    await refreshNuxtData('admin-new-requests') // compteur du menu
  } catch (e) {
    const message = (e as { data?: { statusMessage?: string } }).data?.statusMessage
    toast.add({ title: 'Enregistrement impossible', description: message, color: 'error' })
  } finally {
    saving.value = false
  }
}

const mailto = computed(() => {
  const r = request.value!
  const subject = encodeURIComponent(`Votre demande d'impression sur mesure n° ${id}`)
  return `mailto:${r.email}?subject=${subject}`
})

function formatSize(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} Ko` : `${(bytes / 1024 / 1024).toFixed(1)} Mo`
}
</script>

<template>
  <UDashboardPanel v-if="request">
    <template #header>
      <UDashboardNavbar :title="`Demande n° ${id}`">
        <template #leading>
          <UButton
            to="/admin/demandes"
            icon="i-lucide-arrow-left"
            color="neutral"
            variant="ghost"
            aria-label="Retour aux demandes"
          />
        </template>
        <template #right>
          <UBadge
            :label="STATUS_LABELS[request.status]"
            :color="STATUS_COLORS[request.status]"
            variant="subtle"
            size="lg"
            class="max-sm:hidden"
          />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <div class="flex flex-col gap-6">
          <UPageCard
            title="Projet"
            :description="request.createdAt ? `Reçue le ${formatDateTime(request.createdAt, 'long')}` : undefined"
            variant="subtle"
          >
            <p class="whitespace-pre-line">
              {{ request.description }}
            </p>
            <dl class="mt-2 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt class="text-muted">
                  Dimensions
                </dt>
                <dd>{{ request.dimensions || 'Non précisées' }}</dd>
              </div>
              <div>
                <dt class="text-muted">
                  Matériau souhaité
                </dt>
                <dd>{{ request.material || 'Non précisé' }}</dd>
              </div>
            </dl>
          </UPageCard>

          <UPageCard
            title="Fichiers joints"
            variant="subtle"
          >
            <ul
              v-if="request.files.length"
              class="flex flex-col divide-y divide-default rounded-md border border-default bg-default"
            >
              <li
                v-for="file in request.files"
                :key="file.id"
                class="flex items-center gap-3 p-3"
              >
                <UIcon
                  name="i-lucide-file"
                  class="size-5 shrink-0 text-muted"
                />
                <span class="min-w-0 flex-1 truncate">{{ file.originalName }}</span>
                <span class="text-sm text-muted">{{ formatSize(file.sizeBytes) }}</span>
                <UButton
                  :href="`/api/admin/requests/${id}/files/${file.id}`"
                  external
                  icon="i-lucide-download"
                  label="Télécharger"
                  color="neutral"
                  variant="outline"
                  size="sm"
                />
              </li>
            </ul>
            <p
              v-else
              class="text-sm text-muted"
            >
              Aucun fichier joint.
            </p>
          </UPageCard>
        </div>

        <div class="flex flex-col gap-6">
          <UPageCard
            title="Client"
            variant="subtle"
          >
            <dl class="flex flex-col gap-2 text-sm">
              <div>
                <dt class="text-muted">
                  Nom
                </dt>
                <dd class="font-medium">
                  {{ request.name }}
                </dd>
              </div>
              <div>
                <dt class="text-muted">
                  E-mail
                </dt>
                <dd>
                  <ULink
                    :href="`mailto:${request.email}`"
                    class="underline"
                  >
                    {{ request.email }}
                  </ULink>
                </dd>
              </div>
              <div v-if="request.phone">
                <dt class="text-muted">
                  Téléphone
                </dt>
                <dd>
                  <ULink
                    :href="`tel:${request.phone.replace(/[^+\d]/g, '')}`"
                    class="underline"
                  >
                    {{ request.phone }}
                  </ULink>
                </dd>
              </div>
            </dl>
            <UButton
              :href="mailto"
              external
              icon="i-lucide-mail"
              label="Répondre par e-mail"
              block
            />
          </UPageCard>

          <UPageCard
            title="Suivi"
            description="Visible uniquement dans l'admin."
            variant="subtle"
          >
            <UFormField label="Statut">
              <USelect
                v-model="form.status"
                :items="statusItems"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Note interne"
              hint="Prix proposé, délai, échanges…"
            >
              <UTextarea
                v-model="form.adminNotes"
                :rows="5"
                autoresize
                class="w-full"
              />
            </UFormField>
            <UButton
              label="Enregistrer"
              icon="i-lucide-save"
              :loading="saving"
              :disabled="!dirty"
              block
              @click="save"
            />
          </UPageCard>
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
