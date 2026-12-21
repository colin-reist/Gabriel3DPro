<template>
  <footer class="bg-inverted text-(--ui-color-neutral-300)">
    <div class="print-bed h-2" />
    <div class="mx-auto grid max-w-(--ui-container) gap-8 px-4 pt-12 pb-6 sm:grid-cols-3 sm:px-8">
      <div>
        <p class="font-display text-[26px] font-extrabold text-inverted">
          Gabriel Ferrara 3DPro
        </p>
        <p class="mt-1.5 max-w-[34ch]">
          Impression 3D FDM, objets prêts à commander et pièces sur mesure.
        </p>
      </div>
      <div>
        <p class="mb-2 font-semibold text-inverted">
          Contact
        </p>
        <p>
          <a
            href="mailto:gabrielferrara.3dpro@gmail.com"
            class="text-inverted underline"
          >gabrielferrara.3dpro@gmail.com</a>
        </p>
        <p>
          <a
            href="tel:+41793562127"
            class="text-inverted underline"
          >079 356 21 27</a>
        </p>
      </div>
      <div>
        <p class="mb-2 font-semibold text-inverted">
          Infos
        </p>
        <!-- Autres pages à créer quand Gabriel aura fourni les textes -->
        <p>
          <span>Livraison et retrait</span>
        </p>
        <p>
          <NuxtLink
            to="/cgv"
            class="hover:text-inverted hover:underline"
          >CGV</NuxtLink> ·
          <span>Mentions légales</span>
        </p>
        <p>
          <span>Protection des données</span>
        </p>
      </div>
    </div>
    <div class="mx-auto max-w-(--ui-container) border-t border-(--ui-color-neutral-700) px-4 pt-4 pb-7 text-sm text-(--ui-color-neutral-400) sm:px-8">
      Français · Deutsch · Italiano · English
    </div>
  </footer>
</template>
