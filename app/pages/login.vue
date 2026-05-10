<template>
  <div class="login-page">
    <!-- ── REDIRECT LOADER ────────────────────────────────── -->
    <Transition name="loader-fade">
      <div v-if="redirecting" class="redirect-loader">
        <div class="redirect-loader__grid" />
        <div class="redirect-loader__orb redirect-loader__orb--1" />
        <div class="redirect-loader__orb redirect-loader__orb--2" />
        <div class="redirect-loader__orb redirect-loader__orb--3" />

        <div class="redirect-loader__body">
          <div class="redirect-loader__ring-wrap">
            <svg
              class="redirect-loader__ring-svg"
              viewBox="0 0 110 110"
              fill="none"
            >
              <circle
                cx="55"
                cy="55"
                r="51"
                stroke="url(#ringGrad)"
                stroke-width="1.5"
                stroke-dasharray="6 4"
                stroke-linecap="round"
              />
              <circle cx="55" cy="4" r="3" fill="#009a44" opacity="0.9" />
              <defs>
                <linearGradient
                  id="ringGrad"
                  x1="0"
                  y1="0"
                  x2="110"
                  y2="110"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stop-color="#009a44" stop-opacity="0.7" />
                  <stop offset="0.5" stop-color="#f7d000" stop-opacity="0.4" />
                  <stop offset="1" stop-color="#ce1126" stop-opacity="0.3" />
                </linearGradient>
              </defs>
            </svg>
            <div class="redirect-loader__ring-inner">
              <img
                src="/images/logo/android-chrome-512x512.png"
                class="redirect-loader__logo"
                alt="Les Vigilances — MSP Congo"
              />
            </div>
          </div>

          <div class="redirect-loader__badge">
            <span class="redirect-loader__badge-dot" />
            <span class="redirect-loader__badge-label">Authentifié</span>
          </div>

          <p class="redirect-loader__title">Connexion réussie</p>
          <p class="redirect-loader__sub">
            Redirection vers le tableau de bord…
          </p>

          <div class="redirect-loader__flag">
            <span class="redirect-loader__flag-v" />
            <span class="redirect-loader__flag-y" />
            <span class="redirect-loader__flag-r" />
          </div>

          <div class="redirect-loader__progress-wrap">
            <div class="redirect-loader__progress-track">
              <div class="redirect-loader__progress-fill" />
            </div>
          </div>
        </div>
      </div>
    </Transition>
    <!-- ── LAYOUT SPLIT ───────────────────────────────────── -->
    <div class="auth-wrap">
      <!-- PANNEAU GAUCHE — Identité visuelle -->
      <div class="auth-brand">
        <div class="brand-body">
          <!-- Logo -->
          <div class="brand-logo">
            <div class="brand-logo__frame">
              <img
                src="/images/logo/android-chrome-512x512.png"
                alt="MSP Congo"
              />
            </div>
            <div>
              <span class="brand-logo__name">Les Vigilances</span>
              <span class="brand-logo__sub">République du Congo</span>
            </div>
          </div>

          <!-- Pills EIM / MAPI -->
          <div class="brand-type-pills">
            <div class="brand-pill">
              <span class="brand-pill__code brand-pill__code--eim">EIM</span>
              <span class="brand-pill__label">Effets Indésirables</span>
            </div>
            <div class="brand-pill">
              <span class="brand-pill__code brand-pill__code--mapi">MAPI</span>
              <span class="brand-pill__label">Post-vaccinaux</span>
            </div>
          </div>

          <!-- Titre -->
          <h1 class="brand-headline">
            Système National<br />des <em>Vigilances</em>
          </h1>
          <p class="brand-desc">
            Enregistrement, suivi et analyse des effets indésirables
            médicamenteux et des manifestations post-vaccinales indésirables sur
            l'ensemble du territoire congolais.
          </p>

          <!-- Features -->
          <div class="brand-feats"></div>
        </div>

        <p class="brand-foot">
          © {{ new Date().getFullYear() }} Ministère de la Santé · Tous droits
          réservés
        </p>
      </div>

      <!-- PANNEAU DROIT — Formulaire -->
      <div class="auth-form-panel">
        <!-- Bande tricolore -->
        <div class="af-flag-top"><span /><span /><span /></div>

        <div class="af-inner">
          <div class="af-eyebrow">Connexion sécurisée</div>
          <h2 class="af-title">Accéder à votre espace</h2>
          <p class="af-sub">
            Saisissez vos identifiants pour accéder à la plateforme de
            notification.
          </p>

          <!-- Email -->
          <div class="field">
            <label class="field__lbl" for="email">
              Adresse email <span class="req">*</span>
            </label>
            <div class="field__wrap">
              <span class="field__ico">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </span>
              <input
                id="email"
                v-model="form.email"
                type="email"
                class="field__inp"
                :class="{ 'is-err': errors.email }"
                placeholder="email@domaine.cg"
                autocomplete="email"
                @keyup.enter="handleLogin"
              />
            </div>
            <p v-if="errors.email" class="field__err">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                width="11"
                height="11"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {{ errors.email }}
            </p>
          </div>

          <!-- Mot de passe -->
          <div class="field">
            <label class="field__lbl" for="password">
              Mot de passe <span class="req">*</span>
            </label>
            <div class="field__wrap">
              <span class="field__ico">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </span>
              <input
                id="password"
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                class="field__inp"
                :class="{ 'is-err': errors.password }"
                placeholder="••••••••"
                autocomplete="current-password"
                style="padding-right: 44px"
                @keyup.enter="handleLogin"
              />
              <button
                type="button"
                class="field__eye"
                :aria-label="
                  showPassword
                    ? 'Masquer le mot de passe'
                    : 'Afficher le mot de passe'
                "
                @click="showPassword = !showPassword"
              >
                <!-- Œil ouvert -->
                <svg
                  v-if="!showPassword"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                <!-- Œil barré -->
                <svg
                  v-else
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path
                    d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"
                  />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              </button>
            </div>
            <p v-if="errors.password" class="field__err">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                width="11"
                height="11"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {{ errors.password }}
            </p>
          </div>

          <!-- Bouton connexion -->
          <button
            class="btn-sub"
            :disabled="authStore.loading"
            @click="handleLogin"
          >
            <!-- Spinner chargement -->
            <svg
              v-if="authStore.loading"
              class="spin"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
            >
              <path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0" />
            </svg>
            <!-- Icône connexion -->
            <svg
              v-else
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
            >
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="10 17 15 12 10 7" />
              <line x1="15" y1="12" x2="3" y2="12" />
            </svg>
            <span>{{
              authStore.loading ? "Connexion en cours…" : "Se connecter"
            }}</span>
          </button>

          <!-- Accès réservé -->
          <div class="af-access">
            <p>
              Accès réservé au personnel autorisé du MSP.<br />
              Problème de connexion ?
              <a href="mailto:dpm@sante.gouv.cg">dpm@sante.gouv.cg</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: "auth",
  middleware: [],
});

