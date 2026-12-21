<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'
import type { z } from 'zod'
import { loginSchema } from '#shared/schemas/product'

definePageMeta({ layout: false })
useSeoMeta({ title: 'Connexion à l\'admin', robots: 'noindex, nofollow' })

const route = useRoute()
const { loggedIn, fetch: refreshSession } = useUserSession()

const state = reactive({ email: '', password: '' })
const error = ref('')
const loading = ref(false)

// Retour vers la page demandée, uniquement si c'est une page de l'admin
const redirect = computed(() => {
  const target = route.query.redirect
  return typeof target === 'string' && target.startsWith('/admin') ? target : '/admin/produits'
})

if (loggedIn.value) await navigateTo(redirect.value)

async function onSubmit(event: FormSubmitEvent<z.output<typeof loginSchema>>) {
  error.value = ''
  loading.value = true
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: event.data })
    await refreshSession()
    await navigateTo(redirect.value)
  } catch (e) {
    const err = e as { data?: { statusMessage?: string } }
    error.value = err.data?.statusMessage ?? 'Connexion impossible pour le moment.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-inverted p-4">
    <div class="w-full max-w-sm">
      <div class="mb-6 flex items-center justify-center gap-2 text-inverted">
        <UIcon
          name="i-lucide-box"
          class="size-7 text-primary"
        />
        <span class="font-display text-2xl font-extrabold">Admin 3DPro</span>
      </div>

      <UForm
        :schema="loginSchema"
        :state="state"
        class="flex flex-col gap-4 rounded-md bg-default p-6"
        @submit="onSubmit"
      >
        <UFormField
          label="E-mail"
          name="email"
        >
          <UInput
            v-model="state.email"
            type="email"
            autocomplete="username"
            size="lg"
            class="w-full"
            autofocus
          />
        </UFormField>
        <UFormField
          label="Mot de passe"
          name="password"
        >
          <UInput
            v-model="state.password"
            type="password"
            autocomplete="current-password"
            size="lg"
            class="w-full"
          />
        </UFormField>

        <UAlert
          v-if="error"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          :title="error"
        />

        <UButton
          type="submit"
          label="Se connecter"
          size="lg"
          block
          :loading="loading"
        />
      </UForm>
    </div>
  </div>
</template>
