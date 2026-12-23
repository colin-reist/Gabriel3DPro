export default defineEventHandler((event) => {
  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  // Site pas encore définitif : les robots doivent pouvoir lire l'en-tête « noindex » des pages, donc on ne bloque rien
  if (!useRuntimeConfig(event).siteIndexable) return 'User-agent: *\nDisallow:\n'

  const origin = siteUrl(event)
  return `User-agent: *\nDisallow: /admin\nDisallow: /api/\n${origin ? `\nSitemap: ${origin}/sitemap.xml\n` : ''}`
})
