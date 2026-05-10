<template>
  <div class="lg-root">
    <!-- ══════════ EN-TÊTE ══════════════════════════════════════ -->
    <div class="lg-header">
      <div class="lg-header-left">
        <button class="lg-back-btn" @click="navigateTo('/dashboard')">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            width="16"
            height="16"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <div>
          <h1>Monitoring des logs</h1>
          <p>Supervision en temps réel — erreurs, traçabilité, sessions</p>
        </div>
      </div>
      <div class="lg-header-right">
        <span class="lg-refresh-time">Mis à jour {{ lastRefresh }}</span>
        <button
          class="lg-refresh-btn"
          :class="{ spinning: refreshing }"
          @click="refreshAll"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            width="16"
            height="16"
          >
            <polyline points="23 4 23 10 17 10" />
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
          </svg>
          Actualiser
        </button>
      </div>
    </div>

    <!-- ══════════ ALERTES CRITIQUES ═══════════════════════════ -->
    <Transition name="lg-alert-fade">
      <div
        v-if="stats?.text_errors_today > 0 || stats?.failed_jobs > 0"
        class="lg-alerts"
      >
        <div class="lg-alert-icon">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            width="18"
            height="18"
          >
            <path
              d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
            />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        </div>
        <div class="lg-alert-body">
          <div class="lg-alert-title">Alertes actives</div>
          <div class="lg-alert-items">
            <span
              v-if="stats?.text_errors_today > 0"
              class="lg-alert-item lg-alert-error"
            >
              {{ stats.text_errors_today }} erreur(s) aujourd'hui dans les logs
            </span>
            <span
              v-if="stats?.failed_jobs > 0"
              class="lg-alert-item lg-alert-warning"
            >
              {{ stats.failed_jobs }} job(s) en échec dans la file d'attente
            </span>
            <span v-if="stats?.last_error" class="lg-alert-item lg-alert-info">
              Dernière erreur : {{ stats.last_error.message }} —
              {{ stats.last_error.at }}
            </span>
          </div>
        </div>
      </div>
    </Transition>

    <!-- ══════════ STATS CARDS ══════════════════════════════════ -->
    <div class="lg-stats">
      <div class="lg-stat-card lg-stat-error">
        <div class="lg-stat-accent" />
        <div class="lg-stat-icon">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <div class="lg-stat-val">{{ stats?.text_errors_today ?? "—" }}</div>
        <div class="lg-stat-lbl">Erreurs aujourd'hui</div>
      </div>
      <div class="lg-stat-card lg-stat-warning">
        <div class="lg-stat-accent" />
        <div class="lg-stat-icon">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path
              d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
            />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        </div>
        <div class="lg-stat-val">{{ stats?.text_warnings_today ?? "—" }}</div>
        <div class="lg-stat-lbl">Avertissements</div>
      </div>
      <div class="lg-stat-card lg-stat-session">
        <div class="lg-stat-accent" />
        <div class="lg-stat-icon">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 00-3-3.87" />
            <path d="M16 3.13a4 4 0 010 7.75" />
          </svg>
        </div>
        <div class="lg-stat-val">{{ stats?.active_sessions ?? "—" }}</div>
        <div class="lg-stat-lbl">Sessions actives</div>
      </div>
      <div class="lg-stat-card lg-stat-audit">
        <div class="lg-stat-accent" />
        <div class="lg-stat-icon">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
        </div>
        <div class="lg-stat-val">{{ stats?.audits_today ?? "—" }}</div>
        <div class="lg-stat-lbl">Audits aujourd'hui</div>
      </div>
      <div class="lg-stat-card lg-stat-job">
        <div class="lg-stat-accent" />
        <div class="lg-stat-icon">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="2" y="7" width="20" height="14" rx="2" />
            <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
          </svg>
        </div>
        <div class="lg-stat-val">{{ stats?.failed_jobs ?? "—" }}</div>
        <div class="lg-stat-lbl">Jobs échoués</div>
      </div>
      <div class="lg-stat-card lg-stat-files">
        <div class="lg-stat-accent" />
        <div class="lg-stat-icon">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9z" />
            <polyline points="13 2 13 9 20 9" />
          </svg>
        </div>
        <div class="lg-stat-val">{{ stats?.log_files_count ?? "—" }}</div>
        <div class="lg-stat-lbl">Fichiers de log</div>
      </div>
    </div>

    <!-- ══════════ ONGLETS ══════════════════════════════════════ -->
    <div class="lg-tabs">
      <button
        v-for="t in TABS"
        :key="t.id"
        class="lg-tab"
        :class="{ active: activeTab === t.id }"
        @click="switchTab(t.id)"
      >
        <span class="lg-tab-label">{{ t.label }}</span>
        <span v-if="t.badge" class="lg-tab-badge" :class="t.badgeClass">{{
          t.badge
        }}</span>
      </button>
    </div>

    <!-- ══════════ CONTENU DES ONGLETS ══════════════════════════ -->
    <div class="lg-panel">
      <!-- ─── LOGS TEXTE ─────────────────────────────────────── -->
      <div v-if="activeTab === 'text'" class="lg-section">
        <div class="lg-section-header">
          <div class="lg-section-filters">
            <select v-model="textDate" class="lg-select" @change="loadTextLogs">
              <option disabled value="">Choisir une date</option>
              <option v-for="d in availableDates" :key="d" :value="d.replace('laravel-', '')">
                {{ formatDateLabel(d) }}
              </option>
            </select>
            <select
              v-model="textLevel"
              class="lg-select"
              @change="loadTextLogs"
            >
              <option value="">Tous les niveaux</option>
              <option value="ERROR">Erreurs</option>
              <option value="WARNING">Avertissements</option>
              <option value="INFO">Info</option>
              <option value="DEBUG">Debug</option>
            </select>
            <span class="lg-count-badge">{{ textLogs.length }} entrée(s)</span>
          </div>
          <button
            class="lg-clear-btn"
            :disabled="clearing.text"
            @click="confirmClear('text')"
          >
            <svg
              v-if="clearing.text"
              class="lg-spin"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              width="13"
              height="13"
            >
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
            <svg
              v-else
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              width="13"
              height="13"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
            </svg>
            Vider les logs
          </button>
        </div>

        <div v-if="loadingText" class="lg-loading">Chargement…</div>
        <div v-else-if="textLogs.length === 0" class="lg-empty">
          Aucune entrée pour cette date et ce niveau.
        </div>
        <div v-else class="lg-log-list">
          <div
            v-for="(e, i) in textLogs"
            :key="i"
            class="lg-log-entry"
            :class="`lg-level-${e.level.toLowerCase()}`"
          >
            <div class="lg-log-meta">
              <span
                class="lg-log-badge"
                :class="`lg-badge-${e.level.toLowerCase()}`"
                >{{ e.level }}</span
              >
              <span class="lg-log-time">{{ formatLogAt(e.at) }}</span>
            </div>
            <div class="lg-log-interpreted">{{ e.interpreted }}</div>
            <div class="lg-log-raw">{{ e.message }}</div>
            <div v-if="e.context?.userId" class="lg-log-ctx">
              Utilisateur ID : {{ e.context.userId }}
            </div>
          </div>
        </div>
      </div>

      <!-- ─── AUDIT TRAIL ────────────────────────────────────── -->
      <div v-if="activeTab === 'audit'" class="lg-section">
        <div class="lg-section-header">
          <div class="lg-section-filters">
            <input
              type="date"
              v-model="auditDate"
              class="lg-input-date"
              @change="auditPage = 1; loadAudits()"
            />
            <select v-model="auditEvent" class="lg-select" @change="auditPage = 1; loadAudits()">
              <option value="">Tous les événements</option>
              <option value="created">Créations</option>
              <option value="updated">Modifications</option>
              <option value="deleted">Suppressions</option>
            </select>
            <select v-model="auditModel" class="lg-select" @change="auditPage = 1; loadAudits()">
              <option value="">Tous les modèles</option>
              <option value="FicheNotification">Fiches</option>
              <option value="Notificateur">Notificateurs</option>
              <option value="CentreSante">Centres de santé</option>
              <option value="User">Utilisateurs</option>
            </select>
            <button v-if="auditDate" class="lg-clear-filter-btn" @click="auditDate = ''; auditPage = 1; loadAudits()">
              ✕ Réinitialiser la date
            </button>
            <span class="lg-count-badge">{{ auditTotal }} entrée(s)</span>
          </div>
          <button
            class="lg-clear-btn"
            :disabled="clearing.audit"
            @click="confirmClear('audit')"
          >
            <svg
              v-if="clearing.audit"
              class="lg-spin"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              width="13"
              height="13"
            >
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
            <svg
              v-else
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              width="13"
              height="13"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
            </svg>
            Vider l'audit
          </button>
        </div>

        <div v-if="loadingAudit" class="lg-loading">Chargement…</div>
        <div v-else-if="audits.length === 0" class="lg-empty">
          Aucun enregistrement d'audit.
        </div>
        <div v-else class="lg-table-wrap">
          <table class="lg-table">
            <thead>
              <tr>
                <th>Quand</th>
                <th>Qui</th>
                <th>Action</th>
                <th>Sur quoi</th>
                <th>Interprétation</th>
                <th>IP</th>
                <th>Avant / Après</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="a in audits"
                :key="a.id"
                :class="`lg-audit-${a.event}`"
              >
                <td class="lg-td-time">{{ formatDt(a.at) }}</td>
                <td>
                  <div class="lg-user-name">{{ a.user?.name ?? "—" }}</div>
                  <div class="lg-user-role">
                    <span
                      class="lg-role-badge"
                      :class="`lg-role-${a.user?.role ?? 'unknown'}`"
                      >{{ roleLabel(a.user?.role) }}</span
                    >
                  </div>
                </td>
                <td>
                  <span class="lg-event-badge" :class="`lg-event-${a.event}`">
                    {{ a.event_label }}
                  </span>
                </td>
                <td>
                  <div class="lg-model-label">{{ a.model_label }}</div>
                  <div class="lg-model-id">#{{ a.model_id }}</div>
                </td>
                <td class="lg-interpreted-cell">{{ a.interpreted }}</td>
                <td class="lg-ip">{{ a.ip_address ?? "—" }}</td>
                <td>
                  <button
                    v-if="a.old_values || a.new_values"
                    class="lg-diff-btn"
                    @click="openDiff(a)"
                  >
                    Voir difference
                  </button>
                  <span v-else class="lg-no-diff">—</span>
                </td>
              </tr>
            </tbody>
          </table>
          <!-- Pagination -->
          <div v-if="auditLastPage > 1" class="lg-pagination">
            <button
              class="lg-page-btn"
              :disabled="auditPage === 1"
              @click="
                auditPage--;
                loadAudits();
              "
            >
              ‹
            </button>
            <span class="lg-page-info"
              >Page {{ auditPage }} / {{ auditLastPage }}</span
            >
            <button
              class="lg-page-btn"
              :disabled="auditPage === auditLastPage"
              @click="
                auditPage++;
                loadAudits();
              "
            >
              ›
            </button>
          </div>
        </div>
      </div>

      <!-- ─── SESSIONS ──────────────────────────────────────── -->
      <div v-if="activeTab === 'sessions'" class="lg-section">
        <div class="lg-section-header">
          <span class="lg-count-badge">{{ sessions.length }} connexion(s) via token</span>
        </div>
        <div v-if="loadingSessions" class="lg-loading">Chargement…</div>
        <div v-else-if="sessions.length === 0" class="lg-empty">
          Aucune connexion récente enregistrée.
        </div>
        <div v-else class="lg-table-wrap">
          <table class="lg-table">
            <thead>
              <tr>
                <th>Statut</th>
                <th>Utilisateur</th>
                <th>Rôle</th>
                <th>Dernière activité</th>
                <th>Inactivité</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="s in sessions"
                :key="s.id"
                :class="s.is_active ? 'lg-session-active' : ''"
              >
                <td>
                  <span
                    class="lg-status-badge"
                    :class="s.is_active ? 'lg-status-active' : 'lg-status-inactive'"
                  >
                    <span class="lg-dot" :class="s.is_active ? 'lg-dot-active' : 'lg-dot-inactive'" />
                    {{ s.is_active ? "Active" : "Inactive" }}
                  </span>
                </td>
                <td>
                  <div class="lg-user-name">{{ s.user_name ?? "Non connecté" }}</div>
                  <div class="lg-ip">{{ s.user_email }}</div>
                </td>
                <td>
                  <span class="lg-role-badge" :class="`lg-role-${s.user_role ?? 'unknown'}`">
                    {{ roleLabel(s.user_role) }}
                  </span>
                </td>
                <td class="lg-td-time">{{ formatDt(s.last_activity) }}</td>
                <td>
                  <span class="lg-duration" :class="s.is_active ? 'lg-duration-active' : 'lg-duration-idle'">
                    {{ formatDuration(s.duration_min) }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ─── TOKENS ────────────────────────────────────────── -->
      <div v-if="activeTab === 'tokens'" class="lg-section">
        <div class="lg-section-header">
          <span class="lg-count-badge">{{ tokens.length }} token(s)</span>
        </div>
        <div v-if="loadingTokens" class="lg-loading">Chargement…</div>
        <div v-else-if="tokens.length === 0" class="lg-empty">
          Aucun token actif.
        </div>
        <div v-else class="lg-table-wrap">
          <table class="lg-table">
            <thead>
              <tr>
                <th>Statut</th>
                <th>Utilisateur</th>
                <th>Rôle</th>
                <th>Créé le</th>
                <th>Dernière utilisation</th>
                <th>Expire le</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="t in tokens"
                :key="t.id"
                :class="t.is_active ? 'lg-session-active' : ''"
              >
                <td>
                  <span
                    class="lg-status-badge"
                    :class="
                      t.is_active ? 'lg-status-recent' : 'lg-status-inactive'
                    "
                  >
                    <span
                      class="lg-dot"
                      :class="t.is_active ? 'lg-dot-active' : 'lg-dot-inactive'"
                    />
                    {{ t.is_active ? "Récent" : "Inactif" }}
                  </span>
                </td>
                <td>
                  <div class="lg-user-name">{{ t.user_name }}</div>
                  <div class="lg-ip">{{ t.user_email }}</div>
                </td>
                <td>
                  <span
                    class="lg-role-badge"
                    :class="`lg-role-${t.user_role ?? 'unknown'}`"
                    >{{ roleLabel(t.user_role) }}</span
                  >
                </td>
                <td class="lg-td-time">{{ formatDt(t.created_at) }}</td>
                <td class="lg-td-time">
                  {{ t.last_used_at ? formatDt(t.last_used_at) : "—" }}
                </td>
                <td class="lg-td-time">
                  {{ t.expires_at ? formatDt(t.expires_at) : "Jamais" }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ─── FAILED JOBS ───────────────────────────────────── -->
      <div v-if="activeTab === 'jobs'" class="lg-section">

        <!-- Sous-section : Jobs en file d'attente -->
        <div class="lg-subsection-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="15" height="15">
            <rect x="2" y="7" width="20" height="14" rx="2" />
            <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
          </svg>
          Jobs en file d'attente échoués
          <span class="lg-count-badge" style="margin-left: auto">{{ failedJobs.length }} job(s)</span>
          <div style="display: flex; gap: 8px">
            <button class="lg-retry-btn" :disabled="clearing.retry" @click="retryJobs">
              <svg v-if="clearing.retry" class="lg-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13">
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
              Relancer tous
            </button>
            <button class="lg-clear-btn" :disabled="clearing.jobs" @click="confirmClear('jobs')">
              <svg v-if="clearing.jobs" class="lg-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13">
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
              Vider
            </button>
          </div>
        </div>
        <div v-if="loadingJobs" class="lg-loading">Chargement…</div>
        <div v-else-if="failedJobs.length === 0" class="lg-empty lg-empty-ok">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="28" height="28">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          Aucun job échoué.
        </div>
        <div v-else class="lg-table-wrap" style="margin-bottom: 24px">
          <table class="lg-table">
            <thead>
              <tr>
                <th>File</th>
                <th>Échoué le</th>
                <th>Connexion</th>
                <th>Exception (extrait)</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="j in failedJobs" :key="j.id">
                <td><span class="lg-queue-badge">{{ j.queue }}</span></td>
                <td class="lg-td-time">{{ formatDt(j.failed_at) }}</td>
                <td class="lg-ip">{{ j.connection }}</td>
                <td class="lg-exception">{{ j.exception }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Séparateur -->
        <div class="lg-jobs-divider" />

        <!-- Sous-section : Activité email -->
        <div class="lg-subsection-title" style="margin-top: 20px; flex-wrap: wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="15" height="15">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
            <polyline points="22,6 12,13 2,6" />
          </svg>
          Activité email
          <input
            type="date"
            v-model="emailDate"
            class="lg-input-date"
            style="margin-left: 8px"
            @change="loadEmailLogs()"
          />
          <span class="lg-count-badge" style="margin-left: auto">{{ emailLogs.length }} événement(s)</span>
        </div>
        <div v-if="loadingEmailLogs" class="lg-loading">Chargement…</div>
        <div v-else-if="emailLogs.length === 0" class="lg-empty lg-empty-ok">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="28" height="28">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          Aucun événement email enregistré aujourd'hui.
        </div>
        <div v-else class="lg-log-list lg-email-log-list">
          <div
            v-for="(e, i) in emailLogs"
            :key="i"
            class="lg-log-entry"
            :class="`lg-level-${e.level.toLowerCase()}`"
          >
            <div class="lg-log-meta">
              <span class="lg-log-badge" :class="`lg-badge-${e.level.toLowerCase()}`">{{ e.level }}</span>
              <span class="lg-log-time">{{ formatLogAt(e.at) }}</span>
              <span v-if="e.level === 'WARNING'" class="lg-email-fail-badge">Échec envoi</span>
              <span v-else class="lg-email-ok-badge">Envoi réussi</span>
            </div>
            <div class="lg-log-interpreted">{{ e.interpreted }}</div>
            <div class="lg-log-raw">{{ e.message }}</div>
          </div>
        </div>

      </div>
    </div>

    <!-- ══════════ MODAL DIFF ════════════════════════════════════ -->
    <Transition name="lg-modal-fade">
      <div
        v-if="diffEntry"
        class="lg-modal-overlay"
        @click.self="diffEntry = null"
      >
        <div class="lg-modal">
          <div class="lg-modal-header">
            <div class="lg-modal-title">
              Différence — {{ diffEntry.model_label }} #{{ diffEntry.model_id }}
            </div>
            <button class="lg-modal-close" @click="diffEntry = null">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                width="14"
                height="14"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div class="lg-diff-grid">
            <div class="lg-diff-col lg-diff-old">
              <div class="lg-diff-col-title">Avant</div>
              <div
                v-if="
                  diffEntry.old_values &&
                  Object.keys(diffEntry.old_values).length
                "
              >
                <div
                  v-for="(val, key) in diffEntry.old_values"
                  :key="key"
                  class="lg-diff-row"
                >
                  <span class="lg-diff-key">{{ key }}</span>
                  <span class="lg-diff-val">{{ val ?? "—" }}</span>
                </div>
              </div>
              <div v-else class="lg-diff-empty">Aucune valeur précédente</div>
            </div>
            <div class="lg-diff-col lg-diff-new">
              <div class="lg-diff-col-title">Après</div>
              <div
                v-if="
                  diffEntry.new_values &&
                  Object.keys(diffEntry.new_values).length
                "
              >
                <div
                  v-for="(val, key) in diffEntry.new_values"
                  :key="key"
                  class="lg-diff-row"
                >
                  <span class="lg-diff-key">{{ key }}</span>
                  <span class="lg-diff-val">{{ val ?? "—" }}</span>
                </div>
              </div>
              <div v-else class="lg-diff-empty">Aucune nouvelle valeur</div>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- ══════════ MODAL CONFIRMATION DELETE ═════════════════════ -->
    <Transition name="lg-modal-fade">
      <div
        v-if="clearTarget"
        class="lg-modal-overlay"
        @click.self="clearTarget = null"
      >
        <div class="lg-modal lg-modal-confirm">
          <div class="lg-confirm-icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path
                d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
              />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </div>
          <div class="lg-confirm-title">Confirmer la suppression</div>
          <p class="lg-confirm-desc">{{ clearTargetDesc }}</p>
          <div class="lg-confirm-actions">
            <button class="lg-confirm-cancel" @click="clearTarget = null">
              Annuler
            </button>
            <button class="lg-confirm-ok" @click="executeClear">Vider</button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
definePageMeta({});

const config = useRuntimeConfig();
const auth = useAuthStore();
const toast = useToastStore();

const H = () => ({
  Authorization: `Bearer ${auth.token}`,
  Accept: "application/json",
});
const api = (path: string) => `${config.public.apiBase}${path}`;

// ── Tabs ───────────────────────────────────────────────
const activeTab = ref<"text" | "audit" | "sessions" | "tokens" | "jobs">(
  "text",
);

const TABS = computed(() => [
  {
    id: "text",
    label: "Logs texte",
    badge: stats.value?.text_errors_today || null,
    badgeClass: "lg-badge-error",
  },
  {
    id: "audit",
    label: "Audit trail",
    badge: stats.value?.audits_today || null,
    badgeClass: "lg-badge-audit",
  },
  {
    id: "sessions",
    label: "Sessions",
    badge: stats.value?.active_sessions || null,
    badgeClass: "lg-badge-session",
  },
  { id: "tokens", label: "Tokens API", badge: null, badgeClass: "" },
  {
    id: "jobs",
    label: "Jobs échoués",
    badge: stats.value?.failed_jobs || null,
    badgeClass: "lg-badge-job",
  },
]);

function switchTab(id: any) {
  activeTab.value = id;
  if (id === "text" && !textLogs.value.length) loadTextLogs();
  if (id === "audit" && !audits.value.length) loadAudits();
  if (id === "sessions" && !sessions.value.length) loadSessions();
  if (id === "tokens" && !tokens.value.length) loadTokens();
  if (id === "jobs") { if (!failedJobs.value.length) loadJobs(); loadEmailLogs(); }
}

// ── Stats ──────────────────────────────────────────────
const stats = ref<any>(null);
const refreshing = ref(false);
const lastRefresh = ref("jamais");

async function loadStats() {
  try {
    stats.value = await $fetch(api("/admin/logs/stats"), { headers: H() });
  } catch {}
}

async function refreshAll() {
  refreshing.value = true;
  await Promise.all([
    loadStats(),
    activeTab.value === "text" ? loadTextLogs() : Promise.resolve(),
    activeTab.value === "audit" ? loadAudits() : Promise.resolve(),
    activeTab.value === "sessions" ? loadSessions() : Promise.resolve(),
    activeTab.value === "tokens" ? loadTokens() : Promise.resolve(),
    activeTab.value === "jobs" ? Promise.all([loadJobs(), loadEmailLogs()]) : Promise.resolve(),
  ]);
  lastRefresh.value = new Date().toLocaleTimeString("fr-FR");
  refreshing.value = false;
}

// ── Logs texte ─────────────────────────────────────────
const textLogs = ref<any[]>([]);
const textDate = ref(new Date().toISOString().slice(0, 10));
const textLevel = ref("");
const availableDates = ref<string[]>([]);
const loadingText = ref(false);

async function loadTextLogs() {
  loadingText.value = true;
  try {
    const r: any = await $fetch(api("/admin/logs/text"), {
      headers: H(),
      params: { date: textDate.value, level: textLevel.value },
    });
    textLogs.value = r.entries ?? [];
    availableDates.value = r.available_dates ?? [];
  } catch {
    textLogs.value = [];
  } finally {
    loadingText.value = false;
  }
}

// ── Audit ──────────────────────────────────────────────
const audits = ref<any[]>([]);
const auditTotal = ref(0);
const auditPage = ref(1);
const auditLastPage = ref(1);
const auditEvent = ref("");
const auditModel = ref("");
const auditDate  = ref("");
const loadingAudit = ref(false);

async function loadAudits() {
  loadingAudit.value = true;
  try {
    const r: any = await $fetch(api("/admin/logs/audits"), {
      headers: H(),
      params: {
        event: auditEvent.value,
        model: auditModel.value,
        date:  auditDate.value,
        page: auditPage.value,
      },
    });
    audits.value = r.data ?? [];
    auditTotal.value = r.total ?? 0;
    auditLastPage.value = r.last_page ?? 1;
  } catch {
    audits.value = [];
  } finally {
    loadingAudit.value = false;
  }
}

// ── Sessions ───────────────────────────────────────────
const sessions = ref<any[]>([]);
const loadingSessions = ref(false);

async function loadSessions() {
  loadingSessions.value = true;
  try {
    const r: any = await $fetch(api("/admin/logs/sessions"), { headers: H() });
    sessions.value = r.data ?? [];
  } catch {
    sessions.value = [];
  } finally {
    loadingSessions.value = false;
  }
}

// ── Tokens ─────────────────────────────────────────────
const tokens = ref<any[]>([]);
const loadingTokens = ref(false);

async function loadTokens() {
  loadingTokens.value = true;
  try {
    const r: any = await $fetch(api("/admin/logs/tokens"), { headers: H() });
    tokens.value = r.data ?? [];
  } catch {
    tokens.value = [];
  } finally {
    loadingTokens.value = false;
  }
}

// ── Failed Jobs ────────────────────────────────────────
const failedJobs = ref<any[]>([]);
const loadingJobs = ref(false);

async function loadJobs() {
  loadingJobs.value = true;
  try {
    const r: any = await $fetch(api("/admin/logs/failed-jobs"), {
      headers: H(),
    });
    failedJobs.value = r.data ?? [];
  } catch {
    failedJobs.value = [];
  } finally {
    loadingJobs.value = false;
  }
}

// ── Email Logs ─────────────────────────────────────────
const emailLogs = ref<any[]>([]);
const loadingEmailLogs = ref(false);
const emailDate = ref(new Date().toISOString().slice(0, 10));

async function loadEmailLogs() {
  loadingEmailLogs.value = true;
  try {
    const r: any = await $fetch(api("/admin/logs/text"), {
      headers: H(),
      params: { date: emailDate.value, level: "" },
    });
    const all: any[] = r.entries ?? [];
    const keywords = ["mail", "MAIL-DEBUG", "Email non envoyé", "FicheSoumiseMail", "FicheValideeMail", "FicheRejetéeMail"];
    emailLogs.value = all.filter((e: any) =>
      keywords.some((k) => (e.message ?? "").toLowerCase().includes(k.toLowerCase()))
    );
  } catch {
    emailLogs.value = [];
  } finally {
    loadingEmailLogs.value = false;
  }
}

async function retryJobs() {
  clearing.value.retry = true;
  try {
    await $fetch(api("/admin/logs/retry-jobs"), {
      method: "POST",
      headers: H(),
    });
    toast.success("Jobs relancés.", "Relance ✓");
    await loadJobs();
  } catch {
    toast.error("Erreur lors de la relance.", "Erreur");
  } finally {
    clearing.value.retry = false;
  }
}

// ── Clear ──────────────────────────────────────────────
const clearing = ref({
  text: false,
  audit: false,
  sessions: false,
  jobs: false,
  retry: false,
});
const clearTarget = ref<string | null>(null);
const clearTargetDesc = computed(() => {
  const map: Record<string, string> = {
    text: "Tous les fichiers de log texte seront vidés (le contenu sera effacé, pas les fichiers).",
    audit:
      "Toutes les entrées de la table d'audit seront supprimées définitivement.",
    sessions: "Toutes les sessions (sauf la vôtre) seront supprimées.",
    jobs: "Tous les jobs échoués seront supprimés définitivement.",
  };
  return clearTarget.value ? map[clearTarget.value] : "";
});

function confirmClear(target: string) {
  clearTarget.value = target;
}

async function executeClear() {
  const t = clearTarget.value;
  if (!t) return;
  clearTarget.value = null;
  const map: Record<string, string> = {
    text: "/admin/logs/text",
    audit: "/admin/logs/audits",
    sessions: "/admin/logs/sessions",
    jobs: "/admin/logs/failed-jobs",
  };
  const k = t as keyof typeof clearing.value;
  (clearing.value as any)[k] = true;
  try {
    const r: any = await $fetch(api(map[t]), {
      method: "DELETE",
      headers: H(),
    });
    toast.success(r.message ?? "Suppression effectuée.", "Vidé ✓");
    await refreshAll();
  } catch {
    toast.error("Erreur lors de la suppression.", "Erreur");
  } finally {
    (clearing.value as any)[k] = false;
  }
}

// ── Diff modal ─────────────────────────────────────────
const diffEntry = ref<any>(null);
function openDiff(a: any) {
  diffEntry.value = a;
}

// ── Helpers ────────────────────────────────────────────
function formatDt(d: string | null): string {
  if (!d) return "—";
  return new Date(d).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatLogAt(at: string): string {
  if (!at) return '—';
  // "2026-05-07 15:24:10" → "07-05-2026 15:24:10"
  const parts = at.split(' ');
  const dateParts = (parts[0] ?? '').split('-');
  const [y, m, d] = dateParts;
  return `${d}-${m}-${y} ${parts[1] ?? ''}`.trim();
}

function formatDateLabel(d: string): string {
  const raw = d.replace('laravel-', ''); // "2026-05-07"
  const [y, m, day] = raw.split('-');
  const formatted = `${day}-${m}-${y}`; // "07-05-2026"
  const today = new Date().toISOString().slice(0, 10);
  if (raw === today) return `Aujourd'hui (${formatted})`;
  return formatted;
}

function formatDuration(min: number | null): string {
  if (min === null || min === undefined) return '—';
  if (min < 1) return 'À l\'instant';
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
}

function roleLabel(role: string | null): string {
  const map: Record<string, string> = {
    super_admin: "Super Admin",
    validateur: "Validateur",
    agent: "Agent",
  };
  return role ? (map[role] ?? role) : "—";
}

// ── Init ───────────────────────────────────────────────
onMounted(async () => {
  await loadStats();
  await loadTextLogs();
  lastRefresh.value = new Date().toLocaleTimeString("fr-FR");
});
</script>

<style scoped>
/* ── ROOT ─────────────────────────────────────────────── */
.lg-root {
  padding: 28px 32px;
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* ── HEADER ───────────────────────────────────────────── */
.lg-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}
.lg-header-left {
  display: flex;
  align-items: center;
  gap: 14px;
}
.lg-header-left h1 {
  font-size: 1.45rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
}
.lg-header-left p {
  font-size: 0.82rem;
  color: #64748b;
  margin: 2px 0 0;
}
.lg-header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.lg-refresh-time {
  font-size: 0.75rem;
  color: #94a3b8;
}

.lg-back-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.15s;
}
.lg-back-btn:hover {
  background: #e2e8f0;
}

.lg-refresh-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 16px;
  background: #0f172a;
  color: #fff;
  border: none;
  border-radius: 10px;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.15s,
    transform 0.15s;
}
.lg-refresh-btn:hover {
  background: #1e293b;
  transform: translateY(-1px);
}
.lg-refresh-btn.spinning svg {
  animation: lg-spin 0.8s linear infinite;
}

/* ── ALERTES ──────────────────────────────────────────── */
.lg-alerts {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  padding: 14px 18px;
  background: #fff7ed;
  border: 1.5px solid #fb923c;
  border-radius: 12px;
}
.lg-alert-icon {
  color: #ea580c;
  flex-shrink: 0;
  margin-top: 2px;
}
.lg-alert-title {
  font-weight: 700;
  font-size: 0.85rem;
  color: #c2410c;
  margin-bottom: 6px;
}
.lg-alert-items {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.lg-alert-item {
  font-size: 0.8rem;
  padding: 3px 10px;
  border-radius: 99px;
  display: inline-block;
  width: fit-content;
}
.lg-alert-error {
  background: #fee2e2;
  color: #b91c1c;
}
.lg-alert-warning {
  background: #fef3c7;
  color: #b45309;
}
.lg-alert-info {
  background: #f0f9ff;
  color: #0369a1;
}

/* ── STATS ────────────────────────────────────────────── */
.lg-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 14px;
}
.lg-stat-card {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 18px 16px 14px;
  position: relative;
  overflow: hidden;
  transition:
    box-shadow 0.15s,
    transform 0.15s;
}
.lg-stat-card:hover {
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.07);
  transform: translateY(-2px);
}
.lg-stat-accent {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  border-radius: 4px 0 0 4px;
}
.lg-stat-error .lg-stat-accent {
  background: #ef4444;
}
.lg-stat-warning .lg-stat-accent {
  background: #f59e0b;
}
.lg-stat-session .lg-stat-accent {
  background: #3b82f6;
}
.lg-stat-audit .lg-stat-accent {
  background: #8b5cf6;
}
.lg-stat-job .lg-stat-accent {
  background: #ef4444;
}
.lg-stat-files .lg-stat-accent {
  background: #6b7280;
}

.lg-stat-icon {
  width: 36px;
  height: 36px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
}
.lg-stat-error .lg-stat-icon {
  background: #fee2e2;
  color: #ef4444;
}
.lg-stat-warning .lg-stat-icon {
  background: #fef3c7;
  color: #f59e0b;
}
.lg-stat-session .lg-stat-icon {
  background: #dbeafe;
  color: #3b82f6;
}
.lg-stat-audit .lg-stat-icon {
  background: #ede9fe;
  color: #8b5cf6;
}
.lg-stat-job .lg-stat-icon {
  background: #fee2e2;
  color: #ef4444;
}
.lg-stat-files .lg-stat-icon {
  background: #f1f5f9;
  color: #6b7280;
}

.lg-stat-val {
  font-size: 1.7rem;
  font-weight: 800;
  color: #0f172a;
  line-height: 1;
}
.lg-stat-lbl {
  font-size: 0.72rem;
  color: #64748b;
  margin-top: 4px;
}

/* ── TABS ─────────────────────────────────────────────── */
.lg-tabs {
  display: flex;
  gap: 4px;
  background: #f1f5f9;
  border-radius: 12px;
  padding: 4px;
}
.lg-tab {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 16px;
  border-radius: 9px;
  background: transparent;
  border: none;
  font-size: 0.82rem;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}
.lg-tab:hover {
  background: #fff;
  color: #1e293b;
}
.lg-tab.active {
  background: #fff;
  color: #0f172a;
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.08);
}
.lg-tab-badge {
  font-size: 0.68rem;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 99px;
  min-width: 18px;
  text-align: center;
}
.lg-badge-error {
  background: #fee2e2;
  color: #b91c1c;
}
.lg-badge-audit {
  background: #ede9fe;
  color: #6d28d9;
}
.lg-badge-session {
  background: #dbeafe;
  color: #1d4ed8;
}
.lg-badge-job {
  background: #fee2e2;
  color: #b91c1c;
}

