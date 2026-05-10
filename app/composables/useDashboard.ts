// composables/useDashboard.ts

export interface DashboardStats {
  periode: string;

  vue_ensemble: {
    total: number;
    eim: number;
    mapi: number;
    cas_graves: number;
    deces: number;
    sequelles: number;
    aggravations: number;
    gueris: number;
    hospitalisations: number;
    prolongations_hospit: number;
    femmes_enceintes: number;
    avec_plante: number;
    automedication: number;
    erreurs_med: number;
    produits_defectueux: number;
  };

  pipeline: {
    brouillon: number;
    soumise: number;
    en_cours: number;
    validee: number;
    rejetee: number;
    archivee: number;
    taux_validation: number;
    taux_rejet: number;
  };

  produits: {
    distincts: number;
    lots_suspects: number;
    voies: { nom: string; count: number; pct: number }[];
    top_produits: { nom: string; count: number }[];
  };

  geographie: {
    depts_actifs: number;
    centres_actifs: number;
    top_depts: { nom: string; count: number; pct: number }[];
  };

  notificateurs: {
    total: number;
    actifs: number;
    inactifs_90j: number;
    moy_fiches: number;
    professions: { nom: string; count: number; pct: number }[];
  };

  temporalite: {
    fiches_ce_mois: number;
    fiches_7_jours: number;
    delai_moy_heures: number;
    delai_soumission_j: number;
  };

  generated_at: string;
}

export const useDashboard = () => {
  const config = useRuntimeConfig();
  const auth = useAuthStore();

  const stats = ref<DashboardStats | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const headers = computed(() => ({
    Authorization: `Bearer ${auth.token}`,
    Accept: "application/json",
  }));

  async function fetchDashboard(periode = "all") {
    loading.value = true;
    error.value = null;

    try {
      stats.value = await $fetch<DashboardStats>(
        `${config.public.apiBase}/stats/dashboard`,
        { headers: headers.value, params: { periode } },
      );
    } catch (e: any) {
      error.value = e?.data?.message ?? "Erreur chargement statistiques.";
    } finally {
      loading.value = false;
    }
  }

  return { stats, loading, error, fetchDashboard };
};
