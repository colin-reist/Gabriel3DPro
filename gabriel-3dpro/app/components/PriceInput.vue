<script setup lang="ts">
// Champ de prix en CHF. Un simple champ texte : UInputNumber lirait « 9,50 » comme 950.
const price = defineModel<number | null | undefined>({ required: true })

const display = (value: number | null | undefined) => value === null || value === undefined ? '' : value.toFixed(2)
const text = ref(display(price.value))

// Valeur changée ailleurs (enregistrement, promotion cochée) ; une saisie illisible reste affichée
watch(price, (value) => {
  if (!Number.isNaN(value) && parsePrice(text.value) !== (value ?? null)) text.value = display(value)
})

function onInput(value: string | number) {
  text.value = String(value)
  price.value = parsePrice(text.value)
}

function onBlur() {
  if (!Number.isNaN(price.value)) text.value = display(price.value)
}
</script>

<template>
  <UInput
    :model-value="text"
    inputmode="decimal"
    autocomplete="off"
    @update:model-value="onInput"
    @blur="onBlur"
  />
</template>