/* ── PANEL ────────────────────────────────────────────── */
.lg-panel {
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  overflow: hidden;
}
.lg-section {
  padding: 20px 24px;
}

.lg-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}
.lg-section-filters {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.lg-select {
  padding: 6px 10px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.82rem;
  color: #334155;
  background: #f8fafc;
  cursor: pointer;
}
.lg-select option {
  background: #ffffff;
  color: #1e293b;
}
.lg-count-badge {
  font-size: 0.75rem;
  color: #64748b;
  background: #f1f5f9;
  padding: 3px 10px;
  border-radius: 99px;
}
.lg-clear-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  background: #fff;
  border: 1.5px solid #fca5a5;
  border-radius: 8px;
  color: #dc2626;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}
.lg-clear-btn:hover:not(:disabled) {
  background: #fee2e2;
}
.lg-clear-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.lg-retry-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  background: #fff;
  border: 1.5px solid #93c5fd;
  border-radius: 8px;
  color: #1d4ed8;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}
.lg-retry-btn:hover:not(:disabled) {
  background: #dbeafe;
}

/* ── LOG LIST ─────────────────────────────────────────── */
.lg-log-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.lg-log-entry {
  border-radius: 10px;
  padding: 12px 14px;
  border-left: 3px solid transparent;
}
.lg-level-error {
  background: #fef2f2;
  border-color: #ef4444;
}
.lg-level-warning {
  background: #fffbeb;
  border-color: #f59e0b;
}
.lg-level-info {
  background: #f0f9ff;
  border-color: #3b82f6;
}
.lg-level-debug {
  background: #f8fafc;
  border-color: #94a3b8;
}
.lg-level-critical,
.lg-level-alert,
.lg-level-emergency {
  background: #fff1f2;
  border-color: #be123c;
}

.lg-log-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
}
.lg-log-badge {
  font-size: 0.65rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 99px;
  letter-spacing: 0.05em;
}
.lg-badge-error,
.lg-badge-critical,
.lg-badge-alert,
.lg-badge-emergency {
  background: #fee2e2;
  color: #b91c1c;
}
.lg-badge-warning {
  background: #fef3c7;
  color: #b45309;
}
.lg-badge-info {
  background: #dbeafe;
  color: #1d4ed8;
}
.lg-badge-debug {
  background: #f1f5f9;
  color: #64748b;
}