const authStore = useAuthStore();
const toast = useToastStore();
const router = useRouter();
const route = useRoute();

const redirectTarget = computed(() => {
  const r = route.query.redirect;
  return typeof r === 'string' && r.startsWith('/') ? r : '/dashboard';
});

if (authStore.isAuthenticated) {
  await navigateTo(redirectTarget.value, { replace: true });
}

/* ── État formulaire ─────────────────────────────────────── */
const form = reactive({
  email: "",
  password: "",
});
const errors = reactive({
  email: "",
  password: "",
});
const showPassword = ref(false);
const redirecting = ref(false);

/* ── Validation côté client ──────────────────────────────── */
function validate(): boolean {
  errors.email = "";
  errors.password = "";

  if (!form.email) {
    errors.email = "L'adresse email est requise.";
    return false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = "Format d'email invalide.";
    return false;
  }
  if (!form.password) {
    errors.password = "Le mot de passe est requis.";
    return false;
  }
  if (form.password.length < 6) {
    errors.password = "Le mot de passe doit contenir au moins 6 caractères.";
    return false;
  }
  return true;
}

/* ── Soumission ──────────────────────────────────────────── */
async function handleLogin() {
  if (!validate()) return;

  const success = await authStore.login({
    email: form.email,
    password: form.password,
  });

  if (success) {
    /* Affiche le redirect-loader puis navigue */
    redirecting.value = true;
    toast.success("Bienvenue sur les Vigilances.", "Connexion réussie");
    await new Promise((resolve) => setTimeout(resolve, 1800));
    await router.push(redirectTarget.value);
  } else {
    toast.error(
      authStore.error ?? "Identifiants incorrects.",
      "Échec de connexion",
    );
  }
}
</script>
