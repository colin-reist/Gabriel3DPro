<script setup lang="ts">
// Fichier 3D d'un produit dans l'admin : envoi, aperçu et suppression.
// Un seul fichier par produit ; en envoyer un nouveau remplace l'ancien.
// Un STEP est d'abord converti ici, dans le navigateur, pour garder ses couleurs.
import { MAX_MODEL_MB } from '#shared/models'

const props = defineProps<{ productId: number }>()

const toast = useToast()
const { data: model } = await useFetch(`/api/admin/products/${props.productId}/model`, { default: () => ({ url: null as string | null }) })

const file = ref<File | null>(null)
const uploading = ref(false)
const converting = ref(false)
const busy = ref(false)

function errorMessage(e: unknown, fallback: string) {
  return (e as { data?: { statusMessage?: string } }).data?.statusMessage ?? fallback
}

// Dès qu'un fichier est déposé, on l'envoie
watch(file, async (selected) => {
  if (!selected) return
  uploading.value = true
  try {
    let toSend = selected
    if (/\.(step|stp)$/i.test(selected.name)) {
      converting.value = true
      try {
        toSend = await stepToGlb(selected)
      } catch {
        toast.add({ title: 'Fichier STEP illisible', description: 'Exportez-le à nouveau depuis votre logiciel 3D, puis réessayez.', color: 'error' })
        return
      } finally {
        converting.value = false
      }
    }
    if (toSend.size > MAX_MODEL_MB * 1024 * 1024) {
      toast.add({ title: 'Fichier trop lourd', description: `L'aperçu 3D dépasse ${MAX_MODEL_MB} Mo.`, color: 'error' })
      return
    }
    const body = new FormData()
    body.append('file', toSend)
    model.value = await $fetch(`/api/admin/products/${props.productId}/model`, { method: 'POST', body })
    toast.add({ title: 'Fichier 3D enregistré', color: 'success', icon: 'i-lucide-check' })
  } catch (e) {
    toast.add({ title: 'Envoi impossible', description: errorMessage(e, 'Réessayez avec un autre fichier.'), color: 'error' })
  } finally {
    uploading.value = false
    file.value = null
  }
})

async function remove() {
  if (!window.confirm('Supprimer le fichier 3D ? L\'aperçu 3D disparaîtra de la boutique.')) return
  busy.value = true
  try {
    model.value = await $fetch(`/api/admin/products/${props.productId}/model`, { method: 'DELETE' })
    toast.add({ title: 'Fichier 3D supprimé', color: 'success', icon: 'i-lucide-check' })
  } catch (e) {
    toast.add({ title: 'Suppression impossible', description: errorMessage(e, ''), color: 'error' })
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div
      v-if="model.url"
      class="overflow-hidden rounded-md border border-default bg-default"
    >
      <!-- :key recrée l'aperçu quand le fichier change -->
      <PrintedModel
        :key="model.url"
        :src="model.url"
        :print="false"
        label="Aperçu du fichier 3D"
        class="aspect-square w-full bg-elevated sm:aspect-video"
      />
      <div class="flex justify-end p-1.5">
        <UButton
          icon="i-lucide-trash-2"
          label="Supprimer"
          color="error"
          variant="ghost"
          size="sm"
          :disabled="busy || uploading"
          @click="remove"
        />
      </div>
    </div>

    <UFileUpload
      v-model="file"
      accept=".step,.stp,.stl"
      icon="i-lucide-box"
      :label="converting ? 'Préparation de l\'aperçu 3D…' : uploading ? 'Envoi en cours…' : model.url ? 'Déposez un autre fichier pour remplacer celui-ci' : 'Déposez le fichier 3D ici'"
      description="ou cliquez pour le choisir · STEP conseillé (garde les couleurs) ou STL"
      :disabled="uploading"
      :preview="false"
      class="min-h-32 w-full"
    />
  </div>
</template>
