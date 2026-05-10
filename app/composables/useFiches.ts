// composables/useFiches.ts

export interface FicheGps {
  latitude: number
  longitude: number
  coordonnees: string
  google_maps_url: string
}

export interface Fiche {
  id: number
  code_fiche: string
  type_vigilance: 'EIM' | 'MAPI'
  type_vigilance_label: string
  statut: string
  statut_label: string
  transitions_autorisees: string[]
  can_edit: boolean
  can_delete: boolean
  gps: FicheGps | null
  patient: {
    identite: string
    sexe: string
    sexe_label: string
    age: number | null
    age_unite: string
    grossesse: boolean
    localite: string | null
  }
  evenement: {
    libelle: string | null
    date_apparition: string | null
    delai_formate: string | null
  }
  evaluation: {
    outcome: string | null
    outcome_label: string | null
    est_grave: boolean
  }
  notificateur: {
    id: number
    nom_complet: string
    profession: string
    profession_label: string
    profession_label_complet: string
    photo_url: string | null
    centre_sante?: { nom: string; localisation: string } | null
  } | null
  created_at: string
}

export interface FicheDetail extends Fiche {
  patient: {
    initiale_nom: string | null
    initiale_prenom: string | null
    identite: string
    sexe: string
    sexe_label: string
    age: number | null
    age_unite: string
    age_unite_label: string
    grossesse: boolean
    age_gestationnel_sa: number | null
    localite: string | null
    telephone: string | null
    antecedents: string | null
  }
  evenement: {
    libelle: string | null
    description: string | null
    date_apparition: string | null
    delai_valeur: number | null
    delai_unite: string | null
    delai_formate: string | null
    diagnostics_differentiels: string | null
  }
  conduite: {
    arret_produit: boolean
    reduction_dose: boolean
    traitement_correcteur: boolean
    traitement_detail: string | null
    hospitalisation: boolean
    prolongation_hospit: boolean
  }
  evaluation: {
    date: string | null
    outcome: string | null
    outcome_label: string | null
    est_grave: boolean
  }
  contexte: {
    type_prescription: string | null
    type_prescription_label: string | null
    type_centre: string | null
    type_centre_label: string | null
    strategie_vaccinale: string | null
    strategie_vaccinale_label: string | null
    strategie_vaccinale_detail: string | null
  }
  plante: {
    impliquee: boolean
    nom?: string | null
    partie_quantite?: string | null
    mode_preparation?: string | null
    mode_label?: string | null
    preparation_detail?: string | null
    description?: string | null
  }
  imputabilite: {
    rechallenge_readministration: boolean | null
    rechallenge_reapparition_ei: boolean | null
    rechallenge_positif: boolean | null
    dechallenge_arret_diminution: boolean | null
    dechallenge_disparition_ei: boolean | null
    dechallenge_positif: boolean | null
    description_imputabilite: string | null
  }
  produits_administres: Array<{
    id: number
    nom_produit: string
    presentation: string | null
    fabricant: string | null
    numero_lot: string | null
    dose: string | null
    voie_label: string | null
    date_debut: string | null
    date_arret: string | null
    motif_administration: string | null
    est_diluant: boolean
    ordre_suspicion: number
  }>
  updated_at: string
}

export interface FicheFormData {
  code_fiche: string
  type_vigilance: string
  notificateur_id: number | null
  latitude: number | null
  longitude: number | null
  patient_initiale_nom: string
  patient_initiale_prenom: string
  patient_sexe: string
  patient_age: string | number
  patient_age_unite: string
  patient_grossesse: boolean
  patient_age_gestationnel_sa: string | number
  patient_localite: string
  patient_telephone: string
  patient_antecedents: string
  evenement_libelle: string
  evenement_description: string
  evenement_date_apparition: string
  evenement_delai_valeur: string | number
  evenement_delai_unite: string
  diagnostics_differentiels: string
  conduite_arret_produit: boolean
  conduite_reduction_dose: boolean
  conduite_traitement_correcteur: boolean
  conduite_traitement_detail: string
  conduite_hospitalisation: boolean
  conduite_prolongation_hospit: boolean
  evaluation_date: string
  evaluation_outcome: string
  type_prescription: string
  type_centre: string
  strategie_vaccinale: string
  strategie_vaccinale_detail: string
  plante_impliquee: boolean
  plante_nom: string
  plante_partie_quantite: string
  plante_mode_preparation: string
  plante_preparation_detail: string
  plante_description: string
  rechallenge_readministration: boolean | null
  rechallenge_reapparition_ei: boolean | null
  dechallenge_arret_diminution: boolean | null
  dechallenge_disparition_ei: boolean | null
  description_imputabilite: string
}

