// Une seule adresse pour le site : www.exemple.ch renvoie vers exemple.ch (NUXT_SITE_URL).
// Seul « www. » est redirigé : une règle plus large tournerait en boucle si le proxy changeait le nom d'hôte.
export default defineEventHandler((event) => {
  const origin = siteUrl(event)
  if (!origin || getRequestHost(event, { xForwardedHost: true }) !== `www.${new URL(origin).host}`) return
  return sendRedirect(event, `${origin}${event.path}`, 301)
})