.lg-log-time {
  font-size: 0.72rem;
  color: #94a3b8;
}
.lg-log-interpreted {
  font-size: 0.84rem;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 4px;
}
.lg-log-raw {
  font-size: 0.75rem;
  color: #64748b;
  font-family: monospace;
  word-break: break-all;
}
.lg-log-ctx {
  font-size: 0.72rem;
  color: #7c3aed;
  margin-top: 4px;
}

/* ── TABLES ───────────────────────────────────────────── */
.lg-table-wrap {
  overflow-x: auto;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
}
.lg-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.82rem;
}
.lg-table thead {
  background: #f8fafc;
}
.lg-table th {
  padding: 10px 14px;
  text-align: left;
  font-size: 0.72rem;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid #e2e8f0;
  white-space: nowrap;
}
.lg-table td {
  padding: 10px 14px;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
}
.lg-table tr:last-child td {
  border-bottom: none;
}
.lg-table tr:hover td {
  background: #f8fafc;
}
.lg-audit-created td {
  border-left: 3px solid #22c55e;
}
.lg-audit-updated td {
  border-left: 3px solid #3b82f6;
}
.lg-audit-deleted td {
  border-left: 3px solid #ef4444;
}
.lg-session-active td {
  background: #f0fdf4 !important;
}

