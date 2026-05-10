// composables/useUsers.ts

export interface AppUser {
  id: number
  name: string
  email: string
  role: 'super_admin' | 'validateur' | 'agent'
  role_label: string
  notificateur_id: number | null
  notificateur: {
    id: number
    nom_complet: string
    profession_label: string
    centre_sante: { id: number; nom: string } | null
  } | null
  created_at: string
}

export interface UserFormData {
  name: string
  email: string
  password?: string
  role: string
  notificateur_id?: number | null
}

export const useUsers = () => {
  const config = useRuntimeConfig()
  const auth   = useAuthStore()

  const users   = ref<AppUser[]>([])
  const loading = ref(false)
  const error   = ref<string | null>(null)

  const headers = computed(() => ({
    Authorization: `Bearer ${auth.token}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  }))

  // ── LISTE ─────────────────────────────────────────────────
  async function fetchUsers() {
    loading.value = true
    error.value   = null
    try {
      const res = await $fetch<{ data: AppUser[] }>(
        `${config.public.apiBase}/users`,
        { headers: headers.value }
      )
      users.value = res.data
    } catch (e: any) {
      error.value = e?.data?.message ?? 'Erreur lors du chargement.'
    } finally {
      loading.value = false
    }
  }

  // ── CRÉATION ──────────────────────────────────────────────
  async function createUser(data: UserFormData) {
    try {
      const res = await $fetch<{ user: AppUser }>(
        `${config.public.apiBase}/users`,
        { method: 'POST', headers: headers.value, body: data }
      )
      users.value.unshift(res.user)
      return { ok: true, user: res.user }
    } catch (e: any) {
      return {
        ok: false,
        errors: e?.data?.errors ?? {},
        message: e?.data?.message ?? 'Erreur lors de la création.',
      }
    }
  }

  // ── MISE À JOUR ───────────────────────────────────────────
  async function updateUser(id: number, data: Partial<UserFormData>) {
    try {
      const res = await $fetch<{ user: AppUser }>(
        `${config.public.apiBase}/users/${id}`,
        { method: 'PUT', headers: headers.value, body: data }
      )
      const idx = users.value.findIndex(u => u.id === id)
      if (idx !== -1) users.value[idx] = res.user
      return { ok: true, user: res.user }
    } catch (e: any) {
      return {
        ok: false,
        errors: e?.data?.errors ?? {},
        message: e?.data?.message ?? 'Erreur lors de la mise à jour.',
      }
    }
  }

  // ── CHANGEMENT MOT DE PASSE ───────────────────────────────
  async function changerMotDePasse(id: number, password: string, passwordConfirmation: string) {
    try {
      await $fetch(`${config.public.apiBase}/users/${id}/password`, {
        method: 'PUT',
        headers: headers.value,
        body: { password, password_confirmation: passwordConfirmation },
      })
      return { ok: true }
    } catch (e: any) {
      return {
        ok: false,
        errors: e?.data?.errors ?? {},
        message: e?.data?.message ?? 'Erreur lors du changement de mot de passe.',
      }
    }
  }

  // ── SUPPRESSION ───────────────────────────────────────────
  async function deleteUser(id: number) {
    try {
      await $fetch(`${config.public.apiBase}/users/${id}`, {
        method: 'DELETE',
        headers: headers.value,
      })
      users.value = users.value.filter(u => u.id !== id)
      return { ok: true }
    } catch (e: any) {
      return { ok: false, message: e?.data?.message ?? 'Suppression impossible.' }
    }
  }

  // ── LIER / DÉLIER NOTIFICATEUR ────────────────────────────
  async function lierNotificateur(userId: number, notificateurId: number) {
    try {
      const res = await $fetch<{ user: AppUser }>(
        `${config.public.apiBase}/users/${userId}/notificateur`,
        { method: 'PUT', headers: headers.value, body: { notificateur_id: notificateurId } }
      )
      const idx = users.value.findIndex(u => u.id === userId)
      if (idx !== -1) users.value[idx] = res.user
      return { ok: true, user: res.user }
    } catch (e: any) {
      return { ok: false, message: e?.data?.message ?? 'Erreur lors de l\'association.' }
    }
  }

  async function delierNotificateur(userId: number) {
    try {
      const res = await $fetch<{ user: AppUser }>(
        `${config.public.apiBase}/users/${userId}/notificateur`,
        { method: 'DELETE', headers: headers.value }
      )
      const idx = users.value.findIndex(u => u.id === userId)
      if (idx !== -1) users.value[idx] = res.user
      return { ok: true }
    } catch (e: any) {
      return { ok: false, message: e?.data?.message ?? 'Erreur lors de la dissociation.' }
    }
  }

  return {
    users, loading, error,
    fetchUsers, createUser, updateUser, changerMotDePasse, deleteUser,
    lierNotificateur, delierNotificateur,
  }
}
