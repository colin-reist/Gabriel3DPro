<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'
import { FINISH_RULE, isFinishAllowed } from '#shared/finishes'
import { productSchema, slugify } from '#shared/schemas/product'
import type { ProductInput } from '#shared/schemas/product'

definePageMeta({ layout: 'admin', middleware: 'admin' })

const route = useRoute()
const toast = useToast()

const isNew = route.params.id === 'nouveau'
const productId = isNew ? null : Number(route.params.id)

const { data: options } = await useFetch('/api/admin/options')

const state = reactive<ProductInput>({
  name: '',
  slug: '',
  description: '',
  material: null,
  finitionId: null,
  price: 0,
  oldPrice: null,
  priceNote: null,
  isNew: true,
  isActive: false,
  sortOrder: 0,
  shippingFormatId: null,
  weightG: null,
  colors: []
})

if (productId) {
  const { data, error } = await useFetch(`/api/admin/products/${productId}`)
  if (error.value || !data.value) {
    throw createError({ status: 404, statusMessage: 'Produit introuvable', fatal: true })
  }
  const { id: _id, ...product } = data.value
  Object.assign(state, product)
}

useSeoMeta({ title: () => `${isNew ? 'Nouveau produit' : state.name} · Admin` })

// L'adresse de la page suit le nom, tant qu'on ne l'a pas modifiée à la main
const slugEdited = ref(!isNew)
watch(() => state.name, (name) => {
  if (!slugEdited.value) state.slug = slugify(name)
})

// Promotion : l'ancien prix n'est saisi que si la case est cochée
const onSale = ref(state.oldPrice !== null)
watch(onSale, (value) => {
  state.oldPrice = value ? (state.oldPrice ?? Math.ceil(state.price * 1.2)) : null
})

const materialItems = computed(() => (options.value?.materials ?? []).map(m => m.name))
const finitionItems = computed(() => [
  { label: 'Aucune', value: null },
  ...(options.value?.finitions ?? []).map(f => ({
    label: f.name,
    value: f.id,
    disabled: !isFinishAllowed(state.material, f.name)
  }))
])
// Matériau changé après coup : la finition choisie peut devenir impossible
const finishError = computed(() => {
  const finition = options.value?.finitions.find(f => f.id === state.finitionId)
  return finition && !isFinishAllowed(state.material, finition.name) ? `${FINISH_RULE}.` : undefined
})
const shippingItems = computed(() => [
  { label: 'Non défini', value: null },
  ...(options.value?.shippingFormats ?? []).map(f => ({ label: f.name, value: f.id }))
])

// Coloris : proposé ou non, puis en stock ou épuisé
function colorEntry(colorisId: number) {
  return state.colors.find(c => c.colorisId === colorisId)
}
function toggleColor(colorisId: number, offered: boolean) {
  if (offered && !colorEntry(colorisId)) state.colors.push({ colorisId, inStock: true })
  if (!offered) state.colors = state.colors.filter(c => c.colorisId !== colorisId)
}
function setColorStock(colorisId: number, inStock: boolean) {
  const entry = colorEntry(colorisId)
  if (entry) entry.inStock = inStock
}

const saving = ref(false)

