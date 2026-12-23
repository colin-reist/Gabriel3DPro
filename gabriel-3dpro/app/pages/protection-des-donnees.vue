<script setup lang="ts">
useSeoMeta({ title: 'Protection des données' })

const shop = await useShop()
const usesGmail = computed(() => /@(?:gmail|googlemail)\.com$/i.test(shop.value.email))
</script>

<template>
  <div class="mx-auto max-w-(--ui-container) px-4 pt-8 pb-14 sm:pt-14 sm:pb-24 sm:px-8">
    <h1 class="text-4xl sm:text-6xl">
      Protection des données
    </h1>
    <p class="mt-3 max-w-[60ch] text-[17px] sm:text-[19px] text-muted">
      Le site ne demande que ce qui est nécessaire pour traiter votre commande ou votre demande.
    </p>

    <div class="mt-10 flex max-w-[65ch] flex-col gap-8">
      <section>
        <h2 class="text-3xl">
          Responsable
        </h2>
        <p class="mt-2">
          Gabriel Ferrara, Gabriel Ferrara 3DPro. Pour toute question sur vos données :
          <a
            :href="`mailto:${shop.email}`"
            class="underline"
          >{{ shop.email }}</a>.
        </p>
      </section>

      <section>
        <h2 class="text-3xl">
          Données enregistrées
        </h2>
        <ul class="mt-2 list-disc space-y-1.5 pl-5">
          <li>Commande : nom, e-mail, téléphone si vous l'indiquez, adresse de livraison, articles et remarque.</li>
          <li>Demande sur mesure : nom, e-mail, téléphone si vous l'indiquez, description du projet et fichiers joints. Vos fichiers ne sont pas publics.</li>
          <li>Adresse IP : gardée brièvement en mémoire à l'envoi d'un formulaire, pour bloquer les envois abusifs.</li>
        </ul>
      </section>

      <section>
        <h2 class="text-3xl">
          Utilisation et transmission
        </h2>
        <p class="mt-2">
          Ces données servent uniquement à répondre à votre demande, à préparer votre commande, à l'envoyer et à la facturer.
          Elles ne sont ni vendues ni utilisées pour de la publicité. Le site est hébergé en Suisse par Infomaniak.
          Pour un envoi postal, votre nom et votre adresse sont transmis à la Poste et, à l'étranger, aux transporteurs et à la douane.
        </p>
        <p
          v-if="usesGmail"
          class="mt-2"
        >
          Les commandes et les demandes sont aussi envoyées à Gabriel par e-mail. Sa messagerie est fournie par Google (Gmail), qui peut traiter ces e-mails hors de Suisse.
        </p>
      </section>

      <section>
        <h2 class="text-3xl">
          Durée de conservation
        </h2>
        <p class="mt-2">
          Les données sont gardées le temps nécessaire au traitement et au suivi de votre commande ou demande.
          Les documents comptables, comme les factures, sont conservés dix ans, comme la loi l'exige.
        </p>
      </section>

      <section>
        <h2 class="text-3xl">
          Cookies
        </h2>
        <p class="mt-2">
          Le site garde le contenu de votre panier dans un cookie pendant 30 jours. Il n'utilise aucun outil de statistiques ni cookie publicitaire.
        </p>
      </section>

      <section>
        <h2 class="text-3xl">
          Vos droits
        </h2>
        <p class="mt-2">
          Vous pouvez demander à consulter, à corriger ou à faire supprimer vos données, par simple e-mail.
        </p>
      </section>
    </div>
  </div>
</template>
