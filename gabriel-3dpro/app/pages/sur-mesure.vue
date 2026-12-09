<script setup lang="ts">
import type { FormError, FormSubmitEvent } from '@nuxt/ui'

useSeoMeta({ title: 'Sur mesure' })

const toast = useToast()

const state = reactive({
  name: '',
  email: '',
  description: '',
  dimensions: '',
  material: 'Je ne sais pas',
  file: undefined as File | undefined
})

const materials = ['Je ne sais pas', 'PLA', 'PETG', 'ASA / ABS', 'TPU (souple)']

function validate(s: typeof state): FormError[] {
  const errors: FormError[] = []
  if (!s.name) errors.push({ name: 'name', message: 'Indiquez votre nom' })
  if (!s.email.includes('@')) errors.push({ name: 'email', message: 'Adresse e-mail invalide' })
  if (s.description.length < 20) errors.push({ name: 'description', message: 'Décrivez votre projet en quelques phrases (20 caractères min.)' })
  return errors
}

function onSubmit(event: FormSubmitEvent<typeof state>) {
  // L'envoi réel (e-mail à Gabriel) sera branché plus tard
  console.log(event.data)
  toast.add({
    title: 'Demande envoyée',
    description: 'Gabriel vous répond avec un prix et un délai sous 48 heures ouvrables.',
    color: 'success',
    icon: 'i-lucide-check'
  })
}
</script>

<template>
  <div class="mx-auto grid max-w-(--ui-container) gap-14 px-4 pt-14 pb-24 sm:px-8 lg:grid-cols-[1fr_380px]">
    <div>
      <h1 class="text-6xl">
        Impression sur mesure
      </h1>
      <p class="mt-3 max-w-[58ch] text-[19px] text-muted">
        Envoyez votre fichier ou décrivez votre idée. Gabriel vous fait une offre, puis le paiement se fait sur facture QR.
      </p>

      <UForm
        :state="state"
        :validate="validate"
        class="mt-9 flex flex-col gap-5 rounded-md border border-default bg-default p-6 sm:p-8"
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
              size="lg"
              class="w-full"
            />
          </UFormField>
        </div>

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
          label="Fichier 3D (facultatif)"
          name="file"
          description="STL, STEP ou 3MF"
        >
          <UFileUpload
            v-model="state.file"
            accept=".stl,.step,.stp,.3mf"
            label="Déposez votre fichier ici"
            description="ou cliquez pour le choisir"
            icon="i-lucide-box"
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
          >
            <USelect
              v-model="state.material"
              :items="materials"
              size="lg"
              class="w-full"
            />
          </UFormField>
        </div>

        <UButton
          type="submit"
          label="Envoyer la demande"
          size="xl"
          class="self-start font-display text-xl font-bold"
        />
      </UForm>
    </div>

    <aside class="self-start rounded-md bg-inverted p-8 text-inverted">
      <PrintedModel
        shape="cone"
        color="#C9963A"
        :interactive="false"
        label="Pièce en cours d'impression"
        class="aspect-square w-full"
      />
      <h2 class="mt-4 text-[28px]">
        Comment ça se passe
      </h2>
      <ol class="mt-3 list-decimal space-y-2 pl-5 text-(--ui-color-neutral-300)">
        <li>Vous envoyez votre demande.</li>
        <li>Gabriel répond avec un prix et un délai sous 48 h ouvrables.</li>
        <li>Vous validez, la pièce est imprimée.</li>
        <li>Facture QR, puis envoi par la Poste ou retrait sur place.</li>
      </ol>
    </aside>
  </div>
</template>
