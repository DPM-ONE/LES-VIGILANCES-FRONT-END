// Plugin universel (server + client) — s'exécute AVANT tous les middlewares.
// Garantit que le store auth est initialisé depuis les cookies
// aussi bien lors du SSR (request context) que lors du montage client.
export default defineNuxtPlugin(() => {
  useAuthStore().init()
})
