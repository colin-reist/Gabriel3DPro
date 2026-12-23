<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'
import { shippingSettingsSchema, shopSettingsSchema } from '#shared/schemas/settings'
import type { ShippingSettings, ShippingSettingsInput, ShopSettings } from '#shared/schemas/settings'
import { ZONE_LABELS } from '#shared/shipping'
import type { ShippingZone } from '#shared/shipping'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Réglages · Admin' })

const toast = useToast()
const zones = Object.keys(ZONE_LABELS) as ShippingZone[]

const [{ data: savedShop, error: shopError }, { data: savedShipping, error: shippingError }] = await Promise.all([
  useFetch('/api/admin/settings/shop'),
  useFetch('/api/admin/settings/shipping')
])
if (shopError.value || shippingError.value || !savedShop.value || !savedShipping.value) {
  throw createError({ status: 500, statusMessage: 'Réglages indisponibles', fatal: true })
}

const shop = reactive<ShopSettings>({ ...savedShop.value })
// Copie complète : le formulaire ne doit pas modifier la réponse gardée en cache
const shipping = reactive<ShippingSettingsInput>(JSON.parse(JSON.stringify(savedShipping.value)))

function addFormat() {
  const empty = () => ({ economy: null, priority: null })
  shipping.formats.push({ id: null, name: '', maxWeightG: null, rates: { CH: empty(), EU: empty(), WORLD: empty() } })
}

function removeFormat(index: number) {
  const format = shipping.formats[index]!
  if (format.id !== null && !window.confirm(`Supprimer « ${format.name} » ? Les produits qui l'utilisent ne pourront plus être envoyés par la poste tant que vous ne leur donnez pas un autre format.`)) return
  shipping.formats.splice(index, 1)
}

function move(index: number, by: number) {
  const [format] = shipping.formats.splice(index, 1)
  shipping.formats.splice(index + by, 0, format!)
}

// D'après ce qui est enregistré, pas ce qui est en train d'être tapé
const missing = computed(() => [
  !savedShop.value?.address && 'votre adresse',
  !savedShop.value?.terms && 'les conditions générales de vente',
  !savedShipping.value?.formats.length && 'les frais d\'envoi'
].filter(Boolean))

const saving = ref<'shop' | 'shipping' | null>(null)
async function save(what: 'shop' | 'shipping', action: () => Promise<void>) {
  saving.value = what
  try {
    await action()
    toast.add({ title: 'Réglages enregistrés', color: 'success', icon: 'i-lucide-check' })
  } catch (e) {
    const message = (e as { data?: { statusMessage?: string } }).data?.statusMessage
    toast.add({ title: 'Enregistrement impossible', description: message ?? 'Réessayez dans un instant.', color: 'error' })
  } finally {
    saving.value = null
  }
}

const saveShop = (event: FormSubmitEvent<ShopSettings>) => save('shop', async () => {
  savedShop.value = await $fetch('/api/admin/settings/shop', { method: 'PUT', body: event.data })
  Object.assign(shop, savedShop.value)
  clearNuxtData('shop') // coordonnées du pied de page
})

const saveShipping = (event: FormSubmitEvent<ShippingSettings>) => save('shipping', async () => {
  const saved = await $fetch('/api/admin/settings/shipping', { method: 'PUT', body: event.data })
  savedShipping.value = saved
  shipping.formats = JSON.parse(JSON.stringify(saved.formats))
})
</script>

