<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'
import { checkoutSchema } from '#shared/schemas/order'
import type { CheckoutData, CheckoutInput } from '#shared/schemas/order'
import { COUNTRY_CODES } from '#shared/shipping'

useSeoMeta({ title: 'Commande', robots: 'noindex' })

const cart = useCart()
const toast = useToast()

if (!cart.lines.value.length) await navigateTo('/panier')

const state = reactive<CheckoutInput>({
  mode: 'economy',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  street: '',
  zip: '',
  city: '',
  country: 'CH',
  notes: '',
  acceptTerms: false
})

// Le récapitulatif suit le service et le pays choisis
const { data: quote, status, error: quoteError, refresh } = await useFetch('/api/cart/quote', {
  method: 'POST',
  body: computed(() => ({ lines: cart.lines.value, delivery: { mode: state.mode, country: state.country } })),
  watch: [cart.lines, () => state.mode, () => state.country]
})

const regionNames = new Intl.DisplayNames(['fr'], { type: 'region' })
const countries = [
  ...COUNTRY_CODES.slice(0, 2),
  ...COUNTRY_CODES.slice(2).sort((a, b) => regionNames.of(a)!.localeCompare(regionNames.of(b)!, 'fr'))
].map(code => ({ label: regionNames.of(code)!, value: code }))

const deliveryItems = computed(() => (quote.value?.options ?? []).map(o => ({
  value: o.mode,
  label: o.label,
  description: o.mode === 'pickup'
    ? `Gratuit · ${quote.value?.pickupAddress || 'adresse communiquée par e-mail'}`
    : o.price === null ? 'Indisponible pour ce colis ou cette destination' : formatPrice(o.price),
  disabled: o.price === null
})))

const shipsByPost = computed(() => state.mode !== 'pickup')
const abroad = computed(() => shipsByPost.value && quote.value?.zone !== 'CH')

const submitting = ref(false)
const requestId = ref('')
const title = useTemplateRef('title')
// Copie de la commande passée : le panier est vidé, mais la confirmation garde le détail
const placed = ref<{ id: number, email: string, total: number, pickupAddress: string | null } | null>(null)

// Formulaire ou panier modifié : ce n'est plus la même commande
watch([state, cart.lines], () => {
  requestId.value = ''
}, { deep: true })

