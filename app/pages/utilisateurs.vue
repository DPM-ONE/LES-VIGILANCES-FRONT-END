<template>
  <div>
    <!-- ══════════════ EN-TÊTE ══════════════ -->
    <div class="us-header">
      <div class="us-header-left">
        <h1>Gestion des utilisateurs</h1>
        <p>Comptes, rôles et associations aux notificateurs</p>
      </div>
      <button class="us-add-btn" @click="openCreate">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Nouvel utilisateur
      </button>
    </div>

    <!-- ══════════════ STATS ══════════════ -->
    <div class="us-stats">
      <div class="us-stat-card">
        <div class="us-stat-icon" style="background:#dbeafe">
          <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
        </div>
        <div class="us-stat-val">{{ users.length }}</div>
        <div class="us-stat-lbl">Total</div>
      </div>
      <div class="us-stat-card">
        <div class="us-stat-icon" style="background:#fef3c7">
          <svg viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
        </div>
        <div class="us-stat-val">{{ countByRole('super_admin') }}</div>
        <div class="us-stat-lbl">Super Admins</div>
      </div>
      <div class="us-stat-card">
        <div class="us-stat-icon" style="background:#d1fae5">
          <svg viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
          </svg>
        </div>
        <div class="us-stat-val">{{ countByRole('validateur') }}</div>
        <div class="us-stat-lbl">Validateurs</div>
      </div>
      <div class="us-stat-card">
        <div class="us-stat-icon" style="background:#ede9fe">
          <svg viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
          </svg>
        </div>
        <div class="us-stat-val">{{ countByRole('agent') }}</div>
        <div class="us-stat-lbl">Agents</div>
      </div>
      <div class="us-stat-card">
        <div class="us-stat-icon" style="background:#fee2e2">
          <svg viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        <div class="us-stat-val">{{ users.filter(u => !u.notificateur_id).length }}</div>
        <div class="us-stat-lbl">Non liés</div>
      </div>
    </div>

    <!-- ══════════════ TOOLBAR ══════════════ -->
    <div class="us-toolbar">
      <div class="us-search-wrap">
        <svg class="us-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input v-model="search" class="us-search-input" placeholder="Rechercher par nom, email…"/>
      </div>
      <select v-model="filterRole" class="us-select">
        <option value="">Tous les rôles</option>
        <option value="super_admin">Super Admin</option>
        <option value="validateur">Validateur</option>
        <option value="agent">Agent</option>
      </select>
      <select v-model="filterLie" class="us-select">
        <option value="">Tous les comptes</option>
        <option value="lie">Liés à un notificateur</option>
        <option value="non_lie">Non liés</option>
      </select>
    </div>

    <!-- ══════════════ ERREUR ══════════════ -->
    <div v-if="error" class="us-error-bar">{{ error }}</div>

    <!-- ══════════════ TABLE ══════════════ -->
    <div class="us-table-wrap">
      <div v-if="loading" class="us-loading">
        <svg class="us-spin" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
        </svg>
        Chargement…
      </div>
      <table v-else class="us-table">
        <thead>
          <tr>
            <th>Utilisateur</th>
            <th>Rôle</th>
            <th>Notificateur associé</th>
            <th>Créé le</th>
            <th class="us-th-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="filteredUsers.length === 0">
            <td colspan="5" class="us-empty">Aucun utilisateur trouvé.</td>
          </tr>
          <tr v-for="u in filteredUsers" :key="u.id" class="us-row">
            <!-- Utilisateur -->
            <td>
              <div class="us-user-cell">
                <div class="us-avatar" :style="avatarStyle(u)">{{ initiales(u.name) }}</div>
                <div class="us-user-info">
                  <div class="us-user-name">{{ u.name }}</div>
                  <div class="us-user-email">{{ u.email }}</div>
                </div>
              </div>
            </td>
            <!-- Rôle -->
            <td>
              <span class="us-role-badge" :class="`us-role-${u.role}`">{{ u.role_label }}</span>
            </td>
            <!-- Notificateur -->
            <td>
              <div v-if="u.notificateur" class="us-notif-cell">
                <div class="us-notif-name">{{ u.notificateur.nom_complet }}</div>
                <div class="us-notif-sub">{{ u.notificateur.profession_label }}
                  <span v-if="u.notificateur.centre_sante"> — {{ u.notificateur.centre_sante.nom }}</span>
                </div>
              </div>
              <span v-else class="us-non-lie">Non lié</span>
            </td>
            <!-- Date -->
            <td class="us-date">{{ formatDate(u.created_at) }}</td>
            <!-- Actions -->
            <td>
              <div class="us-actions">
                <button class="us-btn-action us-btn-edit" title="Modifier" @click="openEdit(u)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                </button>
                <button class="us-btn-action us-btn-pwd" title="Changer le mot de passe" @click="openPassword(u)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </button>
                <button class="us-btn-action us-btn-delete" title="Supprimer" @click="openDelete(u)" :disabled="u.id === authStore.user?.id">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                    <path d="M10 11v6"/><path d="M14 11v6"/>
                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- ══════════════ MODAL CRÉER / MODIFIER ══════════════ -->
    <Transition name="us-modal-fade">
      <div v-if="showForm" class="us-overlay" @click.self="showForm = false">
        <Transition name="us-modal-slide">
          <div v-if="showForm" class="us-modal">
            <div class="us-modal-header">
              <div>
                <div class="us-modal-title">{{ editTarget ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur' }}</div>
                <div class="us-modal-sub">{{ editTarget ? editTarget.email : 'Remplissez les informations du compte' }}</div>
              </div>
              <button class="us-modal-close" @click="showForm = false">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>

            <div class="us-modal-body">
              <!-- Nom -->
              <div class="us-field">
                <label class="us-label">Nom complet <span class="us-req">*</span></label>
                <input v-model="form.name" class="us-input" :class="{ 'us-input-err': formErrors.name }" placeholder="Ex : Jean MOUKASSA"/>
                <span v-if="formErrors.name" class="us-err-msg">{{ formErrors.name[0] }}</span>
              </div>
              <!-- Email -->
              <div class="us-field">
                <label class="us-label">Adresse email <span class="us-req">*</span></label>
                <input v-model="form.email" type="email" class="us-input" :class="{ 'us-input-err': formErrors.email }" placeholder="nom@dpm.cg"/>
                <span v-if="formErrors.email" class="us-err-msg">{{ formErrors.email[0] }}</span>
              </div>
              <!-- Mot de passe (seulement à la création) -->
              <div v-if="!editTarget" class="us-field">
                <label class="us-label">Mot de passe <span class="us-req">*</span></label>
                <div class="us-input-wrap">
                  <input v-model="form.password" :type="showPwd ? 'text' : 'password'" class="us-input" :class="{ 'us-input-err': formErrors.password }" placeholder="Min. 8 caractères"/>
                  <button type="button" class="us-eye" @click="showPwd = !showPwd">
                    <svg v-if="!showPwd" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                    </svg>
                    <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  </button>
                </div>
                <span v-if="formErrors.password" class="us-err-msg">{{ formErrors.password[0] }}</span>
              </div>
              <!-- Rôle -->
              <div class="us-field">
                <label class="us-label">Rôle <span class="us-req">*</span></label>
                <select v-model="form.role" class="us-select-full" :class="{ 'us-input-err': formErrors.role }">
                  <option value="">— Sélectionner un rôle —</option>
                  <option value="super_admin">Super Administrateur</option>
                  <option value="validateur">Validateur</option>
                  <option value="agent">Agent</option>
                </select>
                <span v-if="formErrors.role" class="us-err-msg">{{ formErrors.role[0] }}</span>
                <div class="us-role-hint">
                  <span v-if="form.role === 'super_admin'">Accès total — gestion des utilisateurs, validation, archivage.</span>
                  <span v-else-if="form.role === 'validateur'">Peut valider et rejeter les fiches soumises.</span>
                  <span v-else-if="form.role === 'agent'">Crée et soumet des fiches de notification.</span>
                </div>
              </div>
              <!-- Notificateur associé -->
              <div class="us-field">
                <label class="us-label">Notificateur associé</label>
                <select v-model="form.notificateur_id" class="us-select-full">
                  <option :value="null">— Aucun notificateur —</option>
                  <option
                    v-for="n in notificateursDispos"
                    :key="n.id"
                    :value="n.id"
                    :disabled="notificateursPris.has(n.id)"
                    :style="notificateursPris.has(n.id) ? { color: '#94a3b8' } : {}"
                  >
                    {{ notificateursPris.has(n.id) ? '🔒 ' : '' }}{{ n.nom_complet }} — {{ n.profession_label }}{{ n.centre_sante ? ' (' + n.centre_sante.nom + ')' : '' }}{{ notificateursPris.has(n.id) ? ' — déjà lié' : '' }}
                  </option>
                </select>
                <span v-if="formErrors.notificateur_id" class="us-err-msg">{{ formErrors.notificateur_id[0] }}</span>
                <div class="us-field-hint">Un notificateur ne peut être lié qu'à un seul compte.</div>
              </div>

              <div v-if="formError" class="us-form-error">{{ formError }}</div>
            </div>

            <div class="us-modal-footer">
              <button class="us-btn-cancel" @click="showForm = false">Annuler</button>
              <button class="us-btn-save" :disabled="saving" @click="submitForm">
                <svg v-if="saving" class="us-btn-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                {{ saving ? 'Enregistrement…' : (editTarget ? 'Mettre à jour' : 'Créer le compte') }}
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>

    <!-- ══════════════ MODAL MOT DE PASSE ══════════════ -->
    <Transition name="us-modal-fade">
      <div v-if="showPwdModal" class="us-overlay" @click.self="showPwdModal = false">
        <Transition name="us-modal-slide">
          <div v-if="showPwdModal" class="us-modal us-modal-sm">
            <div class="us-modal-header">
              <div>
                <div class="us-modal-title">Changer le mot de passe</div>
                <div class="us-modal-sub">{{ pwdTarget?.name }}</div>
              </div>
              <button class="us-modal-close" @click="showPwdModal = false">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
            <div class="us-modal-body">
              <div class="us-field">
                <label class="us-label">Nouveau mot de passe <span class="us-req">*</span></label>
                <div class="us-input-wrap">
                  <input v-model="pwdForm.password" :type="showPwd1 ? 'text' : 'password'" class="us-input" :class="{ 'us-input-err': pwdErrors.password }" placeholder="Min. 8 car., chiffres + lettres"/>
                  <button type="button" class="us-eye" @click="showPwd1 = !showPwd1">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path v-if="!showPwd1" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle v-if="!showPwd1" cx="12" cy="12" r="3"/>
                      <path v-if="showPwd1" d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                      <path v-if="showPwd1" d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                      <line v-if="showPwd1" x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  </button>
                </div>
                <span v-if="pwdErrors.password" class="us-err-msg">{{ pwdErrors.password[0] }}</span>
              </div>
              <div class="us-field">
                <label class="us-label">Confirmer le mot de passe <span class="us-req">*</span></label>
                <div class="us-input-wrap">
                  <input v-model="pwdForm.confirmation" :type="showPwd2 ? 'text' : 'password'" class="us-input" placeholder="Répéter le mot de passe"/>
                  <button type="button" class="us-eye" @click="showPwd2 = !showPwd2">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path v-if="!showPwd2" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle v-if="!showPwd2" cx="12" cy="12" r="3"/>
                      <path v-if="showPwd2" d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                      <line v-if="showPwd2" x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  </button>
                </div>
                <div v-if="pwdForm.password && pwdForm.confirmation && pwdForm.password !== pwdForm.confirmation" class="us-err-msg">Les mots de passe ne correspondent pas.</div>
              </div>
              <!-- Jauge de force -->
              <div class="us-pwd-strength">
                <div class="us-pwd-bar">
                  <div class="us-pwd-fill" :style="{ width: (pwdStrength?.pct ?? 0) + '%', background: pwdStrength?.color ?? '#e2e8f0' }"/>
                </div>
                <span :style="{ color: pwdStrength?.color ?? '#94a3b8' }">{{ pwdStrength?.label ?? '' }}</span>
              </div>
              <div v-if="pwdFormError" class="us-form-error">{{ pwdFormError }}</div>
            </div>
            <div class="us-modal-footer">
              <button class="us-btn-cancel" @click="showPwdModal = false">Annuler</button>
              <button class="us-btn-save" :disabled="savingPwd || pwdForm.password !== pwdForm.confirmation" @click="submitPassword">
                <svg v-if="savingPwd" class="us-btn-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                {{ savingPwd ? 'Mise à jour…' : 'Changer le mot de passe' }}
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>

    <!-- ══════════════ MODAL SUPPRESSION ══════════════ -->
    <Transition name="us-modal-fade">
      <div v-if="showDeleteModal" class="us-overlay" @click.self="showDeleteModal = false">
        <Transition name="us-modal-slide">
          <div v-if="showDeleteModal" class="us-modal us-modal-sm">
            <div class="us-delete-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                <path d="M10 11v6"/><path d="M14 11v6"/>
              </svg>
            </div>
            <h3 class="us-delete-title">Supprimer ce compte ?</h3>
            <p class="us-delete-desc">
              Vous allez supprimer le compte <strong>{{ deleteTarget?.name }}</strong>
              ({{ deleteTarget?.email }}). Cette action est irréversible.
            </p>
            <div class="us-modal-footer">
              <button class="us-btn-cancel" @click="showDeleteModal = false">Annuler</button>
              <button class="us-btn-delete-confirm" :disabled="deleting" @click="confirmDelete">
                <svg v-if="deleting" class="us-btn-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                {{ deleting ? 'Suppression…' : 'Supprimer définitivement' }}
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import type { AppUser } from '~/composables/useUsers'

definePageMeta({ layout: 'default' })

const authStore = useAuthStore()
const toast     = useToastStore()
const config    = useRuntimeConfig()

// Garde — super admin uniquement
onMounted(async () => {
  if (authStore.user?.role !== 'super_admin') {
    await navigateTo('/dashboard')
    return
  }
  await fetchUsers()
  await chargerNotificateurs()
})

const {
  users, loading, error,
  fetchUsers, createUser, updateUser, changerMotDePasse, deleteUser,
} = useUsers()

// ── FILTRES ──────────────────────────────────────────────
const search     = ref('')
const filterRole = ref('')
const filterLie  = ref('')

const filteredUsers = computed(() => {
  return users.value.filter(u => {
    const q = search.value.toLowerCase()
    if (q && !u.name.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) return false
    if (filterRole.value && u.role !== filterRole.value) return false
    if (filterLie.value === 'lie'     && !u.notificateur_id) return false
    if (filterLie.value === 'non_lie' && u.notificateur_id)  return false
    return true
  })
})

function countByRole(role: string) {
  return users.value.filter(u => u.role === role).length
}

// ── NOTIFICATEURS DISPONIBLES ─────────────────────────────
const notificateursDispos = ref<Array<{
  id: number; nom_complet: string; profession_label: string; centre_sante: { nom: string } | null
}>>([])

// IDs déjà liés à un autre utilisateur (grisés dans le select)
const notificateursPris = computed<Set<number>>(() => {
  const exclus = editTarget.value?.notificateur_id ?? null
  return new Set(
    users.value
      .map(u => u.notificateur_id)
      .filter((id): id is number => id !== null && id !== exclus)
  )
})

async function chargerNotificateurs() {
  try {
    const res = await $fetch<any>(`${config.public.apiBase}/notificateurs?par_page=500`, {
      headers: { Authorization: `Bearer ${authStore.token}`, Accept: 'application/json' },
    })
    const tous = (res as any).data ?? []
    // On garde les notificateurs libres + celui déjà lié à l'utilisateur en édition
    notificateursDispos.value = tous.map((n: any) => ({
      id: n.id,
      nom_complet: n.nom_complet,
      profession_label: n.profession_label,
      centre_sante: n.centre_sante ?? null,
    }))
  } catch {}
}

// ── MODAL CRÉER / MODIFIER ────────────────────────────────
const showForm   = ref(false)
const editTarget = ref<AppUser | null>(null)
const saving     = ref(false)
const showPwd    = ref(false)
const formError  = ref('')
const formErrors = ref<Record<string, string[]>>({})

const form = reactive({
  name: '', email: '', password: '', role: '', notificateur_id: null as number | null,
})

function openCreate() {
  editTarget.value = null
  Object.assign(form, { name: '', email: '', password: '', role: 'agent', notificateur_id: null })
  formErrors.value = {}; formError.value = ''; showPwd.value = false
  showForm.value = true
}

function openEdit(u: AppUser) {
  editTarget.value = u
  Object.assign(form, { name: u.name, email: u.email, password: '', role: u.role, notificateur_id: u.notificateur_id })
  formErrors.value = {}; formError.value = ''; showPwd.value = false
  showForm.value = true
}

async function submitForm() {
  formErrors.value = {}; formError.value = ''; saving.value = true
  try {
    if (editTarget.value) {
      const res = await updateUser(editTarget.value.id, {
        name: form.name, email: form.email, role: form.role, notificateur_id: form.notificateur_id,
      })
      if (!res.ok) { formErrors.value = res.errors ?? {}; formError.value = res.message ?? ''; return }
      toast.success('Utilisateur mis à jour.', 'Succès')
    } else {
      const res = await createUser({
        name: form.name, email: form.email, password: form.password,
        role: form.role, notificateur_id: form.notificateur_id,
      })
      if (!res.ok) { formErrors.value = res.errors ?? {}; formError.value = res.message ?? ''; return }
      toast.success('Compte créé avec succès.', 'Succès')
    }
    showForm.value = false
  } finally {
    saving.value = false
  }
}

// ── MODAL MOT DE PASSE ────────────────────────────────────
const showPwdModal = ref(false)
const pwdTarget    = ref<AppUser | null>(null)
const savingPwd    = ref(false)
const showPwd1     = ref(false)
const showPwd2     = ref(false)
const pwdFormError = ref('')
const pwdErrors    = ref<Record<string, string[]>>({})
const pwdForm      = reactive({ password: '', confirmation: '' })

function openPassword(u: AppUser) {
  pwdTarget.value = u
  Object.assign(pwdForm, { password: '', confirmation: '' })
  pwdErrors.value = {}; pwdFormError.value = ''; showPwd1.value = false; showPwd2.value = false
  showPwdModal.value = true
}

const pwdStrength = computed(() => {
  const p = pwdForm.password
  if (!p) return { pct: 0, label: '', color: '#e2e8f0' }
  let score = 0
  if (p.length >= 8)  score++
  if (p.length >= 12) score++
  if (/[A-Z]/.test(p)) score++
  if (/[0-9]/.test(p)) score++
  if (/[^A-Za-z0-9]/.test(p)) score++
  const levels = [
    { pct: 20, label: 'Très faible', color: '#ef4444' },
    { pct: 40, label: 'Faible',      color: '#f97316' },
    { pct: 60, label: 'Moyen',       color: '#eab308' },
    { pct: 80, label: 'Fort',        color: '#22c55e' },
    { pct: 100,label: 'Très fort',   color: '#10b981' },
  ]
  return levels[Math.min(score - 1, 4)] ?? levels[0]
})

async function submitPassword() {
  pwdErrors.value = {}; pwdFormError.value = ''; savingPwd.value = true
  try {
    const res = await changerMotDePasse(pwdTarget.value!.id, pwdForm.password, pwdForm.confirmation)
    if (!res.ok) { pwdErrors.value = (res as any).errors ?? {}; pwdFormError.value = (res as any).message ?? ''; return }
    toast.success('Mot de passe mis à jour.', 'Succès')
    showPwdModal.value = false
  } finally {
    savingPwd.value = false
  }
}

// ── MODAL SUPPRESSION ─────────────────────────────────────
const showDeleteModal = ref(false)
const deleteTarget    = ref<AppUser | null>(null)
const deleting        = ref(false)

function openDelete(u: AppUser) {
  deleteTarget.value = u
  showDeleteModal.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  const res = await deleteUser(deleteTarget.value.id)
  deleting.value = false
  if (!res.ok) { toast.error(res.message ?? 'Erreur.', 'Impossible de supprimer'); return }
  toast.success('Compte supprimé.', 'Suppression')
  showDeleteModal.value = false
}

// ── UTILITAIRES ───────────────────────────────────────────
function initiales(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?'
}

const AVATAR_COLORS: Record<string, string> = {
  super_admin: '#7c3aed',
  validateur:  '#059669',
  agent:       '#3b82f6',
}
function avatarStyle(u: AppUser) {
  return { background: AVATAR_COLORS[u.role] ?? '#64748b' }
}

function formatDate(dt: string) {
  return dt ? new Date(dt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'
}
</script>

<style scoped>
/* ── LAYOUT ──────────────────────────────────────────────── */
.us-header {
  display: flex; align-items: flex-start; justify-content: space-between;
  margin-bottom: 24px;
}
.us-header-left h1 { font-size: 1.4rem; font-weight: 700; color: #0f172a; margin: 0 0 4px; }
.us-header-left p  { font-size: 0.83rem; color: #64748b; margin: 0; }

.us-add-btn {
  display: flex; align-items: center; gap: 7px;
  background: #2563eb; color: #fff;
  border: none; border-radius: 10px; padding: 10px 18px;
  font-size: 0.85rem; font-weight: 600; cursor: pointer;
  transition: background 0.15s;
}
.us-add-btn:hover { background: #1d4ed8; }
.us-add-btn svg { width: 15px; height: 15px; }

/* ── STATS ────────────────────────────────────────────────── */
.us-stats {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 14px;
  margin-bottom: 20px;
}
.us-stat-card {
  background: #fff; border: 1px solid #f1f5f9; border-radius: 12px;
  padding: 16px; display: flex; flex-direction: column; align-items: center; gap: 6px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
}
.us-stat-icon {
  width: 38px; height: 38px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
}
.us-stat-icon svg { width: 18px; height: 18px; }
.us-stat-val { font-size: 1.5rem; font-weight: 800; color: #0f172a; line-height: 1; }
.us-stat-lbl { font-size: 0.72rem; color: #64748b; text-align: center; }

/* ── TOOLBAR ──────────────────────────────────────────────── */
.us-toolbar {
  display: flex; gap: 10px; align-items: center; margin-bottom: 16px; flex-wrap: wrap;
}
.us-search-wrap {
  position: relative; flex: 1; min-width: 220px;
}
.us-search-icon {
  position: absolute; left: 10px; top: 50%; transform: translateY(-50%);
  width: 15px; height: 15px; color: #94a3b8; pointer-events: none;
}
.us-search-input {
  width: 100%; padding: 9px 12px 9px 34px;
  border: 1.5px solid #e2e8f0; border-radius: 9px;
  font-size: 0.85rem; color: #334155; outline: none; box-sizing: border-box;
  transition: border-color 0.15s;
}
.us-search-input:focus { border-color: #93c5fd; }
.us-select {
  padding: 9px 12px; border: 1.5px solid #e2e8f0; border-radius: 9px;
  font-size: 0.85rem; color: #334155; outline: none; cursor: pointer;
  background: #fff;
}

/* ── TABLE ────────────────────────────────────────────────── */
.us-table-wrap {
  background: #fff; border: 1px solid #f1f5f9; border-radius: 14px;
  overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}
.us-loading {
  display: flex; align-items: center; justify-content: center; gap: 10px;
  padding: 48px; color: #64748b; font-size: 0.9rem;
}
.us-spin { width: 20px; height: 20px; animation: uspin 0.8s linear infinite; }
@keyframes uspin { to { transform: rotate(360deg); } }

.us-table { width: 100%; border-collapse: collapse; }
.us-table thead th {
  padding: 12px 16px; font-size: 0.72rem; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.06em; color: #64748b;
  background: #f8fafc; border-bottom: 1px solid #f1f5f9; text-align: left;
}
.us-th-actions { text-align: right; }
.us-row td { padding: 14px 16px; border-bottom: 1px solid #f8fafc; vertical-align: middle; }
.us-row:last-child td { border-bottom: none; }
.us-row:hover td { background: #fafbff; }
.us-empty { text-align: center; color: #94a3b8; padding: 40px 16px !important; font-size: 0.88rem; }

.us-user-cell { display: flex; align-items: center; gap: 12px; }
.us-avatar {
  width: 38px; height: 38px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.8rem; font-weight: 700; color: #fff; flex-shrink: 0;
}
.us-user-name  { font-size: 0.88rem; font-weight: 600; color: #1e293b; }
.us-user-email { font-size: 0.78rem; color: #64748b; }

.us-role-badge {
  display: inline-flex; align-items: center;
  padding: 3px 10px; border-radius: 99px;
  font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em;
}
.us-role-super_admin { background: #ede9fe; color: #7c3aed; }
.us-role-validateur  { background: #d1fae5; color: #059669; }
.us-role-agent       { background: #dbeafe; color: #2563eb; }

.us-notif-name  { font-size: 0.85rem; font-weight: 600; color: #1e293b; }
.us-notif-sub   { font-size: 0.75rem; color: #64748b; }
.us-non-lie     { font-size: 0.78rem; color: #94a3b8; font-style: italic; }
.us-date        { font-size: 0.8rem; color: #64748b; white-space: nowrap; }

.us-actions { display: flex; gap: 6px; justify-content: flex-end; }
.us-btn-action {
  width: 32px; height: 32px; border-radius: 8px; border: 1.5px solid;
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: all 0.15s; background: transparent;
}
.us-btn-action svg { width: 14px; height: 14px; }
.us-btn-edit   { border-color: #bfdbfe; color: #2563eb; }
.us-btn-edit:hover   { background: #eff6ff; }
.us-btn-pwd    { border-color: #bbf7d0; color: #059669; }
.us-btn-pwd:hover    { background: #f0fdf4; }
.us-btn-delete { border-color: #fecaca; color: #dc2626; }
.us-btn-delete:hover { background: #fff1f2; }
.us-btn-delete:disabled { opacity: 0.35; cursor: not-allowed; }

/* ── MODALS ───────────────────────────────────────────────── */
.us-overlay {
  position: fixed; inset: 0; z-index: 200;
  background: rgba(15,23,42,0.55); backdrop-filter: blur(3px);
  display: flex; align-items: center; justify-content: center; padding: 20px;
}
.us-modal {
  background: #fff; border-radius: 16px;
  width: min(560px, 96vw); max-height: 92vh;
  display: flex; flex-direction: column;
  box-shadow: 0 24px 72px rgba(0,0,0,0.2);
}
.us-modal-sm { width: min(440px, 96vw); }

.us-modal-header {
  display: flex; align-items: flex-start; justify-content: space-between;
  padding: 20px 24px 16px; border-bottom: 1px solid #f1f5f9; flex-shrink: 0;
}
.us-modal-title { font-size: 1.05rem; font-weight: 700; color: #0f172a; }
.us-modal-sub   { font-size: 0.8rem; color: #64748b; margin-top: 2px; }
.us-modal-close {
  width: 32px; height: 32px; padding: 0;
  display: flex; align-items: center; justify-content: center;
  background: #fff; border: 1.5px solid #e2e8f0;
  border-radius: 8px; cursor: pointer; color: #94a3b8;
  transition: all 0.18s ease; flex-shrink: 0;
}
.us-modal-close:hover {
  background: #fef2f2; border-color: #fca5a5; color: #dc2626;
  box-shadow: 0 0 0 3px rgba(220,38,38,0.10);
}
.us-modal-close svg { width: 16px; height: 16px; }

.us-modal-body { padding: 20px 24px; overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 16px; }

.us-field { display: flex; flex-direction: column; gap: 5px; }
.us-label { font-size: 0.8rem; font-weight: 600; color: #374151; }
.us-req   { color: #ef4444; }
.us-input, .us-select-full {
  padding: 9px 12px; border: 1.5px solid #e2e8f0; border-radius: 9px;
  font-size: 0.875rem; color: #1e293b; outline: none; transition: border-color 0.15s;
  background: #fff; width: 100%; box-sizing: border-box;
}
.us-input:focus, .us-select-full:focus { border-color: #93c5fd; }
.us-input-err { border-color: #fca5a5; background: #fff8f8; }
.us-err-msg   { font-size: 0.75rem; color: #dc2626; }
.us-field-hint, .us-role-hint {
  font-size: 0.75rem; color: #64748b; font-style: italic;
}

.us-input-wrap { position: relative; }
.us-input-wrap .us-input { padding-right: 40px; }
.us-eye {
  position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
  background: none; border: none; cursor: pointer; color: #94a3b8; padding: 2px;
}
.us-eye svg { width: 16px; height: 16px; }

.us-pwd-strength { display: flex; flex-direction: column; gap: 4px; }
.us-pwd-bar { height: 5px; background: #f1f5f9; border-radius: 99px; overflow: hidden; }
.us-pwd-fill { height: 100%; border-radius: 99px; transition: width 0.3s, background 0.3s; }
.us-pwd-strength span { font-size: 0.72rem; font-weight: 600; align-self: flex-end; }

.us-form-error {
  padding: 10px 14px; background: #fff1f2; border: 1px solid #fecaca;
  border-radius: 8px; color: #dc2626; font-size: 0.8rem;
}

.us-modal-footer {
  padding: 14px 24px; border-top: 1px solid #f1f5f9;
  display: flex; gap: 8px; justify-content: flex-end; flex-shrink: 0;
}
.us-btn-cancel {
  padding: 9px 18px; border: 1.5px solid #e2e8f0; border-radius: 9px;
  background: #fff; color: #374151; font-size: 0.85rem; font-weight: 600;
  cursor: pointer; transition: all 0.18s ease;
}
.us-btn-cancel:hover {
  background: #fef2f2; border-color: #fca5a5; color: #dc2626;
}
.us-btn-save {
  display: flex; align-items: center; gap: 7px;
  padding: 9px 20px; border: none; border-radius: 9px;
  background: #2563eb; color: #fff; font-size: 0.85rem; font-weight: 600;
  cursor: pointer; transition: background 0.15s;
}
.us-btn-save:hover:not(:disabled) { background: #1d4ed8; }
.us-btn-save:disabled { opacity: 0.6; cursor: not-allowed; }
.us-btn-spin { width: 14px; height: 14px; animation: uspin 0.8s linear infinite; }

/* Delete modal */
.us-delete-icon {
  width: 56px; height: 56px; border-radius: 50%; background: #fee2e2;
  display: flex; align-items: center; justify-content: center;
  margin: 24px auto 0; color: #dc2626;
}
.us-delete-icon svg { width: 24px; height: 24px; }
.us-delete-title { text-align: center; font-size: 1.05rem; font-weight: 700; color: #0f172a; margin: 12px 24px 4px; }
.us-delete-desc  { text-align: center; font-size: 0.85rem; color: #64748b; margin: 0 24px 8px; }
.us-btn-delete-confirm {
  display: flex; align-items: center; gap: 7px;
  padding: 9px 20px; border: none; border-radius: 9px;
  background: #dc2626; color: #fff; font-size: 0.85rem; font-weight: 600;
  cursor: pointer; transition: background 0.15s;
}
.us-btn-delete-confirm:hover:not(:disabled) { background: #b91c1c; }
.us-btn-delete-confirm:disabled { opacity: 0.6; cursor: not-allowed; }

.us-error-bar {
  padding: 10px 14px; background: #fff1f2; border: 1px solid #fecaca;
  border-radius: 8px; color: #dc2626; font-size: 0.85rem; margin-bottom: 12px;
}

/* Transitions */
.us-modal-fade-enter-active, .us-modal-fade-leave-active { transition: opacity 0.2s; }
.us-modal-fade-enter-from, .us-modal-fade-leave-to { opacity: 0; }
.us-modal-slide-enter-active { transition: all 0.26s cubic-bezier(0.34,1.56,0.64,1); }
.us-modal-slide-leave-active { transition: all 0.16s ease; }
.us-modal-slide-enter-from, .us-modal-slide-leave-to { opacity: 0; transform: scale(0.94); }
</style>