async function onSubmit(event: FormSubmitEvent<ProductInput>) {
  if (finishError.value) {
    toast.add({ title: 'Finition impossible', description: finishError.value, color: 'error', icon: 'i-lucide-circle-alert' })
    return
  }
  saving.value = true
  try {
    if (productId) {
      await $fetch(`/api/admin/products/${productId}`, { method: 'PUT', body: event.data })
      toast.add({ title: 'Produit enregistré', color: 'success', icon: 'i-lucide-check' })
    } else {
      const { id } = await $fetch('/api/admin/products', { method: 'POST', body: event.data })
      toast.add({ title: 'Produit créé', color: 'success', icon: 'i-lucide-check' })
      await navigateTo(`/admin/produits/${id}`, { replace: true })
    }
  } catch (e) {
    const err = e as { data?: { statusMessage?: string } }
    toast.add({
      title: 'Le produit n\'a pas été enregistré',
      description: err.data?.statusMessage ?? 'Vérifiez les champs et réessayez.',
      color: 'error',
      icon: 'i-lucide-circle-alert'
    })
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <UDashboardPanel>
    <template #header>
      <UDashboardNavbar :title="isNew ? 'Nouveau produit' : state.name">
        <template #leading>
          <UButton
            to="/admin/produits"
            icon="i-lucide-arrow-left"
            color="neutral"
            variant="ghost"
            aria-label="Retour à la liste"
          />
        </template>
        <template #right>
          <UButton
            v-if="!isNew && state.isActive"
            :to="`/boutique/${state.slug}`"
            target="_blank"
            label="Voir sur le site"
            icon="i-lucide-external-link"
            color="neutral"
            variant="outline"
            aria-label="Voir sur le site"
            :ui="{ label: 'max-sm:hidden' }"
          />
          <UButton
            type="submit"
            form="product-form"
            :label="isNew ? 'Créer le produit' : 'Enregistrer'"
            icon="i-lucide-save"
            :loading="saving"
          />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <UForm
        id="product-form"
        :schema="productSchema"
        :state="state"
        class="mx-auto grid w-full max-w-5xl gap-6 lg:grid-cols-[1fr_320px]"
        @submit="onSubmit"
      >
        <div class="flex flex-col gap-6">
          <UPageCard
            title="Informations"
            variant="subtle"
          >
            <UFormField
              label="Nom du produit"
              name="name"
              required
            >
              <UInput
                v-model="state.name"
                size="lg"
                class="w-full"
              />
            </UFormField>

            <UFormField
              label="Adresse de la page"
              name="slug"
              :description="`gabrielferrara-3dpro.ch/boutique/${state.slug || '…'}`"
              required
            >
              <UInput
                v-model="state.slug"
                class="w-full"
                @input="slugEdited = true"
              />
            </UFormField>

            <UFormField
              label="Description"
              name="description"
            >
              <UTextarea
                v-model="state.description"
                :rows="5"
                class="w-full"
              />
            </UFormField>

            <div class="grid gap-4 sm:grid-cols-2">
              <UFormField
                label="Matériau"
                name="material"
                help="Pas affiché dans la boutique. Écrivez-le dans la description si le client doit le savoir."
              >
                <USelect
                  :model-value="state.material ?? undefined"
                  :items="materialItems"
                  placeholder="Choisir"
                  class="w-full"
                  @update:model-value="state.material = $event || null"
                />
              </UFormField>
              <UFormField
                label="Finition"
                name="finitionId"
                help="Lissage et sablage : ABS ou ASA uniquement."
                :error="finishError"
              >
                <USelect
                  v-model="state.finitionId"
                  :items="finitionItems"
                  class="w-full"
                />
              </UFormField>
            </div>
          </UPageCard>

          <UPageCard
            title="Photos"
            description="La première photo est la photo principale, affichée dans la boutique. Les photos sont redimensionnées automatiquement et leur position GPS est supprimée."
            variant="subtle"
          >
            <AdminProductImages
              v-if="productId"
              :product-id="productId"
            />
            <p
              v-else
              class="text-sm text-muted"
            >
              Créez d'abord le produit, puis ajoutez ses photos.
            </p>
          </UPageCard>

          <UPageCard
            title="Modèle 3D"
            description="Le client peut faire tourner la pièce dans la boutique. Un fichier STEP en plusieurs couleurs garde ses couleurs ; une pièce d'une seule couleur prend le coloris choisi par le client."
            variant="subtle"
          >
            <AdminProductModel
              v-if="productId"
              :product-id="productId"
            />
            <p
              v-else
              class="text-sm text-muted"
            >
              Créez d'abord le produit, puis ajoutez son fichier 3D.
            </p>
          </UPageCard>

          <UPageCard
            title="Coloris et stock"
            description="Cochez les coloris proposés, puis indiquez s'ils sont disponibles. Un coloris épuisé reste visible mais ne peut pas être commandé."
            variant="subtle"
          >
            <ul class="divide-y divide-default">
              <li
                v-for="c in options?.coloris ?? []"
                :key="c.id"
                class="flex items-center gap-3 py-2.5"
              >
                <UCheckbox
                  :model-value="!!colorEntry(c.id)"
                  :aria-label="`Proposer le coloris ${c.name}`"
                  @update:model-value="toggleColor(c.id, $event === true)"
                />
                <span
                  class="size-6 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/20%)]"
                  :style="{ backgroundColor: c.hex ?? '#CCCCCC' }"
                />
                <span class="flex-1 font-medium">{{ c.name }}</span>
                <template v-if="colorEntry(c.id)">
                  <span class="text-sm text-muted">{{ colorEntry(c.id)!.inStock ? 'En stock' : 'Épuisé' }}</span>
                  <USwitch
                    :model-value="colorEntry(c.id)!.inStock"
                    :aria-label="`${c.name} en stock`"
                    @update:model-value="setColorStock(c.id, $event)"
                  />
                </template>
              </li>
            </ul>
          </UPageCard>
        </div>

        <div class="flex flex-col gap-6">
          <UPageCard
            title="Visibilité"
            variant="subtle"
          >
            <USwitch
              v-model="state.isActive"
              label="En ligne sur le site"
              :description="state.isActive ? 'Les visiteurs voient ce produit.' : 'Le produit est masqué.'"
            />
            <USwitch
              v-model="state.isNew"
              label="Badge « Nouveau »"
            />
            <UFormField
              label="Position dans la boutique"
              name="sortOrder"
              description="Les plus petits nombres s'affichent en premier."
            >
              <UInputNumber
                v-model="state.sortOrder"
                :min="0"
                class="w-full"
              />
            </UFormField>
          </UPageCard>

          <UPageCard
            title="Prix"
            variant="subtle"
          >
            <UFormField
              label="Prix (CHF)"
              name="price"
              required
            >
              <PriceInput
                :model-value="state.price"
                class="w-full"
                @update:model-value="state.price = $event ?? Number.NaN"
              />
            </UFormField>
            <UCheckbox
              v-model="onSale"
              label="En promotion"
            />
            <UFormField
              v-if="onSale"
              label="Ancien prix barré (CHF)"
              name="oldPrice"
            >
              <PriceInput
                v-model="state.oldPrice"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Précision (facultatif)"
              name="priceNote"
              description="Par exemple « le lot » ou « selon taille »."
            >
              <UInput
                :model-value="state.priceNote ?? undefined"
                class="w-full"
                @update:model-value="state.priceNote = String($event ?? '').trim() || null"
              />
            </UFormField>
          </UPageCard>

          <UPageCard
            title="Envoi"
            variant="subtle"
          >
            <UFormField
              label="Format du colis"
              name="shippingFormatId"
              help="Sans format, le client ne peut choisir que le retrait sur place."
            >
              <USelect
                v-model="state.shippingFormatId"
                :items="shippingItems"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Poids (grammes)"
              name="weightG"
            >
              <UInputNumber
                v-model="state.weightG"
                :min="0"
                :step="10"
                :step-snapping="false"
                class="w-full"
              />
            </UFormField>
          </UPageCard>
        </div>
      </UForm>
    </template>
  </UDashboardPanel>
</template>