async function onSubmit(event: FormSubmitEvent<CheckoutData>) {
  const total = quote.value?.total
  if (total === null || total === undefined) return
  submitting.value = true
  // Gardé en cas de nouvel essai : le serveur reconnaît la même commande
  requestId.value ||= crypto.randomUUID()
  try {
    const { id } = await $fetch('/api/checkout', {
      method: 'POST',
      body: { lines: cart.lines.value, customer: event.data, expectedTotal: total, requestId: requestId.value }
    })
    placed.value = {
      id,
      email: event.data.email,
      total,
      pickupAddress: event.data.mode === 'pickup' ? quote.value?.pickupAddress || 'adresse communiquée par e-mail' : null
    }
    cart.clear()
    // Le formulaire disparaît : le focus sur le titre annonce la confirmation et remonte la page
    await nextTick()
    title.value?.focus()
  } catch (e) {
    const data = (e as { data?: { statusMessage?: string } }).data
    toast.add({ title: 'Commande impossible', description: data?.statusMessage ?? 'Réessayez dans un instant.', color: 'error' })
    await refresh() // prix ou disponibilité à jour dans le récapitulatif
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="mx-auto max-w-(--ui-container) px-4 pt-14 pb-24 sm:px-8">
    <UBreadcrumb
      :items="[{ label: 'Panier', to: '/panier' }, { label: 'Commande' }]"
      class="mb-4"
    />
    <h1
      ref="title"
      tabindex="-1"
      class="text-6xl outline-none"
    >
      {{ placed ? 'Merci pour votre commande' : 'Commande' }}
    </h1>

    <section
      v-if="placed"
      class="mt-9 flex max-w-[60ch] flex-col gap-4"
    >
      <p class="font-display text-[28px] font-bold">
        Commande n° {{ placed.id }} · {{ formatPrice(placed.total) }}
      </p>
      <p>
        Gabriel vous envoie les informations de paiement (TWINT ou facture) à l'adresse
        <strong class="font-semibold">{{ placed.email }}</strong>.
      </p>
      <p v-if="placed.pickupAddress">
        Retrait sur place : {{ placed.pickupAddress }}.
      </p>
      <UButton
        to="/boutique"
        label="Retour à la boutique"
        size="lg"
        class="self-start"
      />
    </section>

    <div
      v-else
      class="mt-9 grid items-start gap-10 lg:grid-cols-[1fr_380px]"
    >
      <UForm
        :schema="checkoutSchema"
        :state="state"
        class="flex flex-col gap-8"
        @submit="onSubmit"
      >
        <section class="flex flex-col gap-4">
          <h2 class="text-[28px]">
            1. Livraison
          </h2>
          <LoadError
            v-if="quoteError"
            title="Impossible de calculer votre commande"
            @retry="refresh()"
          />
          <UFormField
            v-else
            name="mode"
          >
            <URadioGroup
              v-model="state.mode"
              :items="deliveryItems"
              legend="Mode de livraison"
              variant="card"
              class="w-full"
            />
          </UFormField>
          <p
            v-if="quote?.parcel && shipsByPost"
            class="text-sm text-muted"
          >
            Format du colis : {{ quote.parcel.toLowerCase() }}.
          </p>
        </section>

        <section class="flex flex-col gap-4">
          <h2 class="text-[28px]">
            2. Coordonnées
          </h2>
          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField
              label="Prénom"
              name="firstName"
              required
            >
              <UInput
                v-model="state.firstName"
                autocomplete="given-name"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Nom"
              name="lastName"
              required
            >
              <UInput
                v-model="state.lastName"
                autocomplete="family-name"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="E-mail"
              name="email"
              description="Pour la confirmation et le suivi du colis."
              required
            >
              <UInput
                v-model="state.email"
                type="email"
                autocomplete="email"
                class="w-full"
              />
            </UFormField>
            <UFormField
              label="Téléphone"
              name="phone"
              hint="Facultatif"
            >
              <UInput
                v-model="state.phone"
                type="tel"
                autocomplete="tel"
                class="w-full"
              />
            </UFormField>
          </div>

          <template v-if="shipsByPost">
            <UFormField
              label="Rue et numéro"
              name="street"
              required
            >
              <UInput
                v-model="state.street"
                autocomplete="street-address"
                class="w-full"
              />
            </UFormField>
            <div class="grid gap-4 sm:grid-cols-[140px_1fr]">
              <UFormField
                label="Code postal"
                name="zip"
                required
              >
                <UInput
                  v-model="state.zip"
                  autocomplete="postal-code"
                  class="w-full"
                />
              </UFormField>
              <UFormField
                label="Localité"
                name="city"
                required
              >
                <UInput
                  v-model="state.city"
                  autocomplete="address-level2"
                  class="w-full"
                />
              </UFormField>
            </div>
          </template>
          <UFormField
            label="Pays"
            name="country"
            :description="shipsByPost ? undefined : 'Pour la facture.'"
            required
          >
            <USelectMenu
              v-model="state.country"
              :items="countries"
              value-key="value"
              class="w-full"
            />
          </UFormField>
          <UAlert
            v-if="abroad"
            color="warning"
            variant="subtle"
            icon="i-lucide-info"
            title="Envoi hors de Suisse : la douane et les éventuels frais d'importation sont à la charge du destinataire."
          />

          <UFormField
            label="Remarque"
            name="notes"
            hint="Facultatif"
          >
            <UTextarea
              v-model="state.notes"
              :rows="3"
              placeholder="Précision sur la livraison, le coloris…"
              class="w-full"
            />
          </UFormField>
        </section>

        <section class="flex flex-col gap-5">
          <h2 class="text-[28px]">
            3. Confirmation
          </h2>
          <UFormField name="acceptTerms">
            <UCheckbox v-model="state.acceptTerms">
              <template #label>
                J'ai lu et j'accepte les
                <!-- Texte collé aux balises : sinon une espace apparaît avant le point -->
                <!-- eslint-disable vue/multiline-html-element-content-newline -->
                <ULink
                  to="/cgv"
                  target="_blank"
                  class="font-medium underline"
                >conditions générales de vente</ULink>.
                <!-- eslint-enable vue/multiline-html-element-content-newline -->
              </template>
            </UCheckbox>
          </UFormField>
          <p class="text-sm text-muted">
            Vous ne payez rien maintenant : Gabriel vous envoie les informations de paiement (TWINT ou facture) par e-mail.
          </p>
          <UButton
            type="submit"
            label="Passer la commande"
            size="xl"
            :loading="submitting"
            :disabled="status === 'pending' || typeof quote?.total !== 'number' || !!quote.problems.length"
            class="self-start font-display text-[21px] font-bold"
          />
        </section>
      </UForm>

      <aside class="flex flex-col gap-4 rounded-md border border-default bg-default p-6 lg:sticky lg:top-6">
        <h2 class="text-[28px]">
          Récapitulatif
        </h2>
        <ul class="flex flex-col gap-3">
          <li
            v-for="line in quote?.lines ?? []"
            :key="`${line.slug}-${line.color?.name}`"
            class="flex gap-3 text-sm"
          >
            <span class="font-semibold">{{ line.quantity }} ×</span>
            <span class="flex-1">
              {{ line.name }}<template v-if="line.color">, {{ line.color.name.toLowerCase() }}</template>
              <span
                v-if="line.problem"
                class="block text-error"
              >{{ line.problem }}</span>
            </span>
            <span>{{ line.problem ? '–' : formatPrice(line.total) }}</span>
          </li>
        </ul>
        <USeparator />
        <dl class="flex flex-col gap-2">
          <div class="flex justify-between">
            <dt>Sous-total</dt>
            <dd>{{ formatPrice(quote?.subtotal ?? 0) }}</dd>
          </div>
          <div class="flex justify-between">
            <dt>{{ quote?.options.find(o => o.mode === state.mode)?.label ?? 'Livraison' }}</dt>
            <dd>{{ quote?.shipping === null || quote?.shipping === undefined ? '–' : quote.shipping === 0 ? 'Gratuit' : formatPrice(quote.shipping) }}</dd>
          </div>
          <div class="flex justify-between font-display text-[26px] font-bold">
            <dt>Total</dt>
            <dd>{{ quote?.total === null || quote?.total === undefined ? '–' : formatPrice(quote.total) }}</dd>
          </div>
        </dl>
        <p class="text-xs text-muted">
          Prix en francs suisses. Imprimé à la commande, expédié en quelques jours.
        </p>
        <ul
          v-if="quote?.problems.length"
          class="flex flex-col gap-1 text-sm font-medium text-error"
        >
          <li
            v-for="problem in quote.problems"
            :key="problem"
          >
            {{ problem }}
          </li>
        </ul>
      </aside>
    </div>
  </div>
</template>
