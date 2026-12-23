<script setup lang="ts">
import { ORDER_STATUSES, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '#shared/order-status'
import type { OrderStatus } from '#shared/order-status'
import { DELIVERY_LABELS } from '#shared/shipping'

definePageMeta({ layout: 'admin', middleware: 'admin' })

const route = useRoute()
const toast = useToast()
const id = Number(route.params.id)

const { data: order, error } = await useFetch(`/api/admin/orders/${id}`)
if (error.value || !order.value) {
  const missing = error.value?.statusCode === 404
  throw createError({
    status: error.value?.statusCode ?? 500,
    statusMessage: missing ? 'Commande introuvable' : 'Impossible de charger cette page, réessayez',
    fatal: true
  })
}

useSeoMeta({ title: () => `Commande n° ${id} · Admin` })

const form = reactive({
  status: order.value.status as OrderStatus,
  adminNotes: order.value.adminNotes ?? ''
})
const statusItems = ORDER_STATUSES.map(s => ({ label: ORDER_STATUS_LABELS[s], value: s }))
const dirty = computed(() => form.status !== order.value?.status || form.adminNotes !== (order.value?.adminNotes ?? ''))

const saving = ref(false)
async function save() {
  saving.value = true
  try {
    order.value = await $fetch(`/api/admin/orders/${id}`, { method: 'PATCH', body: form })
    toast.add({ title: 'Commande enregistrée', color: 'success', icon: 'i-lucide-check' })
    await refreshNuxtData('admin-pending-orders') // compteur du menu
  } catch (e) {
    const message = (e as { data?: { statusMessage?: string } }).data?.statusMessage
    toast.add({ title: 'Enregistrement impossible', description: message, color: 'error' })
  } finally {
    saving.value = false
  }
}

const mailto = computed(() => {
  const r = order.value!
  const subject = encodeURIComponent(`Votre commande n° ${id}`)
  return `mailto:${r.email}?subject=${subject}`
})
</script>

<template>
  <UDashboardPanel v-if="order">
    <template #header>
      <UDashboardNavbar :title="`Commande n° ${id}`">
        <template #leading>
          <UButton
            to="/admin/commandes"
            icon="i-lucide-arrow-left"
            color="neutral"
            variant="ghost"
            aria-label="Retour aux commandes"
          />
        </template>
        <template #right>
          <UBadge
            :label="ORDER_STATUS_LABELS[order.status]"
            :color="ORDER_STATUS_COLORS[order.status]"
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
            title="Articles"
            :description="order.createdAt ? `Commandés le ${formatDateTime(order.createdAt, 'long')}` : undefined"
            variant="subtle"
          >
            <ul class="flex flex-col divide-y divide-default rounded-md border border-default bg-default">
              <li
                v-for="item in order.items"
                :key="item.id"
                class="flex gap-3 p-3"
              >
                <span class="font-semibold">{{ item.quantity }} ×</span>
                <span class="min-w-0 flex-1">
                  {{ item.name }}
                  <span class="block text-sm text-muted">{{ [item.material, item.finish, item.color].filter(Boolean).join(' · ') }}</span>
                </span>
                <span>{{ formatPrice(item.total) }}</span>
              </li>
            </ul>
            <dl class="flex flex-col gap-1">
              <div class="flex justify-between">
                <dt>Sous-total</dt>
                <dd>{{ formatPrice(order.subtotal) }}</dd>
              </div>
              <div class="flex justify-between">
                <dt>{{ DELIVERY_LABELS[order.deliveryMode] }}</dt>
                <dd>{{ order.shipping ? formatPrice(order.shipping) : 'Gratuit' }}</dd>
              </div>
              <div class="flex justify-between text-lg font-bold text-highlighted">
                <dt>Total</dt>
                <dd>{{ formatPrice(order.total) }}</dd>
              </div>
            </dl>
          </UPageCard>

          <UPageCard
            v-if="order.notes"
            title="Remarque du client"
            variant="subtle"
          >
            <p class="whitespace-pre-line">
              {{ order.notes }}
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
                  {{ order.firstName }} {{ order.lastName }}
                </dd>
              </div>
              <div>
                <dt class="text-muted">
                  E-mail
                </dt>
                <dd>
                  <ULink
                    :href="`mailto:${order.email}`"
                    class="underline"
                  >
                    {{ order.email }}
                  </ULink>
                </dd>
              </div>
              <div v-if="order.phone">
                <dt class="text-muted">
                  Téléphone
                </dt>
                <dd>
                  <ULink
                    :href="`tel:${order.phone.replace(/[^+\d]/g, '')}`"
                    class="underline"
                  >
                    {{ order.phone }}
                  </ULink>
                </dd>
              </div>
              <div>
                <dt class="text-muted">
                  {{ order.deliveryMode === 'pickup' ? 'Livraison' : 'Adresse de livraison' }}
                </dt>
                <dd v-if="order.deliveryMode === 'pickup'">
                  Retrait sur place
                </dd>
                <dd v-else>
                  {{ order.street }}<br>
                  {{ order.country }}-{{ order.zip }} {{ order.city }}
                  <span
                    v-if="order.parcel"
                    class="block text-muted"
                  >{{ order.parcel }}</span>
                </dd>
              </div>
            </dl>
            <UButton
              :href="mailto"
              external
              icon="i-lucide-mail"
              label="Écrire au client"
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
              hint="Paiement, numéro de suivi…"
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
