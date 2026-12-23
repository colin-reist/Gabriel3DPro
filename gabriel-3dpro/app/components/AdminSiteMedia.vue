<script setup lang="ts">
import { SITE_MEDIA_DEFAULTS } from '#shared/site-media'
import type { SiteMediaSlot } from '#shared/site-media'

// Photos des finitions et modèle 3D : chaque envoi est enregistré tout de suite
const toast = useToast()
const media = await useSiteMedia()

const finishes: { slot: SiteMediaSlot, title: string }[] = [
  { slot: 'finition-standard', title: 'Standard' },
  { slot: 'finition-lissee', title: 'Lissée' },
  { slot: 'finition-sablee', title: 'Sablée' }
]

const busy = ref<SiteMediaSlot | null>(null)
const isDefault = (slot: SiteMediaSlot) => media.value[slot] === SITE_MEDIA_DEFAULTS[slot]

async function run(slot: SiteMediaSlot, done: string, action: () => Promise<typeof media.value>) {
  busy.value = slot
  try {
    media.value = await action()
    toast.add({ title: done, color: 'success', icon: 'i-lucide-check' })
  } catch (e) {
    toast.add({ title: 'Modification impossible', description: uploadErrorMessage(e), color: 'error' })
  } finally {
    busy.value = null
  }
}

function send(slot: SiteMediaSlot, file: unknown) {
  if (!(file instanceof File)) return
  return run(slot, slot === 'modele' ? 'Modèle 3D remplacé' : 'Photo remplacée', async () => {
    const body = new FormData()
    body.append('file', slot === 'modele' ? await prepareModelFile(file) : file)
    return await $fetch(`/api/admin/settings/media/${slot}`, { method: 'POST', body })
  })
}

const reset = (slot: SiteMediaSlot) => run(slot, 'Fichier d\'origine remis', () =>
  $fetch(`/api/admin/settings/media/${slot}`, { method: 'DELETE' }))
</script>

<template>
  <UPageCard
    title="Photos et modèle 3D du site"
    description="Déposez un fichier pour remplacer celui qui est affiché. C'est enregistré tout de suite."
    variant="subtle"
  >
    <h3 class="text-base font-semibold">
      Photos des finitions (accueil)
    </h3>
    <p class="text-sm text-muted">
      Idéalement la même pièce, prise sous le même angle. Les photos sont recadrées en hauteur (4:5).
    </p>
    <div class="grid gap-4 sm:grid-cols-3">
      <div
        v-for="finish in finishes"
        :key="finish.slot"
        class="grid grid-cols-[7rem_1fr] items-center gap-x-4 gap-y-2 sm:grid-cols-1 sm:content-start"
      >
        <img
          :src="media[finish.slot]"
          :alt="`Photo actuelle de la finition ${finish.title.toLowerCase()}`"
          width="800"
          height="1000"
          class="aspect-4/5 w-full rounded-md bg-elevated object-cover"
        >
        <div class="flex flex-col items-start gap-2">
          <p class="font-medium">
            {{ finish.title }}
          </p>
          <UFileUpload
            v-slot="{ open }"
            :model-value="null"
            accept="image/jpeg,image/png,image/webp,image/avif"
            @update:model-value="send(finish.slot, $event)"
          >
            <UButton
              label="Remplacer"
              icon="i-lucide-image-up"
              color="neutral"
              variant="outline"
              :aria-label="`Remplacer la photo ${finish.title}`"
              :loading="busy === finish.slot"
              :disabled="busy !== null"
              @click="open()"
            />
          </UFileUpload>
          <UButton
            v-if="!isDefault(finish.slot)"
            label="Photo d'origine"
            icon="i-lucide-undo-2"
            color="neutral"
            variant="ghost"
            size="sm"
            :disabled="busy !== null"
            @click="reset(finish.slot)"
          />
        </div>
      </div>
    </div>

    <h3 class="mt-4 text-base font-semibold">
      Modèle 3D (accueil, À propos et Sur mesure)
    </h3>
    <PrintedModel
      :key="media.modele"
      :src="media.modele"
      :print="false"
      label="Modèle 3D affiché sur le site"
      class="h-64 w-full rounded-md bg-inverted"
    />
    <UFileUpload
      :model-value="null"
      accept=".step,.stp,.stl"
      icon="i-lucide-box"
      :label="busy === 'modele' ? 'Préparation du modèle 3D…' : 'Déposez un autre modèle 3D'"
      description="STEP conseillé (garde les couleurs) ou STL. Un gros fichier peut demander une minute."
      :disabled="busy !== null"
      :preview="false"
      class="min-h-32 w-full"
      @update:model-value="send('modele', $event)"
    />
    <UButton
      v-if="!isDefault('modele')"
      label="Remettre le modèle d'origine"
      icon="i-lucide-undo-2"
      color="neutral"
      variant="ghost"
      size="sm"
      class="self-start"
      :disabled="busy !== null"
      @click="reset('modele')"
    />
  </UPageCard>
</template>
