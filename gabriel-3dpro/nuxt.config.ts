// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    'nuxt-auth-utils'
  ],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  ui: {
    colorMode: false, // le design des maquettes est en clair uniquement
    eslint: {
      rules: {
        'no-unknown-classes': 'error',
        'no-conflicting-classes': 'error',
        'no-palette-colors': 'error'
      }
    }
  },

  // Valeurs remplacées par les variables d'environnement NUXT_… (fichier .env en local)
  runtimeConfig: {
    databaseUrl: '',
    uploadDir: '.data/uploads', // photos et fichiers envoyés (NUXT_UPLOAD_DIR)
    // Envoi d'e-mails (NUXT_SMTP_HOST, NUXT_SMTP_PORT…) ; vide = e-mails écrits dans la console
    smtp: {
      host: '',
      port: '465',
      user: '',
      pass: '',
      from: '' // ex. « Gabriel Ferrara 3DPro <contact@gabrielferrara-3dpro.ch> »
    },
    // Adresse publique, ex. https://new.gabrielferrara-3dpro.ch (NUXT_SITE_URL) : liens des e-mails et plan du site
    siteUrl: '',
    // Mettre à true (NUXT_SITE_INDEXABLE) quand le site remplace l'ancien : avant, Google ne doit pas l'indexer
    siteIndexable: false,
    // Site protégé par mot de passe (version dev en ligne) ; vide = site ouvert
    siteAccess: {
      user: 'gabriel', // NUXT_SITE_ACCESS_USER
      password: '' // NUXT_SITE_ACCESS_PASSWORD
    }
  },

  // L'admin ne doit jamais apparaître dans Google
  routeRules: {
    '/admin/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    // Adresses de l'ancien site PHP : favoris, liens et résultats Google
    '/index.html': { redirect: { to: '/', statusCode: 301 } },
    '/index.php': { redirect: { to: '/', statusCode: 301 } },
    '/produit.html': { redirect: { to: '/boutique', statusCode: 301 } },
    '/confirmer.php': { redirect: { to: '/sur-mesure', statusCode: 301 } },
    '/admin.php': { redirect: { to: '/admin', statusCode: 302 } }
  },

  compatibilityDate: '2026-06-30',

  vite: {
    worker: { format: 'es' },
    // Préparé au démarrage : sinon la page de l'admin se recharge au premier fichier STEP déposé
    optimizeDeps: { include: ['occt-import-js', 'three/addons/exporters/GLTFExporter.js'] }
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },

  // Polices des maquettes (téléchargées et servies par le site)
  fonts: {
    families: [
      { name: 'Barlow', weights: [400, 500, 600] },
      { name: 'Barlow Condensed', weights: [600, 700, 800] },
      { name: 'Roboto', weights: [400, 500, 700] } // thème Material Design 3
    ]
  }
})
