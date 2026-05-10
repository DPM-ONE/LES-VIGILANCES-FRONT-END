// stores/auth.ts
import { defineStore } from "pinia";

interface User {
  id: number;
  name: string;
  email: string;
  role?: string;
  role_label?: string;
  notificateur?: {
    id: number;
    nom_complet: string;
    profession: string | null;
    profession_label: string;
    photo_url: string | null;
    telephone: string | null;
    email: string | null;
    lieu_exercice: string | null;
    departement_code: string | null;
    district_id: number | null;
    centre_id: number | null;
    centre_sante: { id: number; nom: string; localisation: string } | null;
  } | null;
}

interface LoginPayload {
  email: string;
  password: string;
}

export const useAuthStore = defineStore("auth", () => {
  const token   = ref<string | null>(null);
  const user    = ref<User | null>(null);
  const loading = ref(false);
  const error   = ref<string | null>(null);

  const isAuthenticated = computed(() => !!token.value);

  function init() {
    const tokenCookie = useCookie<string | null>("dpm_token");
    const userCookie  = useCookie<User | null>("dpm_user");
    if (tokenCookie.value) token.value = tokenCookie.value;
    if (userCookie.value)  user.value  = userCookie.value;
  }

  function clearAuth() {
    token.value = null;
    user.value  = null;
    useCookie("dpm_token").value = null;
    useCookie("dpm_user").value  = null;
  }

  async function login(payload: LoginPayload) {
    loading.value = true;
    error.value   = null;
    try {
      const config = useRuntimeConfig();
      const response = await $fetch<{ token: string; user: User }>(
        `${config.public.apiBase}/auth/login`,
        {
          method: "POST",
          body: payload,
          headers: { "Content-Type": "application/json", Accept: "application/json" },
        },
      );
      token.value = response.token;
      user.value  = response.user;
      // maxAge matches server token lifetime (24 h = 1 440 min)
      useCookie<string>("dpm_token", { maxAge: 60 * 60 * 24 }).value = response.token;
      useCookie<User>("dpm_user",   { maxAge: 60 * 60 * 24 }).value = response.user;
      return true;
    } catch (e: any) {
      error.value =
        e?.data?.message ??
        e?.data?.errors?.email?.[0] ??
        "Identifiants incorrects.";
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function logout() {
    try {
      const config = useRuntimeConfig();
      await $fetch(`${config.public.apiBase}/auth/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token.value}`, Accept: "application/json" },
      });
    } catch {
    } finally {
      token.value = null;
      user.value  = null;
      useCookie("dpm_token").value = null;
      useCookie("dpm_user").value  = null;
      navigateTo("/login");
    }
  }

  function patchUser(patch: Partial<User>) {
    if (!user.value) return;
    user.value = { ...user.value, ...patch };
    useCookie<User>("dpm_user", { maxAge: 60 * 60 * 24 * 7 }).value = user.value;
  }

  async function refreshUser() {
    if (!token.value) return;
    try {
      const config = useRuntimeConfig();
      const fresh = await $fetch<User>(`${config.public.apiBase}/auth/me`, {
        headers: { Authorization: `Bearer ${token.value}`, Accept: "application/json" },
      });
      user.value = fresh;
      useCookie<User>("dpm_user", { maxAge: 60 * 60 * 24 * 7 }).value = fresh;
    } catch {}
  }

  return { user, token, loading, error, isAuthenticated, init, login, logout, clearAuth, patchUser, refreshUser };
});