.lg-user-name {
  font-weight: 600;
  color: #1e293b;
}
.lg-user-role {
  font-size: 0.72rem;
  color: #475569;
  margin-top: 3px;
}

.lg-role-badge {
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 700;
  padding: 2px 9px;
  border-radius: 99px;
  white-space: nowrap;
}
.lg-role-super_admin {
  background: #fef3c7;
  color: #92400e;
}
.lg-role-validateur {
  background: #dbeafe;
  color: #1e40af;
}
.lg-role-agent {
  background: #dcfce7;
  color: #166534;
}
.lg-role-unknown {
  background: #f1f5f9;
  color: #64748b;
}

.lg-duration {
  display: inline-block;
  font-size: 0.75rem; font-weight: 600;
  padding: 2px 9px; border-radius: 99px;
}
.lg-duration-active { background: #dcfce7; color: #15803d; }
.lg-duration-idle   { background: #f1f5f9; color: #475569; }

.lg-td-time {
  color: #64748b;
  white-space: nowrap;
  font-size: 0.78rem;
}
.lg-ip {
  font-family: monospace;
  font-size: 0.76rem;
  color: #64748b;
}
.lg-ua {
  font-size: 0.76rem;
  color: #64748b;
}
.lg-model-label {
  font-weight: 600;
  color: #334155;
}
.lg-model-id {
  font-size: 0.72rem;
  color: #94a3b8;
}
.lg-interpreted-cell {
  max-width: 260px;
  font-size: 0.8rem;
  color: #334155;
}
.lg-exception {
  font-family: monospace;
  font-size: 0.72rem;
  color: #b91c1c;
  word-break: break-all;
  max-width: 340px;
}
.lg-queue-badge {
  background: #ede9fe;
  color: #6d28d9;
  font-size: 0.72rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 99px;
}

.lg-event-badge {
  font-size: 0.72rem;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 99px;
}
.lg-event-created {
  background: #dcfce7;
  color: #15803d;
}
.lg-event-updated {
  background: #dbeafe;
  color: #1d4ed8;
}
.lg-event-deleted {
  background: #fee2e2;
  color: #b91c1c;
}
.lg-event-restored {
  background: #fef3c7;
  color: #b45309;
}

.lg-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 6px;
  flex-shrink: 0;
}
.lg-dot-active {
  background: #22c55e;
  box-shadow: 0 0 0 3px #dcfce7;
}
.lg-dot-inactive {
  background: #cbd5e1;
}

.lg-status-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 99px;
  font-size: 0.75rem;
  font-weight: 700;
  white-space: nowrap;
}
.lg-status-active {
  background: #dcfce7;
  color: #15803d;
}
.lg-status-inactive {
  background: #f1f5f9;
  color: #475569;
}
.lg-status-recent {
  background: #dbeafe;
  color: #1e40af;
}

