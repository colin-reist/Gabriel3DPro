// Toutes les pages /admin (sauf la connexion) demandent d'être connecté
export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn } = useUserSession()
  if (!loggedIn.value) {
    return navigateTo({ path: '/admin/connexion', query: { redirect: to.fullPath } })
  }
})
