<script setup lang="ts">
import { ZONE_LABELS } from '#shared/shipping'
import type { ShippingZone } from '#shared/shipping'

useSeoMeta({ title: 'Livraison et retrait' })

const shop = await useShop()
const { data: shipping } = await useFetch('/api/shop/shipping', { default: () => ({ formats: [] }) })

// Une zone sans aucun tarif n'est pas affichée
const zones = computed(() => (Object.keys(ZONE_LABELS) as ShippingZone[])
  .map(zone => ({
    zone,
    label: ZONE_LABELS[zone],
    rows: shipping.value.formats
      .map(f => ({ id: f.id, name: f.name, ...f.rates[zone] }))
      .filter(r => r.economy !== null || r.priority !== null)
  }))
  .filter(z => z.rows.length))

const price = (value: number | null) => value === null ? '–' : formatPrice(value)
</script>

<template>
  <div class="mx-auto max-w-(--ui-container) px-4 pt-8 pb-14 sm:pt-14 sm:pb-24 sm:px-8">
    <h1 class="text-4xl sm:text-6xl">
      Livraison et retrait
    </h1>
    <p class="mt-3 max-w-[60ch] text-[17px] sm:text-[19px] text-muted">
      Chaque pièce est imprimée à la commande, puis envoyée par la Poste ou remise sur place.
    </p>

    <section class="mt-12">
      <h2 class="text-[28px] sm:text-4xl">
        Retrait sur place
      </h2>
      <p class="mt-3 max-w-[60ch]">
        Gratuit, sur rendez-vous.
        <template v-if="shop.address">
          Adresse : {{ shop.address }}.
        </template>
      </p>
    </section>

    <section class="mt-12">
      <h2 class="text-[28px] sm:text-4xl">
        Envoi par la Poste
      </h2>
      <p class="mt-3 max-w-[60ch]">
        Vous choisissez PostPac Economy ou PostPac Priority au moment de la commande.
        Les frais dépendent de la taille et du poids du colis : le montant exact s'affiche avant de confirmer.
      </p>

      <div
        v-for="z in zones"
        :key="z.zone"
        class="mt-7 max-w-2xl"
      >
        <h3 class="text-2xl">
          {{ z.label }}
        </h3>
        <table class="mt-2 w-full border-collapse text-left">
          <thead>
            <tr class="border-b border-accented text-sm text-muted">
              <th
                scope="col"
                class="py-2 pr-3 font-medium"
              >
                Colis
              </th>
              <th
                scope="col"
                class="px-3 py-2 text-right font-medium"
              >
                Economy
              </th>
              <th
                scope="col"
                class="py-2 pl-3 text-right font-medium"
              >
                Priority
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in z.rows"
              :key="row.id ?? row.name"
              class="border-b border-default"
            >
              <th
                scope="row"
                class="py-2.5 pr-3 font-normal"
              >
                {{ row.name }}
              </th>
              <td class="px-3 py-2.5 text-right whitespace-nowrap">
                {{ price(row.economy) }}
              </td>
              <td class="py-2.5 pl-3 text-right whitespace-nowrap">
                {{ price(row.priority) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="mt-12">
      <h2 class="text-[28px] sm:text-4xl">
        Envoi à l'étranger
      </h2>
      <p class="mt-3 max-w-[60ch]">
        La douane et les éventuels frais d'importation sont à la charge du destinataire.
      </p>
    </section>
  </div>
</template>