.lg-diff-btn {
  padding: 4px 10px;
  font-size: 0.75rem;
  font-weight: 600;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  color: #334155;
  cursor: pointer;
  transition: all 0.15s;
}
.lg-diff-btn:hover {
  background: #e2e8f0;
}
.lg-no-diff {
  color: #cbd5e1;
  font-size: 0.8rem;
}

/* ── PAGINATION ───────────────────────────────────────── */
.lg-pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 12px 16px;
  border-top: 1px solid #f1f5f9;
}
.lg-page-btn {
  padding: 5px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 7px;
  background: #fff;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background 0.15s;
}
.lg-page-btn:hover:not(:disabled) {
  background: #f1f5f9;
}
.lg-page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.lg-page-info {
  font-size: 0.8rem;
  color: #64748b;
}

/* ── ÉTATS VIDES ──────────────────────────────────────── */
.lg-loading {
  padding: 40px;
  text-align: center;
  color: #94a3b8;
  font-size: 0.85rem;
}
.lg-empty {
  padding: 40px;
  text-align: center;
  color: #94a3b8;
  font-size: 0.85rem;
}
.lg-empty-ok {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  color: #15803d;
}
.lg-empty-ok svg {
  color: #22c55e;
}

/* ── MODALS ───────────────────────────────────────────── */
.lg-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}
.lg-modal {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  width: 90%;
  max-width: 680px;
  max-height: 80vh;
  overflow-y: auto;
}
.lg-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 24px;
  border-bottom: 1px solid #e2e8f0;
}
.lg-modal-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: #0f172a;
}
.lg-modal-close {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.18s ease;
}
.lg-modal-close:hover {
  background: #fef2f2;
  color: #dc2626;
  border-color: #fca5a5;
  box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1);
}

