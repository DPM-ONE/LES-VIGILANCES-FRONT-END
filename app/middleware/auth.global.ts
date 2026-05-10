// middleware/auth.global.ts
// S'applique automatiquement à toutes les routes.
// Les pages publiques (login, index) s'excluent via definePageMeta({ middleware: [] })
export default defineNuxtRouteMiddleware(async (to) => {
  const auth = useAuthStore()

  // Non authentifié → login (sauf si déjà sur login ou index)
  if (!auth.isAuthenticated && to.path !== '/login' && to.path !== '/') {
    return navigateTo('/login')
  }

  // Cookie présent mais token possiblement expiré → vérifier auprès du serveur
  // avant de rediriger loin de /login (évite le piège "session morte → dashboard cassé")
  if (auth.isAuthenticated && auth.token && to.path === '/login') {
    try {
      const config = useRuntimeConfig()
      await $fetch(`${config.public.apiBase}/auth/me`, {
        headers: {
          Authorization: `Bearer ${auth.token}`,
          Accept: 'application/json',
        },
      })
      // Token valide → l'utilisateur est connecté, renvoyer vers dashboard
      return navigateTo('/dashboard')
    } catch {
      // Token invalide ou expiré → purger la session, rester sur /login
      auth.clearAuth()
    }
  }
})
