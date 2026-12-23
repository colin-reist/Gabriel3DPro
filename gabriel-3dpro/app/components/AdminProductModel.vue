<script setup lang="ts">
// Fichier 3D d'un produit dans l'admin : envoi, aperçu et suppression.
// Un seul fichier par produit ; en envoyer un nouveau remplace l'ancien.
// Un STEP est d'abord converti ici, dans le navigateur, pour garder ses couleurs.
const props = defineProps<{ productId: number }>()

const toast = useToast()
const { data: model } = await useFetch(`/api/admin/products/${props.productId}/model`, { default: () => ({ url: null as string | null }) })

const file = ref<File | null>(null)
const uploading = ref(false)
const busy = ref(false)

// Dès qu'un fichier est déposé, on l'envoie
watch(file, async (selected) => {
  if (!selected) return
  uploading.value = true
  try {
    const body = new FormData()
    body.append('file', await prepareModelFile(selected))
    model.value = await $fetch(`/api/admin/products/${props.productId}/model`, { method: 'POST', body })
    toast.add({ title: 'Fichier 3D enregistré', color: 'success', icon: 'i-lucide-check' })
  } catch (e) {
    toast.add({ title: 'Envoi impossible', description: uploadErrorMessage(e), color: 'error' })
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
    toast.add({ title: 'Suppression impossible', description: uploadErrorMessage(e), color: 'error' })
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
      :label="uploading ? 'Préparation du modèle 3D…' : model.url ? 'Déposez un autre fichier pour remplacer celui-ci' : 'Déposez le fichier 3D ici'"
      description="ou cliquez pour le choisir · STEP conseillé (garde les couleurs) ou STL"
      :disabled="uploading"
      :preview="false"
      class="min-h-32 w-full"
    />
  </div>
</template>
