<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'
import {
  customRequestSchema,
  MAX_REQUEST_FILE_MB,
  MAX_REQUEST_FILES,
  REQUEST_FILE_EXTENSIONS,
  REQUEST_MATERIALS
} from '#shared/schemas/custom-request'
import type { CustomRequestInput } from '#shared/schemas/custom-request'

useSeoMeta({ title: 'Sur mesure' })

const media = await useSiteMedia()

const toast = useToast()

const state = reactive<CustomRequestInput>({
  name: '',
  email: '',
  phone: '',
  description: '',
  dimensions: '',
  material: 'Je ne sais pas'
})
const files = ref<File[]>([])
const website = ref('') // piège à robots, invisible pour les visiteurs

const accept = REQUEST_FILE_EXTENSIONS.map(ext => `.${ext}`).join(',')
const fileError = computed(() => {
  if (files.value.length > MAX_REQUEST_FILES) return `${MAX_REQUEST_FILES} fichiers maximum`
  const tooBig = files.value.find(f => f.size > MAX_REQUEST_FILE_MB * 1024 * 1024)
  return tooBig ? `« ${tooBig.name} » dépasse ${MAX_REQUEST_FILE_MB} Mo` : undefined
})

const sending = ref(false)
const sentTo = ref<string>()

async function onSubmit(event: FormSubmitEvent<typeof state>) {
  if (fileError.value) return
  const body = new FormData()
  for (const [key, value] of Object.entries(event.data)) body.append(key, String(value ?? ''))
  body.append('website', website.value)
  for (const file of files.value) body.append('files', file)

  sending.value = true
  try {
    await $fetch('/api/custom-requests', { method: 'POST', body })
    sentTo.value = event.data.email
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (e) {
    const message = (e as { data?: { statusMessage?: string } }).data?.statusMessage
    toast.add({ title: 'Envoi impossible', description: message ?? 'Réessayez dans un instant.', color: 'error' })
  } finally {
    sending.value = false
  }
}

function reset() {
  Object.assign(state, { description: '', dimensions: '', material: 'Je ne sais pas' })
  files.value = []
  sentTo.value = undefined
}
</script>

<template>
  <div class="mx-auto grid max-w-(--ui-container) gap-6 px-4 lg:gap-14 pt-8 pb-14 sm:pt-14 sm:pb-24 sm:px-8 lg:grid-cols-[1fr_380px]">
    <div>
      <h1 class="text-4xl sm:text-6xl">
        Impression sur mesure
      </h1>
      <p class="mt-3 max-w-[58ch] text-[17px] sm:text-[19px] text-muted">
        Envoyez votre fichier ou décrivez votre idée. Nous vous faisons une offre, puis le paiement se fait sur facture QR.
      </p>

      <UAlert
        v-if="sentTo"
        color="success"
        variant="subtle"
        icon="i-lucide-check"
        title="Demande envoyée"
        :description="`Merci ! Nous vous répondons avec un prix et un délai sous 48 heures ouvrables. Une confirmation a été envoyée à ${sentTo}.`"
        :actions="[{ label: 'Envoyer une autre demande', color: 'success', variant: 'outline', onClick: reset }]"
        class="mt-9"
      />

      <UForm
        v-else
        :schema="customRequestSchema"
        :state="state"
        class="mt-6 flex flex-col gap-5 sm:mt-9 rounded-md border border-default bg-default p-4 sm:p-8"
        @submit="onSubmit"
      >
        <div class="grid gap-5 sm:grid-cols-2">
          <UFormField
            label="Nom"
            name="name"
            required
          >
            <UInput
              v-model="state.name"
              autocomplete="name"
              size="lg"
              class="w-full"
            />
          </UFormField>
          <UFormField
            label="E-mail"
            name="email"
            required
          >
            <UInput
              v-model="state.email"
              type="email"
              autocomplete="email"
              size="lg"
              class="w-full"
            />
          </UFormField>
        </div>

        <UFormField
          label="Téléphone"
          name="phone"
          hint="Facultatif"
          description="Si vous préférez être rappelé."
        >
          <UInput
            v-model="state.phone"
            type="tel"
            autocomplete="tel"
            size="lg"
            class="w-full sm:w-1/2"
          />
        </UFormField>

        <UFormField
          label="Votre projet"
          name="description"
          required
        >
          <UTextarea
            v-model="state.description"
            :rows="6"
            placeholder="Usage, forme, couleur souhaitée, quantité…"
            size="lg"
            class="w-full"
          />
        </UFormField>

        <UFormField
          label="Fichiers (facultatif)"
          name="files"
          :description="`Modèle 3D (STL, STEP, 3MF, OBJ), photo ou plan (JPG, PNG, PDF) · ${MAX_REQUEST_FILES} fichiers, ${MAX_REQUEST_FILE_MB} Mo max chacun`"
          :error="fileError"
        >
          <UFileUpload
            v-model="files"
            multiple
            :accept="accept"
            label="Déposez vos fichiers ici"
            description="ou cliquez pour les choisir"
            icon="i-lucide-box"
            layout="list"
            class="min-h-36 w-full"
          />
        </UFormField>

        <div class="grid gap-5 sm:grid-cols-2">
          <UFormField
            label="Dimensions approximatives"
            name="dimensions"
          >
            <UInput
              v-model="state.dimensions"
              placeholder="ex. 10 × 5 × 3 cm"
              size="lg"
              class="w-full"
            />
          </UFormField>
          <UFormField
            label="Matériau"
            name="material"
            help="Pour une pièce lissée ou sablée : ABS ou ASA uniquement."
          >
            <USelect
              v-model="state.material"
              :items="[...REQUEST_MATERIALS]"
              size="lg"
              class="w-full"
            />
          </UFormField>
        </div>

        <!-- Piège à robots : caché aux visiteurs et aux lecteurs d'écran -->
        <div
          class="sr-only"
          aria-hidden="true"
        >
          <label for="website">Ne pas remplir</label>
          <input
            id="website"
            v-model="website"
            type="text"
            name="website"
            tabindex="-1"
            autocomplete="off"
          >
        </div>

        <UButton
          type="submit"
          label="Envoyer la demande"
          size="xl"
          :loading="sending"
          class="justify-center font-display text-xl font-bold sm:self-start"
        />
      </UForm>
    </div>

    <aside class="self-start rounded-md bg-inverted p-5 text-inverted">
      <PrintedModel
        :src="media.modele"
        :print="false"
        :interactive="false"
        label="Exemple de modèle 3D"
        class="hidden aspect-square w-full lg:block"
      />
      <h2 class="text-[22px] lg:mt-4 lg:text-[28px]">
        Comment ça se passe
      </h2>
      <ol class="mt-3 list-decimal space-y-2 pl-5 text-(--ui-color-neutral-300)">
        <li>Vous envoyez votre demande.</li>
        <li>Nous vous répondons avec un prix et un délai sous 48 h ouvrables.</li>
        <li>Vous validez, la pièce est imprimée.</li>
        <li>Facture QR, puis envoi par la Poste ou retrait sur place.</li>
      </ol>
    </aside>
  </div>
</template>
