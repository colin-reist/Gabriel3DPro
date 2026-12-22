// Thème visuel du site. Le thème retenu se règle dans app.config.ts (site.theme).
// En développement seulement, un sélecteur permet d'en essayer un autre :
// le choix est gardé dans un cookie et n'existe pas dans la version en ligne.

export const SITE_THEMES = [
  { value: 'atelier', label: 'Atelier (actuel)' },
  { value: 'material', label: 'Material Design 3' }
] as const

export type SiteTheme = typeof SITE_THEMES[number]['value']

export function useSiteTheme() {
  const appConfig = useAppConfig()
  const fallback = appConfig.site.theme as SiteTheme

  const trial = useCookie<SiteTheme | null>('theme-essai', { default: () => null, sameSite: 'lax' })
  const valid = (value: unknown): value is SiteTheme => SITE_THEMES.some(t => t.value === value)

  const theme = computed<SiteTheme>({
    get: () => import.meta.dev && valid(trial.value) ? trial.value : fallback,
    set: (value) => {
      if (import.meta.dev) trial.value = value === fallback ? null : value
    }
  })

  return { theme, themes: SITE_THEMES, canSwitch: import.meta.dev }
}