<template>
  <UDashboardPanel>
    <template #header>
      <UDashboardNavbar title="Réglages">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <UAlert
          v-if="missing.length"
          color="warning"
          variant="subtle"
          icon="i-lucide-triangle-alert"
          :title="`À remplir avant l'ouverture de la boutique : ${missing.join(', ')}.`"
        />
        <UForm
          :schema="shopSettingsSchema"
          :state="shop"
          class="flex flex-col gap-6"
          @submit="saveShop"
        >
          <UPageCard
            title="Coordonnées"
            description="Affichées sur le site, dans le pied de page et sur la page Contact."
            variant="subtle"
          >
            <div class="grid gap-4 sm:grid-cols-2">
              <UFormField
                label="E-mail"
                name="email"
                help="Reçoit aussi les commandes et les demandes sur mesure."
                required
              >
                <UInput
                  v-model="shop.email"
                  type="email"
                  class="w-full"
                />
              </UFormField>
              <UFormField
                label="Téléphone"
                name="phone"
                help="Laissez vide pour ne pas l'afficher."
              >
                <UInput
                  v-model="shop.phone"
                  type="tel"
                  class="w-full"
                />
              </UFormField>
            </div>
            <UFormField
              label="Adresse"
              name="address"
              help="Visible par tout le monde : retrait sur place et mentions légales."
            >
              <UInput
                v-model="shop.address"
                placeholder="Rue et numéro, code postal et localité"
                class="w-full"
              />
            </UFormField>
          </UPageCard>

          <UPageCard
            title="Textes"
            description="Les retours à la ligne sont conservés sur le site."
            variant="subtle"
          >
            <UFormField
              label="Présentation (page « À propos »)"
              name="about"
              help="Vide : un texte par défaut est affiché."
            >
              <UTextarea
                v-model="shop.about"
                :rows="5"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Conditions générales de vente"
              name="terms"
            >
              <UTextarea
                v-model="shop.terms"
                :rows="10"
                class="w-full"
              />
            </UFormField>
          </UPageCard>
          <UButton
            type="submit"
            label="Enregistrer les coordonnées et les textes"
            icon="i-lucide-save"
            :loading="saving === 'shop'"
            class="self-end"
          />
        </UForm>

        <AdminSiteMedia />

        <UForm
          :schema="shippingSettingsSchema"
          :state="shipping"
          class="flex flex-col gap-6"
          @submit="saveShipping"
        >
          <UPageCard
            title="Colis et frais d'envoi"
            description="Du plus petit au plus grand. Un prix vide veut dire que cet envoi n'est pas proposé."
            variant="subtle"
          >
            <UAlert
              v-if="!shipping.formats.length"
              color="warning"
              variant="subtle"
              icon="i-lucide-triangle-alert"
              title="Aucun format de colis : les clients ne peuvent choisir que le retrait sur place."
            />

            <div
              v-for="(format, i) in shipping.formats"
              :key="format.id ?? `nouveau-${i}`"
              class="flex flex-col gap-4 rounded-md border border-default bg-default p-4"
            >
              <div class="flex flex-wrap items-start gap-4">
                <UFormField
                  label="Nom"
                  :name="`formats.${i}.name`"
                  class="flex-[1_1_220px]"
                  required
                >
                  <UInput
                    v-model="format.name"
                    placeholder="ex. Petit colis (≤ 2 kg)"
                    class="w-full"
                  />
                </UFormField>
                <UFormField
                  label="Poids maximum (grammes)"
                  :name="`formats.${i}.maxWeightG`"
                  class="flex-[0_1_200px]"
                >
                  <UInputNumber
                    v-model="format.maxWeightG"
                    :min="1"
                    :step="500"
                    :step-snapping="false"
                    placeholder="Illimité"
                    class="w-full"
                  />
                </UFormField>
                <div class="flex gap-1 self-end">
                  <UButton
                    icon="i-lucide-arrow-up"
                    color="neutral"
                    variant="ghost"
                    aria-label="Monter ce format"
                    :disabled="i === 0"
                    @click="move(i, -1)"
                  />
                  <UButton
                    icon="i-lucide-arrow-down"
                    color="neutral"
                    variant="ghost"
                    aria-label="Descendre ce format"
                    :disabled="i === shipping.formats.length - 1"
                    @click="move(i, 1)"
                  />
                  <UButton
                    icon="i-lucide-trash-2"
                    color="error"
                    variant="ghost"
                    aria-label="Supprimer ce format"
                    @click="removeFormat(i)"
                  />
                </div>
              </div>

              <div class="grid gap-4 sm:grid-cols-3">
                <fieldset
                  v-for="zone in zones"
                  :key="zone"
                  class="flex flex-col gap-2"
                >
                  <legend class="mb-2 text-sm font-semibold">
                    {{ ZONE_LABELS[zone] }}
                  </legend>
                  <UFormField
                    v-for="service in (['economy', 'priority'] as const)"
                    :key="service"
                    :label="service === 'economy' ? 'Economy (CHF)' : 'Priority (CHF)'"
                    :name="`formats.${i}.rates.${zone}.${service}`"
                  >
                    <PriceInput
                      v-model="format.rates[zone][service]"
                      placeholder="Pas proposé"
                      class="w-full"
                    />
                  </UFormField>
                </fieldset>
              </div>
            </div>

            <UButton
              label="Ajouter un format de colis"
              icon="i-lucide-plus"
              color="neutral"
              variant="outline"
              class="self-start"
              @click="addFormat"
            />
          </UPageCard>
          <UButton
            type="submit"
            label="Enregistrer les frais d'envoi"
            icon="i-lucide-save"
            :loading="saving === 'shipping'"
            class="self-end"
          />
        </UForm>
      </div>
    </template>
  </UDashboardPanel>
</template>