.lg-diff-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0;
  padding: 20px 24px;
  gap: 16px;
}
.lg-diff-col {
  border-radius: 10px;
  overflow: hidden;
}
.lg-diff-old {
  border: 1px solid #fca5a5;
}
.lg-diff-new {
  border: 1px solid #86efac;
}
.lg-diff-col-title {
  padding: 8px 12px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}
.lg-diff-old .lg-diff-col-title {
  background: #fee2e2;
  color: #b91c1c;
}
.lg-diff-new .lg-diff-col-title {
  background: #dcfce7;
  color: #15803d;
}
.lg-diff-row {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 12px;
  border-top: 1px solid #f1f5f9;
  font-size: 0.8rem;
}
.lg-diff-key {
  color: #64748b;
  font-weight: 600;
  flex-shrink: 0;
}
.lg-diff-val {
  color: #1e293b;
  font-family: monospace;
  word-break: break-all;
  text-align: right;
}
.lg-diff-empty {
  padding: 16px 12px;
  color: #94a3b8;
  font-size: 0.8rem;
  font-style: italic;
}

.lg-modal-confirm {
  max-width: 420px;
  padding: 32px 28px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
}
.lg-confirm-icon {
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background: #fff7ed;
  color: #ea580c;
  display: flex;
  align-items: center;
  justify-content: center;
}
.lg-confirm-title {
  font-size: 1rem;
  font-weight: 700;
  color: #0f172a;
}
.lg-confirm-desc {
  font-size: 0.83rem;
  color: #64748b;
  line-height: 1.5;
}
.lg-confirm-actions {
  display: flex;
  gap: 10px;
  margin-top: 4px;
}
.lg-confirm-cancel {
  padding: 8px 20px;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  color: #334155;
  transition: background 0.15s;
}
.lg-confirm-cancel:hover {
  background: #e2e8f0;
}
.lg-confirm-ok {
  padding: 8px 20px;
  background: #ef4444;
  border: none;
  border-radius: 9px;
  font-size: 0.84rem;
  font-weight: 600;
  color: #fff;
  cursor: pointer;
  transition: background 0.15s;
}
.lg-confirm-ok:hover {
  background: #dc2626;
}

