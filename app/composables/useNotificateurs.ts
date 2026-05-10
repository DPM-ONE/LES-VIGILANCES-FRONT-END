// composables/useNotificateurs.ts

export interface Profession {
  value: string
  label: string
  necessite_specialite: boolean
}

export interface CentreOption {
  id: number
  nom: string
  type_centre: string
  localisation: string
}

export interface Notificateur {
  id: number
  nom: string
  prenom: string
  nom_complet: string
  fiches_count: number
  profession: string
  profession_label: string
  profession_label_complet: string
  specialite: string | null
  telephone: string | null
  email: string | null
  lieu_exercice: string | null
  photo_url: string | null
  centre_sante: {
    id: number
    nom: string
    localisation: string
    type_centre: string
  } | null
  created_at: string
}

export interface NotificateurForm {
  nom: string
  prenom: string
  profession: string
  specialite: string
  telephone: string
  email: string
  lieu_exercice: string
  centre_sante_id: number | null
  photo?: File | null
}

export const useNotificateurs = () => {
  const config = useRuntimeConfig()
  const auth   = useAuthStore()

  const items   = ref<Notificateur[]>([])
  const meta    = ref<any>(null)
  const loading = ref(false)
  const error   = ref<string | null>(null)

  // Enums chargés depuis la DB
  const professions = ref<Profession[]>([])
  const centres     = ref<CentreOption[]>([])
  const enumsLoaded = ref(false)

  const headers = computed(() => ({
    Authorization: `Bearer ${auth.token}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  }))

  // Headers sans Content-Type (laissé au browser pour multipart/form-data)
  const headersFile = computed(() => ({
    Authorization: `Bearer ${auth.token}`,
    Accept: 'application/json',
  }))

  // ── Charger les enums depuis l'API ─────────────────────────
  async function loadEnums() {
    if (enumsLoaded.value) return
    try {
      const data = await $fetch<{ professions: Profession[]; centres: CentreOption[] }>(
        `${config.public.apiBase}/notificateurs/enums`,
        { headers: headers.value }
      )
      professions.value = data.professions
      centres.value     = data.centres
      enumsLoaded.value = true
    } catch (e) {
      console.error('Erreur chargement enums:', e)
    }
  }

  // ── Lister ─────────────────────────────────────────────────
  async function fetchAll(params: Record<string, any> = {}) {
    loading.value = true
    error.value   = null
    try {
      const clean = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
      )
      const data = await $fetch<any>(
        `${config.public.apiBase}/notificateurs`,
        { headers: headers.value, params: clean }
      )
      items.value = data.data
      meta.value  = data.meta
    } catch (e: any) {
      error.value = e?.data?.message ?? 'Erreur chargement des notificateurs.'
    } finally {
      loading.value = false
    }
  }

  // ── Détail ─────────────────────────────────────────────────
  async function fetchOne(id: number): Promise<Notificateur | null> {
    try {
      const data = await $fetch<Notificateur>(
        `${config.public.apiBase}/notificateurs/${id}`,
        { headers: headers.value }
      )
      return data
    } catch {
      return null
    }
  }

  // ── Créer ──────────────────────────────────────────────────
  async function create(form: NotificateurForm): Promise<{ ok: boolean; errors?: any }> {
    try {
      if (form.photo instanceof File) {
        const fd = buildFormData(form)
        await $fetch(`${config.public.apiBase}/notificateurs`, {
          method: 'POST',
          headers: headersFile.value,
          body: fd,
        })
      } else {
        const { photo: _p, ...rest } = form
        await $fetch(`${config.public.apiBase}/notificateurs`, {
          method: 'POST',
          headers: headers.value,
          body: rest,
        })
      }
      return { ok: true }
    } catch (e: any) {
      return { ok: false, errors: e?.data?.erreurs ?? e?.data?.errors ?? {} }
    }
  }

  // ── Modifier ───────────────────────────────────────────────
  // PHP ne parse pas les fichiers sur PUT → on utilise POST + _method=PUT
  async function update(id: number, form: Partial<NotificateurForm>): Promise<{ ok: boolean; errors?: any }> {
    try {
      if (form.photo instanceof File) {
        const fd = buildFormData(form)
        fd.append('_method', 'PUT')
        await $fetch(`${config.public.apiBase}/notificateurs/${id}`, {
          method: 'POST',
          headers: headersFile.value,
          body: fd,
        })
      } else {
        const { photo: _p, ...rest } = form
        await $fetch(`${config.public.apiBase}/notificateurs/${id}`, {
          method: 'PUT',
          headers: headers.value,
          body: rest,
        })
      }
      return { ok: true }
    } catch (e: any) {
      return { ok: false, errors: e?.data?.erreurs ?? e?.data?.errors ?? {} }
    }
  }

  function buildFormData(form: Partial<NotificateurForm>): FormData {
    const fd = new FormData()
    const { photo, ...rest } = form
    for (const [key, val] of Object.entries(rest)) {
      if (val !== null && val !== undefined && val !== '') {
        fd.append(key, String(val))
      }
    }
    if (photo instanceof File) fd.append('photo', photo)
    return fd
  }

  // ── Supprimer ──────────────────────────────────────────────
  async function remove(id: number): Promise<{ ok: boolean; message?: string }> {
    try {
      await $fetch(`${config.public.apiBase}/notificateurs/${id}`, {
        method: 'DELETE',
        headers: headers.value,
      })
      return { ok: true }
    } catch (e: any) {
      return { ok: false, message: e?.data?.message ?? 'Erreur lors de la suppression.' }
    }
  }

  // ── Fiches d'un notificateur ───────────────────────────────
  async function fetchFiches(id: number) {
    try {
      return await $fetch<any>(
        `${config.public.apiBase}/notificateurs/${id}/fiches`,
        { headers: headers.value, params: { par_page: 5 } }
      )
    } catch {
      return null
    }
  }

  return {
    items, meta, loading, error,
    professions, centres, enumsLoaded,
    loadEnums, fetchAll, fetchOne, create, update, remove, fetchFiches,
  }
}
