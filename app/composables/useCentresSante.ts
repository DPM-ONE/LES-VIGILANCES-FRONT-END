// composables/useCentresSante.ts

export interface TypeCentre {
  value: string;
  label: string;
}
export interface GeoItem {
  id: number;
  nom: string;
  departement_id?: number;
  commune_id?: number;
  numero?: number;
  chef_lieu?: string;
}
export interface GeoEnums {
  types_centre: TypeCentre[];
  departements: GeoItem[];
  districts: GeoItem[];
  communes: GeoItem[];
  arrondissements: GeoItem[];
}

export interface CentreSante {
  id: number;
  nom: string;
  type_centre: string;
  type_centre_label: string;
  ville: string | null;
  telephone: string | null;
  localisation: string;
  notificateurs_count: number;
  district_id: number | null;
  commune_id: number | null;
  arrondissement_id: number | null;
  district?: any;
  commune?: any;
  arrondissement?: any;
  notificateurs?: any[];
  created_at: string;
}

export interface CentreSanteForm {
  nom: string;
  type_centre: string;
  ville: string;
  telephone: string;
  district_id?: number | null;
  commune_id?: number | null;
  arrondissement_id?: number | null;
}

export const useCentresSante = () => {
  const config = useRuntimeConfig();
  const auth = useAuthStore();

  const items = ref<CentreSante[]>([]);
  const meta = ref<any>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const enums = ref<GeoEnums | null>(null);
  const enumsLoaded = ref(false);

  const headers = computed(() => ({
    Authorization: `Bearer ${auth.token}`,
    "Content-Type": "application/json",
    Accept: "application/json",
  }));

  // ── Enums ──────────────────────────────────────────────────
  async function loadEnums() {
    if (enumsLoaded.value) return;
    try {
      enums.value = await $fetch<GeoEnums>(
        `${config.public.apiBase}/centres-sante/enums`,
        { headers: headers.value },
      );
      enumsLoaded.value = true;
    } catch (e) {
      console.error("Erreur enums centres:", e);
    }
  }

  // ── Liste ──────────────────────────────────────────────────
  async function fetchAll(params: Record<string, any> = {}) {
    loading.value = true;
    error.value = null;
    try {
      const clean = Object.fromEntries(
        Object.entries(params).filter(
          ([, v]) => v !== "" && v !== null && v !== undefined,
        ),
      );
      const data = await $fetch<any>(`${config.public.apiBase}/centres-sante`, {
        headers: headers.value,
        params: clean,
      });
      items.value = data.data;
      meta.value = data.meta;
    } catch (e: any) {
      error.value = e?.data?.message ?? "Erreur chargement des centres.";
    } finally {
      loading.value = false;
    }
  }

  // ── Créer ──────────────────────────────────────────────────
  async function create(
    form: CentreSanteForm,
  ): Promise<{ ok: boolean; errors?: any }> {
    try {
      await $fetch(`${config.public.apiBase}/centres-sante`, {
        method: "POST",
        headers: headers.value,
        body: form,
      });
      return { ok: true };
    } catch (e: any) {
      return {
        ok: false,
        errors: e?.data?.erreurs ?? e?.data?.errors ?? {},
      };
    }
  }

  // ── Modifier ───────────────────────────────────────────────
  async function update(
    id: number,
    form: Partial<CentreSanteForm>,
  ): Promise<{ ok: boolean; errors?: any }> {
    try {
      await $fetch(`${config.public.apiBase}/centres-sante/${id}`, {
        method: "PUT",
        headers: headers.value,
        body: form,
      });
      return { ok: true };
    } catch (e: any) {
      return {
        ok: false,
        errors: e?.data?.erreurs ?? e?.data?.errors ?? {},
      };
    }
  }

  // ── Supprimer ──────────────────────────────────────────────
  async function remove(
    id: number,
  ): Promise<{ ok: boolean; message?: string }> {
    try {
      await $fetch(`${config.public.apiBase}/centres-sante/${id}`, {
        method: "DELETE",
        headers: headers.value,
      });
      return { ok: true };
    } catch (e: any) {
      return {
        ok: false,
        message: e?.data?.message ?? "Erreur lors de la suppression.",
      };
    }
  }

  // ── Détail ─────────────────────────────────────────────────
  async function fetchOne(id: number): Promise<CentreSante | null> {
    try {
      const res = await $fetch<{ data: CentreSante }>(
        `${config.public.apiBase}/centres-sante/${id}`,
        { headers: headers.value },
      );
      return res.data;
    } catch {
      return null;
    }
  }

  return {
    items,
    meta,
    loading,
    error,
    enums,
    enumsLoaded,
    loadEnums,
    fetchAll,
    create,
    update,
    remove,
    fetchOne,
  };
};
