// Plan du site pour les moteurs de recherche : pages fixes et produits en vente
const PAGES = ['/', '/boutique', '/sur-mesure', '/a-propos', '/contact', '/livraison', '/cgv', '/mentions-legales', '/protection-des-donnees']

export default defineEventHandler(async (event) => {
  const { origin } = getRequestURL(event, { xForwardedHost: true, xForwardedProto: true })
  // Les slugs ne contiennent que des lettres, des chiffres et des tirets
  const paths = [...PAGES, ...(await getProducts()).map(p => `/boutique/${p.slug}`)]
  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path => `  <url><loc>${origin}${path}</loc></url>`).join('\n')}
</urlset>
`
})
