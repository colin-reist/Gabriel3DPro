<script setup lang="ts">
// Photos d'un produit dans l'admin : envoi par glisser-déposer,
// ordre (la première est la photo principale) et suppression.
const props = defineProps<{ productId: number }>()

const toast = useToast()
const { data: images, refresh } = await useFetch(`/api/admin/products/${props.productId}/images`, { default: () => [] })

const files = ref<File[]>([])
const uploading = ref(false)
const busy = ref(false)

function errorMessage(e: unknown, fallback: string) {
  return (e as { data?: { statusMessage?: string } }).data?.statusMessage ?? fallback
}

// Dès que des fichiers sont déposés, on les envoie
watch(files, async (selected) => {
  if (!selected?.length) return
  const body = new FormData()
  for (const file of selected) body.append('files', file)

  uploading.value = true
  try {
    images.value = await $fetch(`/api/admin/products/${props.productId}/images`, { method: 'POST', body })
    toast.add({ title: selected.length > 1 ? `${selected.length} photos ajoutées` : 'Photo ajoutée', color: 'success', icon: 'i-lucide-check' })
  } catch (e) {
    toast.add({ title: 'Envoi impossible', description: errorMessage(e, 'Réessayez avec une autre photo.'), color: 'error' })
    await refresh()
  } finally {
    uploading.value = false
    files.value = []
  }
})

async function move(index: number, direction: -1 | 1) {
  const ids = images.value.map(i => i.id)
  const target = index + direction
  if (target < 0 || target >= ids.length) return
  ;[ids[index], ids[target]] = [ids[target]!, ids[index]!]
  busy.value = true
  try {
    images.value = await $fetch(`/api/admin/products/${props.productId}/images/order`, { method: 'PUT', body: { ids } })
  } catch (e) {
    toast.add({ title: 'Ordre non enregistré', description: errorMessage(e, ''), color: 'error' })
  } finally {
    busy.value = false
  }
}

async function remove(id: number) {
  if (!window.confirm('Supprimer définitivement cette photo ?')) return
  busy.value = true
  try {
    images.value = await $fetch(`/api/admin/products/${props.productId}/images/${id}`, { method: 'DELETE' })
    toast.add({ title: 'Photo supprimée', color: 'success', icon: 'i-lucide-check' })
  } catch (e) {
    toast.add({ title: 'Suppression impossible', description: errorMessage(e, ''), color: 'error' })
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <ul
      v-if="images.length"
      class="grid grid-cols-2 gap-3 sm:grid-cols-3"
    >
      <li
        v-for="(image, i) in images"
        :key="image.id"
        class="overflow-hidden rounded-md border border-default bg-default"
      >
        <div class="relative">
          <img
            :src="image.thumb"
            :alt="`Photo ${i + 1}`"
            class="aspect-square w-full object-cover"
          >
          <UBadge
            v-if="i === 0"
            label="Photo principale"
            class="absolute top-2 left-2"
          />
        </div>
        <div class="flex items-center justify-between p-1.5">
          <div class="flex">
            <UButton
              icon="i-lucide-arrow-left"
              color="neutral"
              variant="ghost"
              size="sm"
              :disabled="i === 0 || busy"
              aria-label="Avancer la photo"
              @click="move(i, -1)"
            />
            <UButton
              icon="i-lucide-arrow-right"
              color="neutral"
              variant="ghost"
              size="sm"
              :disabled="i === images.length - 1 || busy"
              aria-label="Reculer la photo"
              @click="move(i, 1)"
            />
          </div>
          <UButton
            icon="i-lucide-trash-2"
            color="error"
            variant="ghost"
            size="sm"
            :disabled="busy"
            aria-label="Supprimer la photo"
            @click="remove(image.id)"
          />
        </div>
      </li>
    </ul>

    <UFileUpload
      v-if="images.length < 10"
      v-model="files"
      multiple
      accept="image/jpeg,image/png,image/webp,image/avif"
      icon="i-lucide-image-plus"
      :label="uploading ? 'Envoi en cours…' : 'Déposez vos photos ici'"
      description="ou cliquez pour les choisir · JPEG, PNG ou WebP · 15 Mo max par photo"
      :disabled="uploading"
      :preview="false"
      class="min-h-32 w-full"
    />
    <p
      v-else
      class="text-sm text-muted"
    >
      10 photos maximum : supprimez-en une pour en ajouter une autre.
    </p>
  </div>
</template>