/* ── TRANSITIONS ──────────────────────────────────────── */
.lg-alert-fade-enter-active,
.lg-alert-fade-leave-active {
  transition: all 0.3s ease;
}
.lg-alert-fade-enter-from,
.lg-alert-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
.lg-modal-fade-enter-active,
.lg-modal-fade-leave-active {
  transition: opacity 0.2s ease;
}
.lg-modal-fade-enter-from,
.lg-modal-fade-leave-to {
  opacity: 0;
}
@keyframes lg-spin {
  to {
    transform: rotate(360deg);
  }
}
.lg-spin {
  animation: lg-spin 0.8s linear infinite;
}

/* ── JOBS + EMAIL ──────────────────────────────────────── */
.lg-subsection-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
  font-weight: 700;
  color: #334155;
  margin-bottom: 14px;
  flex-wrap: wrap;
}
.lg-jobs-divider {
  border: none;
  border-top: 1px solid #f1f5f9;
  margin: 4px 0;
}
.lg-email-log-list {
  max-height: 360px;
  overflow-y: auto;
}
.lg-email-fail-badge {
  font-size: 0.68rem;
  font-weight: 700;
  padding: 1px 7px;
  border-radius: 99px;
  background: #fee2e2;
  color: #b91c1c;
}
.lg-email-ok-badge {
  font-size: 0.68rem;
  font-weight: 700;
  padding: 1px 7px;
  border-radius: 99px;
  background: #dcfce7;
  color: #15803d;
}
.lg-input-date {
  padding: 6px 10px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.82rem;
  color: #334155;
  background: #f8fafc;
  cursor: pointer;
}
.lg-clear-filter-btn {
  padding: 5px 10px;
  font-size: 0.75rem;
  font-weight: 600;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 7px;
  color: #64748b;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}
.lg-clear-filter-btn:hover {
  background: #e2e8f0;
  color: #334155;
}
</style>
