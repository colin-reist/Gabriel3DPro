// Tant que le site n'a pas remplacé l'ancien, aucune page ne doit apparaître dans Google (voir NUXT_SITE_INDEXABLE)
export default defineEventHandler((event) => {
  if (!useRuntimeConfig(event).siteIndexable) setResponseHeader(event, 'X-Robots-Tag', 'noindex, nofollow')
})
