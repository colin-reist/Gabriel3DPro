<script setup lang="ts">
// Titre « imprimé » : le texte apparaît de bas en haut, couche par couche,
// pendant qu'une buse dessinée fait des allers-retours au-dessus.
withDefaults(defineProps<{
  text: string
  tag?: 'h1' | 'h2' | 'p'
  duration?: number // secondes
}>(), {
  tag: 'h1',
  duration: 3
})
</script>

<template>
  <component
    :is="tag"
    data-printed
    :style="{ '--print-duration': `${duration}s` }"
  >
    <!-- Le texte reste dans la page (lisible par Google et les lecteurs d'écran) -->
    <span data-printed-text>{{ text }}</span>
    <span
      data-printed-head
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 32 28"
        width="32"
        height="28"
      >
        <rect
          x="4"
          y="0"
          width="24"
          height="14"
          rx="2"
          fill="#555C65"
        />
        <rect
          x="10"
          y="14"
          width="12"
          height="6"
          fill="#B07A1E"
        />
        <path
          d="M12 20h8l-3 7h-2z"
          fill="#C9CDD2"
        />
      </svg>
    </span>
  </component>
</template>

<style scoped>
[data-printed] {
  position: relative;
}

/* Lignes de couche visibles dans les lettres */
[data-printed-text] {
  display: block;
  background: repeating-linear-gradient(to bottom, currentColor 0 0.09em, color-mix(in oklab, currentColor 72%, transparent) 0.09em 0.105em);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  clip-path: inset(100% 0 0 0);
  animation: printed-reveal var(--print-duration) steps(24, end) 0.3s forwards;
}

[data-printed-head] {
  position: absolute;
  left: 0;
  bottom: 0;
  translate: 0 -0.2em;
  pointer-events: none;
  animation:
    printed-rise var(--print-duration) steps(24, end) 0.3s forwards,
    printed-sweep 0.3s ease-in-out infinite alternate,
    printed-leave 0.5s calc(var(--print-duration) + 0.3s) forwards;
}

@keyframes printed-reveal {
  to {
    clip-path: inset(0 0 0 0);
  }
}

@keyframes printed-rise {
  to {
    bottom: 100%;
  }
}

@keyframes printed-sweep {
  from {
    left: 0;
  }
  to {
    left: calc(100% - 32px);
  }
}

@keyframes printed-leave {
  to {
    opacity: 0;
    visibility: hidden;
  }
}

@media (prefers-reduced-motion: reduce) {
  [data-printed-text] {
    clip-path: none;
    animation: none;
  }

  [data-printed-head] {
    display: none;
  }
}
</style>