export interface FichesFilters {
  type_vigilance?: string
  statut?: string
  recherche?: string
  cas_graves?: boolean
  hospitalises?: boolean
  date_debut?: string
  date_fin?: string
  par_page?: number
  page?: number
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: { current_page: number; total: number; per_page: number; last_page: number; from: number; to: number }
  links: { next: string | null; prev: string | null }
}

export interface NotificateurOption {
  id: number
  nom_complet: string
  profession_label: string
  centre_sante: { nom: string; localisation: string } | null
  centre_id: number | null
  district_id: number | null
  departement_code: string | null
}

export interface ProduitFormData {
  ordre_suspicion: number
  nom_produit: string
  presentation: string
  est_diluant: boolean
  fabricant: string
  numero_lot: string
  dose: string
  modalite_prise: string
  voie_administration: string
  site_administration: string
  date_debut: string
  date_arret: string
  motif_administration: string
}

export const useFiches = () => {
  const config = useRuntimeConfig()
  const auth   = useAuthStore()

  const fiches   = ref<Fiche[]>([])
  const meta     = ref<PaginatedResponse<Fiche>['meta'] | null>(null)
  const loading  = ref(false)
  const error    = ref<string | null>(null)

  const notificateursForForm = ref<NotificateurOption[]>([])

  const headers = computed(() => ({
    Authorization: `Bearer ${auth.token}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  }))

  // ── LISTE ─────────────────────────────────────────────────
  async function fetchFiches(filters: FichesFilters = {}) {
    loading.value = true
    error.value   = null
    try {
      const params = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== undefined && v !== '' && v !== null)
      )
      const response = await $fetch<PaginatedResponse<Fiche>>(
        `${config.public.apiBase}/fiches`,
        { headers: headers.value, params }
      )
      fiches.value = response.data
      meta.value   = response.meta
    } catch (e: any) {
      error.value = e?.data?.message ?? 'Erreur lors du chargement des fiches.'
    } finally {
      loading.value = false
    }
  }

  // ── DÉTAIL ────────────────────────────────────────────────
  async function fetchOneFiche(id: number): Promise<FicheDetail | null> {
    try {
      const res = await $fetch<any>(
        `${config.public.apiBase}/fiches/${id}`,
        { headers: headers.value }
      )
      // Laravel JsonResource wraps in { data: {...} } when returned directly
      // response()->json(new Resource) returns without wrapper
      const fiche: FicheDetail = (res as any)?.data ?? res
      if (!fiche || typeof fiche !== 'object' || !('id' in fiche)) {
        console.error(`[fetchOneFiche] Structure inattendue pour fiche #${id}:`, res)
        return null
      }
      return fiche
    } catch (e: any) {
      console.error(`[fetchOneFiche] Erreur fiche #${id}:`, e?.data ?? e?.message ?? e)
      return null
    }
  }

  // ── CRÉATION ──────────────────────────────────────────────
  async function createFiche(data: Partial<FicheFormData>) {
    try {
      const response = await $fetch<any>(`${config.public.apiBase}/fiches`, {
        method: 'POST',
        headers: headers.value,
        body: data,
      })
      return { ok: true, data: (response as any).data ?? response }
    } catch (e: any) {
      return {
        ok: false,
        errors: e?.data?.errors ?? e?.data?.erreurs ?? {},
        message: e?.data?.message ?? 'Erreur lors de la création de la fiche.',
      }
    }
  }

  // ── MISE À JOUR ───────────────────────────────────────────
  async function updateFiche(id: number, data: Partial<FicheFormData>) {
    try {
      const response = await $fetch<any>(`${config.public.apiBase}/fiches/${id}`, {
        method: 'PUT',
        headers: headers.value,
        body: data,
      })
      return { ok: true, data: (response as any).data ?? response }
    } catch (e: any) {
      return {
        ok: false,
        errors: e?.data?.errors ?? e?.data?.erreurs ?? {},
        message: e?.data?.message ?? 'Erreur lors de la mise à jour de la fiche.',
      }
    }
  }

  // ── SUPPRESSION ───────────────────────────────────────────
  async function deleteFiche(id: number) {
    try {
      await $fetch(`${config.public.apiBase}/fiches/${id}`, {
        method: 'DELETE',
        headers: headers.value,
      })
      return { ok: true }
    } catch (e: any) {
      return { ok: false, message: e?.data?.message ?? 'Suppression impossible.' }
    }
  }

  // ── TRANSITIONS ───────────────────────────────────────────
  async function soumettreF(id: number) {
    try {
      const res = await $fetch(`${config.public.apiBase}/fiches/${id}/soumettre`, {
        method: 'PATCH',
        headers: headers.value,
      })
      return { ok: true, data: res }
    } catch (e: any) {
      return { ok: false, message: e?.data?.message ?? 'Impossible de soumettre.' }
    }
  }

  async function validerFiche(id: number) {
    try {
      const res = await $fetch(`${config.public.apiBase}/fiches/${id}/valider`, {
        method: 'PATCH',
        headers: headers.value,
      })
      return { ok: true, data: res }
    } catch (e: any) {
      return { ok: false, message: e?.data?.message ?? 'Impossible de valider.' }
    }
  }

  async function rejeterFiche(id: number) {
    try {
      const res = await $fetch(`${config.public.apiBase}/fiches/${id}/rejeter`, {
        method: 'PATCH',
        headers: headers.value,
      })
      return { ok: true, data: res }
    } catch (e: any) {
      return { ok: false, message: e?.data?.message ?? 'Impossible de rejeter.' }
    }
  }

  async function prendreEnChargeF(id: number) {
    try {
      const res = await $fetch(`${config.public.apiBase}/fiches/${id}/en-cours`, {
        method: 'PATCH',
        headers: headers.value,
      })
      return { ok: true, data: res }
    } catch (e: any) {
      return { ok: false, message: e?.data?.message ?? 'Impossible de prendre en charge.' }
    }
  }

  async function archiverFiche(id: number) {
    try {
      const res = await $fetch(`${config.public.apiBase}/fiches/${id}/archiver`, {
        method: 'PATCH',
        headers: headers.value,
      })
      return { ok: true, data: res }
    } catch (e: any) {
      return { ok: false, message: e?.data?.message ?? 'Impossible d\'archiver.' }
    }
  }

  async function renvoyerBrouillonF(id: number) {
    try {
      const res = await $fetch(`${config.public.apiBase}/fiches/${id}/brouillon`, {
        method: 'PATCH',
        headers: headers.value,
      })
      return { ok: true, data: res }
    } catch (e: any) {
      return { ok: false, message: e?.data?.message ?? 'Impossible de renvoyer en brouillon.' }
    }
  }

  // ── AJOUT D'UN PRODUIT ─────────────────────────────────────
  async function addProduit(ficheId: number, data: Partial<ProduitFormData>) {
    try {
      const response = await $fetch<any>(`${config.public.apiBase}/fiches/${ficheId}/produits`, {
        method: 'POST',
        headers: headers.value,
        body: data,
      })
      return { ok: true, data: (response as any).data ?? response }
    } catch (e: any) {
      return {
        ok: false,
        errors: e?.data?.errors ?? {},
        message: e?.data?.message ?? 'Erreur lors de l\'ajout du produit.',
      }
    }
  }

  // ── MISE À JOUR D'UN PRODUIT ──────────────────────────────
  async function updateProduit(ficheId: number, produitId: number, data: Partial<ProduitFormData>) {
    try {
      const response = await $fetch<any>(
        `${config.public.apiBase}/fiches/${ficheId}/produits/${produitId}`,
        { method: 'PUT', headers: headers.value, body: data }
      )
      return { ok: true, data: (response as any).data ?? response }
    } catch (e: any) {
      return {
        ok: false,
        errors: e?.data?.errors ?? {},
        message: e?.data?.message ?? 'Erreur lors de la modification du produit.',
      }
    }
  }

  // ── SUPPRESSION D'UN PRODUIT ───────────────────────────────
  async function deleteProduit(ficheId: number, produitId: number) {
    try {
      await $fetch(`${config.public.apiBase}/fiches/${ficheId}/produits/${produitId}`, {
        method: 'DELETE',
        headers: headers.value,
      })
      return { ok: true }
    } catch (e: any) {
      return { ok: false, message: e?.data?.message ?? 'Erreur lors de la suppression du produit.' }
    }
  }

  // ── NOTIFICATEURS POUR LE FORMULAIRE ──────────────────────
  async function loadNotificateursForForm(force = false) {
    if (!force && notificateursForForm.value.length > 0) return
    try {
      const res = await $fetch<any>(`${config.public.apiBase}/notificateurs?par_page=500`, {
        headers: headers.value,
      })
      notificateursForForm.value = ((res as any).data ?? []).map((n: any) => {
        const cs = n.centre_sante
        const geoId = cs?.district_id ?? cs?.commune_id ?? cs?.arrondissement_id ?? null
        const deptCode = cs?.district?.departement?.code
          ?? cs?.commune?.departement?.code
          ?? cs?.arrondissement?.commune?.departement?.code
          ?? null
        return {
          id: n.id,
          nom_complet: n.nom_complet,
          profession_label: n.profession_label,
          centre_sante: cs ? { nom: cs.nom, localisation: cs.localisation } : null,
          centre_id: cs?.id ?? null,
          district_id: geoId,
          departement_code: deptCode,
        }
      })
    } catch {}
  }

  // ── VÉRIFICATION UNICITÉ CODE FICHE ──────────────────────
  async function checkCodeExists(code: string): Promise<boolean> {
    if (!code.trim()) return false
    try {
      const res = await $fetch<{ exists: boolean }>(
        `${config.public.apiBase}/fiches/check-code`,
        { headers: headers.value, params: { code } }
      )
      return res.exists
    } catch {
      return false
    }
  }

  return {
    fiches, meta, loading, error,
    notificateursForForm,
    fetchFiches, fetchOneFiche, createFiche, updateFiche, deleteFiche,
    soumettreF, validerFiche, rejeterFiche, prendreEnChargeF, archiverFiche, renvoyerBrouillonF,
    loadNotificateursForForm, addProduit, updateProduit, deleteProduit, checkCodeExists,
  }
}

// ── Composable stats rapides ──────────────────────────────
export const useFichesStats = () => {
  const config = useRuntimeConfig()
  const auth   = useAuthStore()

  const headers = computed(() => ({
    Authorization: `Bearer ${auth.token}`,
    Accept: 'application/json',
  }))

  const stats = ref({
    total: 0, eim: 0, mapi: 0,
    en_attente: 0, cas_graves: 0, ce_mois: 0,
  })

  async function fetchStats() {
    try {
      const [total, eim, mapi, graves] = await Promise.all([
        $fetch<any>(`${config.public.apiBase}/fiches?par_page=1`, { headers: headers.value }),
        $fetch<any>(`${config.public.apiBase}/fiches?type_vigilance=EIM&par_page=1`, { headers: headers.value }),
        $fetch<any>(`${config.public.apiBase}/fiches?type_vigilance=MAPI&par_page=1`, { headers: headers.value }),
        $fetch<any>(`${config.public.apiBase}/fiches?cas_graves=true&par_page=1`, { headers: headers.value }),
      ])
      stats.value = {
        total:      total.meta?.total  ?? 0,
        eim:        eim.meta?.total    ?? 0,
        mapi:       mapi.meta?.total   ?? 0,
        en_attente: 0,
        cas_graves: graves.meta?.total ?? 0,
        ce_mois:    0,
      }
    } catch {}
  }

  return { stats, fetchStats }
}
