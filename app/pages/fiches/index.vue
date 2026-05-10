<template>
  <div>
    <!-- ══════════════ EN-TÊTE ══════════════ -->
    <div class="fi-header">
      <div class="fi-header-left">
        <h1>Fiches de notification</h1>
        <p>
          Déclarations d'effets indésirables (EIM) et manifestations
          post-vaccinales (MAPI)
        </p>
      </div>
      <div class="fi-header-actions">
        <button class="fi-export-btn" :disabled="exporting" @click="exportExcel">
          <svg v-if="exporting" class="fi-export-spin" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
            width="15" height="15">
            <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
          </svg>
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round" width="15" height="15">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          {{ exporting ? 'Exportation…' : 'Exporter Excel' }}
        </button>

        <button class="fi-add-btn" @click="navigateTo('/fiches/nouvelle')">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Nouvelle fiche
        </button>
      </div>
    </div>

    <!-- ══════════════ STATS ══════════════ -->
    <div class="fi-stats-strip">
      <div class="fi-stat-card">
        <div class="fi-stat-accent" style="background: #3b82f6" />
        <div class="fi-stat-icon" style="background: #dbeafe">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#3B82F6"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path
              d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
            />
            <polyline points="14 2 14 8 20 8" />
          </svg>
        </div>
        <div class="fi-stat-val">
          <AnimatedNumber :target="stats.total" :duration="900" />
        </div>
        <div class="fi-stat-lbl">Total fiches</div>
      </div>
      <div class="fi-stat-card">
        <div class="fi-stat-accent" style="background: #0d9488" />
        <div class="fi-stat-icon" style="background: #ccfbf1">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0d9488"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path
              d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v11m0 0H5m4 0h10m0-11v11"
            />
            <path d="M3 12v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          </svg>
        </div>
        <div class="fi-stat-val">
          <AnimatedNumber :target="stats.eim" :duration="900" />
        </div>
        <div class="fi-stat-lbl">Fiches EIM</div>
      </div>
      <div class="fi-stat-card">
        <div class="fi-stat-accent" style="background: #7c3aed" />
        <div class="fi-stat-icon" style="background: #ede9fe">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#7c3aed"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path
              d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"
            />
            <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4" />
          </svg>
        </div>
        <div class="fi-stat-val">
          <AnimatedNumber :target="stats.mapi" :duration="900" />
        </div>
        <div class="fi-stat-lbl">Fiches MAPI</div>
      </div>
      <div class="fi-stat-card">
        <div class="fi-stat-accent" style="background: #dc2626" />
        <div class="fi-stat-icon" style="background: #fee2e2">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#dc2626"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </div>
        <div class="fi-stat-val">
          <AnimatedNumber :target="stats.cas_graves" :duration="900" />
        </div>
        <div class="fi-stat-lbl">Cas graves</div>
      </div>
    </div>

    <!-- ══════════════ TOOLBAR ══════════════ -->
    <div class="fi-toolbar">
      <div class="fi-search-wrap">
        <svg
          class="fi-search-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          v-model="filters.recherche"
          class="fi-search-input"
          placeholder="Rechercher par code fiche, libellé…"
          @input="onSearch"
        />
      </div>
      <select
        v-model="filters.type_vigilance"
        class="fi-select"
        @change="applyFilters"
      >
        <option value="">Tous les types</option>
        <option value="EIM">EIM</option>
        <option value="MAPI">MAPI</option>
      </select>
      <select v-model="filters.statut" class="fi-select" @change="applyFilters">
        <option value="">Tous les statuts</option>
        <option value="brouillon">Brouillon</option>
        <option value="soumise">Soumise</option>
        <option value="en_cours">En cours</option>
        <option value="validee">Validée</option>
        <option value="rejetee">Rejetée</option>
        <option value="archivee">Archivée</option>
      </select>
      <label class="fi-check-label">
        <input
          v-model="filters.cas_graves"
          type="checkbox"
          @change="applyFilters"
        />
        Cas graves
      </label>
      <div class="fi-toolbar-sep" />
      <span class="fi-count-badge"
        >{{ meta?.total ?? 0 }} résultat{{
          (meta?.total ?? 0) > 1 ? "s" : ""
        }}</span
      >
      <button v-if="hasFilters" class="fi-reset-btn" @click="resetFilters">
        ✕ Réinitialiser
      </button>
    </div>

    <!-- ══════════════ ERREUR ══════════════ -->
    <div v-if="error" class="fi-error-bar">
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
      {{ error }}
    </div>

    <!-- ══════════════ TABLE ══════════════ -->
    <div class="fi-table-wrap">
      <!-- Skeleton -->
      <div v-if="loading">
        <div v-for="i in 8" :key="i" class="fi-skel-row">
          <div
            class="fi-skel"
            style="width: 110px; height: 13px; border-radius: 6px"
          />
          <div
            class="fi-skel"
            style="
              width: 50px;
              height: 20px;
              border-radius: 99px;
              flex-shrink: 0;
            "
          />
          <div style="flex: 1; display: flex; flex-direction: column; gap: 4px">
            <div class="fi-skel" style="width: 80px; height: 12px" />
            <div class="fi-skel" style="width: 60px; height: 10px" />
          </div>
          <div class="fi-skel" style="width: 140px; height: 11px" />
          <div
            class="fi-skel"
            style="width: 70px; height: 20px; border-radius: 99px"
          />
          <div class="fi-skel" style="width: 110px; height: 11px" />
          <div style="display: flex; gap: 5px">
            <div
              v-for="j in 3"
              :key="j"
              class="fi-skel"
              style="width: 30px; height: 30px; border-radius: 8px"
            />
          </div>
        </div>
      </div>

      <!-- Table -->
      <table v-else-if="fiches.length > 0" class="fi-table">
        <thead>
          <tr>
            <th>Code fiche</th>
            <th>Type</th>
            <th>Patient</th>
            <th>Événement</th>
            <th>Statut</th>
            <th>Notificateur</th>
            <th>Date</th>
            <th style="text-align: right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(f, i) in fiches"
            :key="f.id"
            :style="{ animationDelay: i * 25 + 'ms' }"
          >
            <td>
              <div class="fi-code">{{ f.code_fiche }}</div>
            </td>
            <td>
              <span class="fi-badge" :class="`fi-badge-${f.type_vigilance}`">{{
                f.type_vigilance
              }}</span>
            </td>
            <td>
              <div class="fi-patient-id">{{ f.patient?.identite ?? "—" }}</div>
              <div class="fi-patient-meta">
                {{ f.patient?.sexe_label ?? "—" }}
                <template v-if="f.patient?.age"
                  >· {{ f.patient.age }} {{ f.patient.age_unite }}</template
                >
                <template v-if="f.evaluation?.est_grave">
                  &nbsp;<span
                    class="fi-badge fi-badge-grave"
                    style="padding: 1px 5px; font-size: 0.62rem"
                    >⚠ Grave</span
                  >
                </template>
              </div>
            </td>
            <td style="max-width: 180px">
              <div
                class="fi-event-libelle"
                style="
                  overflow: hidden;
                  text-overflow: ellipsis;
                  white-space: nowrap;
                "
              >
                {{ f.evenement?.libelle || "—" }}
              </div>
              <div v-if="f.evenement?.date_apparition" class="fi-event-date">
                {{ formatDate(f.evenement.date_apparition) }}
              </div>
            </td>
            <td>
              <span class="fi-badge" :class="`fi-badge-${f.statut}`">{{
                f.statut_label
              }}</span>
            </td>
            <td>
              <div v-if="f.notificateur" class="fi-notif-name">
                {{ f.notificateur.nom_complet }}
              </div>
              <div v-if="f.notificateur?.centre_sante" class="fi-notif-centre">
                📍 {{ f.notificateur.centre_sante.nom }}
              </div>
              <span
                v-else-if="!f.notificateur"
                style="color: #cbd5e1; font-size: 0.8rem"
                >—</span
              >
            </td>
            <td>
              <div
                style="font-size: 0.78rem; color: #64748b; white-space: nowrap"
              >
                {{ formatDate(f.created_at) }}
              </div>
            </td>
            <td>
              <div class="fi-actions">
                <button
                  class="fi-action-btn fi-btn-view"
                  title="Voir le détail"
                  @click.stop="openDetail(f)"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
                <button
                  v-if="f.transitions_autorisees?.includes('soumise')"
                  class="fi-action-btn fi-btn-submit"
                  title="Soumettre"
                  :disabled="submittingIds.has(f.id)"
                  @click.stop="soumettre(f)"
                >
                  <svg
                    v-if="submittingIds.has(f.id)"
                    class="fi-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    width="14"
                    height="14"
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
                  >
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </button>
                <button
                  v-if="f.can_edit"
                  class="fi-action-btn fi-btn-edit"
                  title="Modifier / Consulter"
                  @click.stop="navigateTo(`/fiches/${f.id}/modifier`)"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path
                      d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
                    />
                    <path
                      d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
                    />
                  </svg>
                </button>
                <button
                  v-if="f.statut === 'brouillon' && f.can_delete"
                  class="fi-action-btn fi-btn-delete"
                  title="Supprimer"
                  @click.stop="openDelete(f)"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    <path d="M10 11v6" />
                    <path d="M14 11v6" />
                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Vide -->
      <div v-else class="fi-empty">
        <div class="fi-empty-icon">📋</div>
        <div class="fi-empty-title">Aucune fiche trouvée</div>
        <div class="fi-empty-sub">
          {{ hasFilters ? "Modifiez vos filtres ou créez" : "Créez" }} la
          première fiche de notification.
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="meta && meta.last_page > 1" class="fi-pagination">
        <div class="fi-pagination-info">
          {{ meta.from }}–{{ meta.to }} sur {{ meta.total }} fiches
        </div>
        <div class="fi-pagination-btns">
          <button
            class="fi-page-btn"
            :disabled="meta.current_page <= 1"
            @click="goPage(meta.current_page - 1)"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              width="13"
              height="13"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <button
            v-for="p in pageNumbers"
            :key="p"
            class="fi-page-btn"
            :class="{ active: p === meta.current_page }"
            @click="goPage(p)"
          >
            {{ p }}
          </button>
          <button
            class="fi-page-btn"
            :disabled="meta.current_page >= meta.last_page"
            @click="goPage(meta.current_page + 1)"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              width="13"
              height="13"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- ══════════════ MODAL DÉTAIL ══════════════ -->
    <Transition name="fi-drawer-fade">
      <div
        v-if="detailOpen"
        class="fi-drawer-overlay"
        @click.self="detailOpen = false"
      >
        <Transition name="fi-drawer-slide">
          <div v-if="detailOpen" class="fi-drawer">
            <div class="fi-drawer-header">
              <div>
                <div class="fi-drawer-title">Fiche de notification</div>
                <div class="fi-drawer-sub">
                  <span v-if="detailLoading">Chargement…</span>
                  <template v-else-if="detailFiche">
                    <span class="fi-detail-code">{{
                      detailFiche.code_fiche
                    }}</span>
                    &nbsp;
                    <span
                      class="fi-badge"
                      :class="`fi-badge-${detailFiche.type_vigilance}`"
                      >{{ detailFiche.type_vigilance }}</span
                    >
                    &nbsp;
                    <span
                      class="fi-badge"
                      :class="`fi-badge-${detailFiche.statut}`"
                      >{{ detailFiche.statut_label }}</span
                    >
                  </template>
                </div>
              </div>
              <button class="fi-drawer-close" @click="detailOpen = false">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div class="fi-drawer-body">
              <div
                v-if="detailLoading"
                style="text-align: center; padding: 40px; color: #94a3b8"
              >
                Chargement du détail…
              </div>
              <template v-else-if="detailFiche">
                <!-- Notificateur -->
                <div class="fi-drawer-section">
                  <div class="fi-drawer-section-title">Notificateur</div>
                  <div v-if="detailFiche.notificateur" class="fi-notif-card">
                    <div class="fi-notif-avatar-wrap">
                      <img
                        v-if="detailFiche.notificateur.photo_url"
                        :src="detailFiche.notificateur.photo_url"
                        :alt="detailFiche.notificateur.nom_complet"
                        class="fi-notif-photo"
                      />
                      <div v-else class="fi-notif-avatar">
                        {{ detailFiche.notificateur.nom_complet.split(' ').map((w: string) => w[0]).slice(0, 2).join('') }}
                      </div>
                    </div>
                    <div class="fi-notif-info">
                      <div class="fi-notif-name">{{ detailFiche.notificateur.nom_complet }}</div>
                      <div class="fi-notif-profession">{{ detailFiche.notificateur.profession_label_complet || detailFiche.notificateur.profession_label }}</div>
                      <div v-if="detailFiche.notificateur.centre_sante" class="fi-notif-centre">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                          stroke-linecap="round" stroke-linejoin="round" width="11" height="11">
                          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                          <polyline points="9 22 9 12 15 12 15 22"/>
                        </svg>
                        {{ detailFiche.notificateur.centre_sante.nom }}
                      </div>
                    </div>
                  </div>
                  <div v-else style="color:#94a3b8;font-size:0.82rem">—</div>
                </div>
                <!-- GPS -->
                <div v-if="detailFiche.gps" class="fi-drawer-section fi-drawer-gps">
                  <div class="fi-drawer-section-title">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                      stroke-linecap="round" stroke-linejoin="round" width="13" height="13" style="color:#0284c7">
                      <circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>
                      <path d="M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12"/>
                    </svg>
                    Coordonnées GPS
                  </div>
                  <div class="fi-detail-grid">
                    <div class="fi-detail-field">
                      <div class="fi-detail-field-label">Latitude</div>
                      <div class="fi-detail-field-value fi-detail-mono">{{ detailFiche.gps.latitude.toFixed(6) }}°</div>
                    </div>
                    <div class="fi-detail-field">
                      <div class="fi-detail-field-label">Longitude</div>
                      <div class="fi-detail-field-value fi-detail-mono">{{ detailFiche.gps.longitude.toFixed(6) }}°</div>
                    </div>
                  </div>
                  <a
                    :href="detailFiche.gps.google_maps_url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="fi-gps-maps-link"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                      stroke-linecap="round" stroke-linejoin="round" width="13" height="13">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                    </svg>
                    Voir sur Google Maps
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                      stroke-linecap="round" stroke-linejoin="round" width="11" height="11">
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                    </svg>
                  </a>
                </div>
                <!-- Bloc A -->
                <div class="fi-drawer-section">
                  <div class="fi-drawer-section-title">Bloc A — Patient</div>
                  <div class="fi-detail-grid">
                    <div class="fi-detail-field">
                      <div class="fi-detail-field-label">
                        Identité (pseudonymisée)
                      </div>
                      <div class="fi-detail-field-value">
                        {{ detailFiche.patient?.identite || "—" }}
                      </div>
                    </div>
                    <div class="fi-detail-field">
                      <div class="fi-detail-field-label">Sexe</div>
                      <div class="fi-detail-field-value">
                        {{ detailFiche.patient?.sexe_label ?? "—" }}
                      </div>
                    </div>
                    <div class="fi-detail-field">
                      <div class="fi-detail-field-label">Âge</div>
                      <div class="fi-detail-field-value">
                        {{
                          detailFiche.patient?.age
                            ? `${detailFiche.patient.age} ${detailFiche.patient.age_unite_label}`
                            : "—"
                        }}
                      </div>
                    </div>
                    <div class="fi-detail-field">
                      <div class="fi-detail-field-label">Grossesse</div>
                      <span
                        class="fi-detail-bool"
                        :class="detailFiche.patient?.grossesse ? 'oui' : 'non'"
                      >
                        {{
                          detailFiche.patient?.grossesse
                            ? `Oui${detailFiche.patient.age_gestationnel_sa ? " (" + detailFiche.patient.age_gestationnel_sa + " SA)" : ""}`
                            : "Non"
                        }}
                      </span>
                    </div>
                    <div
                      v-if="detailFiche.patient?.localite"
                      class="fi-detail-field"
                    >
                      <div class="fi-detail-field-label">Localité</div>
                      <div class="fi-detail-field-value">
                        {{ detailFiche.patient?.localite }}
                      </div>
                    </div>
                    <div
                      v-if="detailFiche.patient?.antecedents"
                      class="fi-detail-field"
                      style="grid-column: span 2"
                    >
                      <div class="fi-detail-field-label">Antécédents</div>
                      <div
                        class="fi-detail-field-value"
                        style="white-space: pre-wrap; font-size: 0.8rem"
                      >
                        {{ detailFiche.patient?.antecedents }}
                      </div>
                    </div>
                  </div>
                </div>
                <!-- Bloc B -->
                <div class="fi-drawer-section">
                  <div class="fi-drawer-section-title">
                    Bloc B — Événement indésirable
                  </div>
                  <div class="fi-detail-grid">
                    <div class="fi-detail-field" style="grid-column: span 2">
                      <div class="fi-detail-field-label">Libellé</div>
                      <div class="fi-detail-field-value">
                        {{ detailFiche.evenement?.libelle ?? "—" }}
                      </div>
                    </div>
                    <div class="fi-detail-field">
                      <div class="fi-detail-field-label">Date d'apparition</div>
                      <div class="fi-detail-field-value">
                        {{
                          detailFiche.evenement?.date_apparition
                            ? formatDate(detailFiche.evenement.date_apparition)
                            : "—"
                        }}
                      </div>
                    </div>
                    <div class="fi-detail-field">
                      <div class="fi-detail-field-label">
                        Délai d'apparition
                      </div>
                      <div class="fi-detail-field-value">
                        {{ detailFiche.evenement?.delai_formate ?? "—" }}
                      </div>
                    </div>
                    <div
                      v-if="detailFiche.evenement?.description"
                      class="fi-detail-field"
                      style="grid-column: span 2"
                    >
                      <div class="fi-detail-field-label">Description</div>
                      <div
                        class="fi-detail-field-value"
                        style="white-space: pre-wrap; font-size: 0.8rem"
                      >
                        {{ detailFiche.evenement?.description }}
                      </div>
                    </div>
                    <div
                      v-if="detailFiche.evenement?.diagnostics_differentiels"
                      class="fi-detail-field"
                      style="grid-column: span 2"
                    >
                      <div class="fi-detail-field-label">
                        Diagnostics différentiels
                      </div>
                      <div
                        class="fi-detail-field-value"
                        style="white-space: pre-wrap; font-size: 0.8rem"
                      >
                        {{ detailFiche.evenement?.diagnostics_differentiels }}
                      </div>
                    </div>
                  </div>
                </div>
                <!-- Bloc C -->
                <div class="fi-drawer-section">
                  <div class="fi-drawer-section-title">
                    Bloc C — Conduite adoptée
                  </div>
                  <div style="display: flex; flex-wrap: wrap; gap: 8px">
                    <span
                      class="fi-detail-bool"
                      :class="
                        detailFiche.conduite?.arret_produit ? 'oui' : 'non'
                      "
                      >Arrêt produit :
                      {{
                        detailFiche.conduite?.arret_produit ? "Oui" : "Non"
                      }}</span
                    >
                    <span
                      class="fi-detail-bool"
                      :class="
                        detailFiche.conduite?.reduction_dose ? 'oui' : 'non'
                      "
                      >Réduction dose :
                      {{
                        detailFiche.conduite?.reduction_dose ? "Oui" : "Non"
                      }}</span
                    >
                    <span
                      class="fi-detail-bool"
                      :class="
                        detailFiche.conduite?.traitement_correcteur
                          ? 'oui'
                          : 'non'
                      "
                      >Traitement correcteur :
                      {{
                        detailFiche.conduite?.traitement_correcteur
                          ? "Oui"
                          : "Non"
                      }}</span
                    >
                    <span
                      class="fi-detail-bool"
                      :class="
                        detailFiche.conduite?.hospitalisation ? 'oui' : 'non'
                      "
                      >Hospitalisation :
                      {{
                        detailFiche.conduite?.hospitalisation ? "Oui" : "Non"
                      }}</span
                    >
                    <span
                      v-if="detailFiche.conduite?.hospitalisation"
                      class="fi-detail-bool"
                      :class="
                        detailFiche.conduite?.prolongation_hospit
                          ? 'oui'
                          : 'non'
                      "
                      >Prolongation :
                      {{
                        detailFiche.conduite?.prolongation_hospit
                          ? "Oui"
                          : "Non"
                      }}</span
                    >
                  </div>
                  <div
                    v-if="detailFiche.conduite?.traitement_detail"
                    style="margin-top: 8px; font-size: 0.8rem; color: #475569"
                  >
                    <strong>Détail traitement :</strong>
                    {{ detailFiche.conduite?.traitement_detail }}
                  </div>
                </div>
                <!-- Bloc D -->
                <div class="fi-drawer-section">
                  <div class="fi-drawer-section-title">Bloc D — Évaluation</div>
                  <div class="fi-detail-grid">
                    <div class="fi-detail-field">
                      <div class="fi-detail-field-label">Outcome</div>
                      <div class="fi-detail-field-value">
                        {{ detailFiche.evaluation?.outcome_label ?? "—" }}
                        <span
                          v-if="detailFiche.evaluation?.est_grave"
                          class="fi-badge fi-badge-grave"
                          style="margin-left: 6px"
                          >⚠ Grave</span
                        >
                      </div>
                    </div>
                    <div
                      v-if="detailFiche.evaluation?.date"
                      class="fi-detail-field"
                    >
                      <div class="fi-detail-field-label">Date d'évaluation</div>
                      <div class="fi-detail-field-value">
                        {{ formatDate(detailFiche.evaluation.date!) }}
                      </div>
                    </div>
                  </div>
                </div>
                <!-- Bloc E -->
                <div class="fi-drawer-section">
                  <div class="fi-drawer-section-title">Bloc E — Contexte</div>
                  <div class="fi-detail-grid">
                    <div class="fi-detail-field">
                      <div class="fi-detail-field-label">
                        Type de prescription
                      </div>
                      <div class="fi-detail-field-value">
                        {{
                          detailFiche.contexte?.type_prescription_label ?? "—"
                        }}
                      </div>
                    </div>
                    <div class="fi-detail-field">
                      <div class="fi-detail-field-label">Type de centre</div>
                      <div class="fi-detail-field-value">
                        {{ detailFiche.contexte?.type_centre_label ?? "—" }}
                      </div>
                    </div>
                    <div
                      v-if="detailFiche.contexte?.strategie_vaccinale"
                      class="fi-detail-field"
                    >
                      <div class="fi-detail-field-label">
                        Stratégie vaccinale
                      </div>
                      <div class="fi-detail-field-value">
                        {{ detailFiche.contexte?.strategie_vaccinale_label }}
                      </div>
                    </div>
                  </div>
                </div>
                <!-- Bloc F -->
                <div
                  v-if="detailFiche.plante?.impliquee"
                  class="fi-drawer-section"
                >
                  <div class="fi-drawer-section-title">
                    Bloc F — Plante médicinale
                  </div>
                  <div class="fi-detail-grid">
                    <div class="fi-detail-field">
                      <div class="fi-detail-field-label">Nom</div>
                      <div class="fi-detail-field-value">
                        {{ detailFiche.plante?.nom ?? "—" }}
                      </div>
                    </div>
                    <div class="fi-detail-field">
                      <div class="fi-detail-field-label">
                        Mode de préparation
                      </div>
                      <div class="fi-detail-field-value">
                        {{ detailFiche.plante?.mode_label ?? "—" }}
                      </div>
                    </div>
                  </div>
                </div>
                <!-- Bloc G -->
                <div class="fi-drawer-section">
                  <div class="fi-drawer-section-title">
                    Bloc G — Imputabilité (OMS)
                  </div>
                  <div class="fi-detail-grid">
                    <div class="fi-detail-field">
                      <div class="fi-detail-field-label">Rechallenge</div>
                      <div class="fi-detail-field-value">
                        <template
                          v-if="
                            detailFiche.imputabilite != null &&
                            detailFiche.imputabilite.rechallenge_positif != null
                          "
                        >
                          <span
                            class="fi-detail-bool"
                            :class="
                              detailFiche.imputabilite.rechallenge_positif
                                ? 'oui'
                                : 'non'
                            "
                          >
                            {{
                              detailFiche.imputabilite.rechallenge_positif
                                ? "POSITIF"
                                : "NÉGATIF"
                            }}
                          </span>
                        </template>
                        <span v-else style="color: #94a3b8">Non évalué</span>
                      </div>
                    </div>
                    <div class="fi-detail-field">
                      <div class="fi-detail-field-label">Dechallenge</div>
                      <div class="fi-detail-field-value">
                        <template
                          v-if="
                            detailFiche.imputabilite != null &&
                            detailFiche.imputabilite.dechallenge_positif != null
                          "
                        >
                          <span
                            class="fi-detail-bool"
                            :class="
                              detailFiche.imputabilite.dechallenge_positif
                                ? 'oui'
                                : 'non'
                            "
                          >
                            {{
                              detailFiche.imputabilite.dechallenge_positif
                                ? "POSITIF"
                                : "NÉGATIF"
                            }}
                          </span>
                        </template>
                        <span v-else style="color: #94a3b8">Non évalué</span>
                      </div>
                    </div>
                    <div
                      v-if="detailFiche.imputabilite?.description_imputabilite"
                      class="fi-detail-field"
                      style="grid-column: span 2"
                    >
                      <div class="fi-detail-field-label">
                        Description de l'imputabilité
                      </div>
                      <div
                        class="fi-detail-field-value"
                        style="white-space: pre-wrap; font-size: 0.8rem"
                      >
                        {{ detailFiche.imputabilite?.description_imputabilite }}
                      </div>
                    </div>
                  </div>
                </div>
                <!-- Produits -->
                <div
                  v-if="detailFiche.produits_administres?.length"
                  class="fi-drawer-section"
                >
                  <div class="fi-drawer-section-title">
                    Produits administrés ({{
                      detailFiche.produits_administres.length
                    }})
                  </div>
                  <div
                    v-for="p in detailFiche.produits_administres"
                    :key="p.id"
                    class="fi-produit-card"
                  >
                    <div class="fi-produit-name">
                      {{ p.nom_produit }}
                      <span class="fi-produit-suspect" v-if="!p.est_diluant"
                        >Suspect #{{ p.ordre_suspicion }}</span
                      >
                      <span
                        class="fi-produit-suspect"
                        v-else
                        style="background: #e0f2fe; color: #0369a1"
                        >Diluant</span
                      >
                    </div>
                    <div class="fi-produit-meta">
                      <template v-if="p.presentation"
                        >{{ p.presentation }} ·
                      </template>
                      <template v-if="p.voie_label"
                        >{{ p.voie_label }} ·
                      </template>
                      <template v-if="p.numero_lot"
                        >Lot : {{ p.numero_lot }}</template
                      >
                    </div>
                  </div>
                </div>
              </template>
            </div>

            <div class="fi-drawer-footer">
              <!-- Soumettre : brouillon → soumise -->
              <button
                v-if="detailFiche?.transitions_autorisees?.includes('soumise')"
                class="fi-btn-transition fi-btn-transition--soumettre"
                :disabled="submittingIds.has(detailFiche!.id)"
                @click="soumettre(detailFiche!)"
              >
                <svg v-if="submittingIds.has(detailFiche!.id)" class="fi-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                Soumettre
              </button>

              <!-- Prendre en charge : soumise → en_cours -->
              <button
                v-if="detailFiche?.transitions_autorisees?.includes('en_cours')"
                class="fi-btn-transition fi-btn-transition--en-cours"
                :disabled="transitioningAction !== null"
                @click="prendreEnCharge(detailFiche!)"
              >
                <svg v-if="transitioningAction === 'en_cours'" class="fi-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                Prendre en charge
              </button>

              <!-- Valider : en_cours → validee -->
              <button
                v-if="detailFiche?.transitions_autorisees?.includes('validee')"
                class="fi-btn-transition fi-btn-transition--valider"
                :disabled="transitioningAction !== null"
                @click="valider(detailFiche!)"
              >
                <svg v-if="transitioningAction === 'validee'" class="fi-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                Valider
              </button>

              <!-- Rejeter : soumise|en_cours → rejetee -->
              <button
                v-if="detailFiche?.transitions_autorisees?.includes('rejetee')"
                class="fi-btn-transition fi-btn-transition--rejeter"
                :disabled="transitioningAction !== null"
                @click="rejeter(detailFiche!)"
              >
                <svg v-if="transitioningAction === 'rejetee'" class="fi-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                Rejeter
              </button>

              <!-- Renvoyer en brouillon : rejetee → brouillon -->
              <button
                v-if="detailFiche?.transitions_autorisees?.includes('brouillon')"
                class="fi-btn-transition fi-btn-transition--brouillon"
                :disabled="transitioningAction !== null"
                @click="renvoyerBrouillon(detailFiche!)"
              >
                <svg v-if="transitioningAction === 'brouillon'" class="fi-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                Renvoyer en brouillon
              </button>

              <!-- Archiver : validee → archivee -->
              <button
                v-if="detailFiche?.transitions_autorisees?.includes('archivee')"
                class="fi-btn-transition fi-btn-transition--archiver"
                :disabled="transitioningAction !== null"
                @click="archiver(detailFiche!)"
              >
                <svg v-if="transitioningAction === 'archivee'" class="fi-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                Archiver
              </button>

              <button class="fi-btn-cancel-modal" @click="detailOpen = false">
                Fermer
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>

    <!-- ══════════════ MODAL SUPPRESSION ══════════════ -->
    <Transition name="fi-delete-fade">
      <div
        v-if="deleteTarget"
        class="fi-delete-overlay"
        @click.self="deleteTarget = null"
      >
        <div class="fi-delete-modal">
          <div class="fi-delete-icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6" />
              <path d="M14 11v6" />
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
          </div>
          <div class="fi-delete-title">Confirmer la suppression</div>
          <p class="fi-delete-desc">
            Vous êtes sur le point de supprimer la fiche
            <span class="fi-delete-name">{{ deleteTarget.code_fiche }}</span
            >. Cette action est irréversible.
          </p>
          <div class="fi-delete-actions">
            <button class="fi-delete-cancel" @click="deleteTarget = null">
              Annuler
            </button>
            <button
              class="fi-delete-confirm"
              :disabled="deleting"
              @click="confirmDelete"
            >
              <svg
                v-if="deleting"
                class="fi-spin"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                width="14"
                height="14"
              >
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
              {{ deleting ? "Suppression…" : "Supprimer" }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import type { Fiche, FicheDetail } from "~/composables/useFiches";

definePageMeta({});

const config = useRuntimeConfig();
const auth   = useAuthStore();
const toast  = useToastStore();
const {
  fiches,
  meta,
  loading,
  error,
  fetchFiches,
  fetchOneFiche,
  deleteFiche,
  soumettreF,
  prendreEnChargeF,
  validerFiche,
  rejeterFiche,
  archiverFiche,
  renvoyerBrouillonF,
} = useFiches();
const { stats, fetchStats } = useFichesStats();

// ── Filtres ────────────────────────────────────────────
const filters = reactive({
  recherche: "",
  type_vigilance: "",
  statut: "",
  cas_graves: false,
  page: 1,
  par_page: 20,
});

const hasFilters = computed(
  () =>
    !!filters.recherche ||
    !!filters.type_vigilance ||
    !!filters.statut ||
    filters.cas_graves,
);

function buildParams() {
  return {
    recherche: filters.recherche || undefined,
    type_vigilance: filters.type_vigilance || undefined,
    statut: filters.statut || undefined,
    cas_graves: filters.cas_graves || undefined,
    page: filters.page,
    par_page: filters.par_page,
  };
}

let searchDebounce: ReturnType<typeof setTimeout>;
function onSearch() {
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(applyFilters, 380);
}

function applyFilters() {
  filters.page = 1;
  fetchFiches(buildParams());
}

function resetFilters() {
  filters.recherche = "";
  filters.type_vigilance = "";
  filters.statut = "";
  filters.cas_graves = false;
  filters.page = 1;
  fetchFiches(buildParams());
}

// ── Pagination ─────────────────────────────────────────
const pageNumbers = computed(() => {
  if (!meta.value) return [];
  const total = meta.value.last_page,
    curr = meta.value.current_page;
  const pages: number[] = [];
  for (let i = Math.max(1, curr - 2); i <= Math.min(total, curr + 2); i++)
    pages.push(i);
  return pages;
});

function goPage(p: number) {
  filters.page = p;
  fetchFiches(buildParams());
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ── Transitions de statut ──────────────────────────────
const transitioningAction = ref<string | null>(null);
const submittingIds = reactive(new Set<number>());

async function soumettre(f: Fiche | FicheDetail) {
  if (submittingIds.has(f.id)) return;
  submittingIds.add(f.id);
  const result = await soumettreF(f.id);
  submittingIds.delete(f.id);
  if (result.ok) {
    toast.success(`Fiche ${f.code_fiche} soumise avec succès.`, "Soumission réussie ✓");
    detailOpen.value = false;
    await Promise.all([fetchFiches(buildParams()), fetchStats()]);
  } else {
    toast.error((result as any).message ?? "Impossible de soumettre.", "Erreur");
  }
}

async function prendreEnCharge(f: Fiche | FicheDetail) {
  transitioningAction.value = 'en_cours';
  const result = await prendreEnChargeF(f.id);
  transitioningAction.value = null;
  if (result.ok) {
    toast.success(`Fiche ${f.code_fiche} prise en charge.`, "En cours ✓");
    detailOpen.value = false;
    await Promise.all([fetchFiches(buildParams()), fetchStats()]);
  } else {
    toast.error((result as any).message ?? "Impossible de prendre en charge.", "Erreur");
  }
}

async function valider(f: Fiche | FicheDetail) {
  transitioningAction.value = 'validee';
  const result = await validerFiche(f.id);
  transitioningAction.value = null;
  if (result.ok) {
    toast.success(`Fiche ${f.code_fiche} validée.`, "Validée ✓");
    detailOpen.value = false;
    await Promise.all([fetchFiches(buildParams()), fetchStats()]);
  } else {
    toast.error((result as any).message ?? "Impossible de valider.", "Erreur");
  }
}

async function rejeter(f: Fiche | FicheDetail) {
  transitioningAction.value = 'rejetee';
  const result = await rejeterFiche(f.id);
  transitioningAction.value = null;
  if (result.ok) {
    toast.success(`Fiche ${f.code_fiche} rejetée.`, "Rejetée");
    detailOpen.value = false;
    await Promise.all([fetchFiches(buildParams()), fetchStats()]);
  } else {
    toast.error((result as any).message ?? "Impossible de rejeter.", "Erreur");
  }
}

async function archiver(f: Fiche | FicheDetail) {
  transitioningAction.value = 'archivee';
  const result = await archiverFiche(f.id);
  transitioningAction.value = null;
  if (result.ok) {
    toast.success(`Fiche ${f.code_fiche} archivée.`, "Archivée ✓");
    detailOpen.value = false;
    await Promise.all([fetchFiches(buildParams()), fetchStats()]);
  } else {
    toast.error((result as any).message ?? "Impossible d'archiver.", "Erreur");
  }
}

async function renvoyerBrouillon(f: Fiche | FicheDetail) {
  transitioningAction.value = 'brouillon';
  const result = await renvoyerBrouillonF(f.id);
  transitioningAction.value = null;
  if (result.ok) {
    toast.success(`Fiche ${f.code_fiche} renvoyée en brouillon.`, "Brouillon ✓");
    detailOpen.value = false;
    await Promise.all([fetchFiches(buildParams()), fetchStats()]);
  } else {
    toast.error((result as any).message ?? "Impossible de renvoyer en brouillon.", "Erreur");
  }
}

// ── Détail ─────────────────────────────────────────────
const detailOpen = ref(false);
const detailLoading = ref(false);
const detailFiche = ref<FicheDetail | null>(null);

async function openDetail(f: Fiche) {
  console.log("[openDetail] fiche:", f.id, f.code_fiche);
  detailFiche.value = null;
  detailLoading.value = true;
  detailOpen.value = true;
  const result = await fetchOneFiche(f.id);
  detailLoading.value = false;
  if (!result) {
    detailOpen.value = false;
    toast.error("Impossible de charger les détails de cette fiche.", "Erreur");
    return;
  }
  console.log("[openDetail] résultat:", result);
  detailFiche.value = result;
}

// ── Suppression ────────────────────────────────────────
const deleteTarget = ref<Fiche | null>(null);
const deleting = ref(false);

function openDelete(f: Fiche) {
  deleteTarget.value = f;
}

async function confirmDelete() {
  if (!deleteTarget.value) return;
  const code = deleteTarget.value.code_fiche;
  deleting.value = true;
  const result = await deleteFiche(deleteTarget.value.id);
  deleting.value = false;
  deleteTarget.value = null;
  if (result.ok) {
    toast.success(`Fiche ${code} supprimée.`, "Suppression réussie");
    await Promise.all([fetchFiches(buildParams()), fetchStats()]);
  } else {
    toast.error((result as any).message ?? "Suppression impossible.", "Erreur");
  }
}

// ── Helpers ────────────────────────────────────────────
function formatDate(d: string | null): string {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ── Init ───────────────────────────────────────────────
onMounted(async () => {
  await Promise.all([fetchFiches(buildParams()), fetchStats()]);
});

// ── Export Excel ───────────────────────────────────────
const exporting = ref(false);

async function exportExcel() {
  exporting.value = true;
  try {
    const ExcelJS = (await import('exceljs')).default;

    const now      = new Date();
    const dd       = String(now.getDate()).padStart(2, '0');
    const mm       = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy     = now.getFullYear();
    const dateStr  = `${dd}/${mm}/${yyyy}`;
    const filename = `fiches_${dd}-${mm}-${yyyy}.xlsx`;

    // Fetch all fiches with current filters
    const exportParams = {
      recherche:      filters.recherche      || undefined,
      type_vigilance: filters.type_vigilance || undefined,
      statut:         filters.statut         || undefined,
      cas_graves:     filters.cas_graves     || undefined,
      par_page:       1000,
      page:           1,
    };
    const data = await $fetch<any>(`${config.public.apiBase}/fiches`, {
      headers: { Authorization: `Bearer ${auth.token}`, Accept: 'application/json' },
      params: exportParams,
    });
    const fichesList: any[] = data.data ?? [];

    // ── Workbook ──────────────────────────────────────
    const wb = new ExcelJS.Workbook();
    wb.creator  = 'MSP Congo — Les Vigilances';
    wb.created  = now;
    wb.modified = now;

    // ════════════════════════════════════════════════
    //  FEUILLE 1 — Fiches
    // ════════════════════════════════════════════════
    const ws1 = wb.addWorksheet('Fiches', {
      views: [{ state: 'frozen', ySplit: 2 }],
      pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1 },
    });

    ws1.columns = [
      { key: 'code_fiche',       width: 18 },
      { key: 'type',             width: 10 },
      { key: 'patient',          width: 26 },
      { key: 'sexe',             width: 10 },
      { key: 'age',              width: 12 },
      { key: 'evenement',        width: 36 },
      { key: 'date_apparition',  width: 18 },
      { key: 'statut',           width: 14 },
      { key: 'cas_grave',        width: 12 },
      { key: 'outcome',          width: 18 },
      { key: 'notificateur',     width: 28 },
      { key: 'centre_sante',     width: 30 },
      { key: 'created_at',       width: 18 },
    ];

    // Titre
    const t1 = ws1.addRow([
      'ÉTAT DES FICHES DE NOTIFICATION — MSP Congo',
      '', '', '', '', '', '', '', '', '', '', '',
      `Généré le ${dateStr}`,
    ]);
    ws1.mergeCells('A1:L1');
    t1.height = 34;
    t1.getCell(1).fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
    t1.getCell(1).font      = { bold: true, color: { argb: 'FFFFFFFF' }, size: 13, name: 'Calibri' };
    t1.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' };
    const t1date = t1.getCell(13);
    t1date.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
    t1date.font      = { italic: true, color: { argb: 'FF94A3B8' }, size: 9, name: 'Calibri' };
    t1date.alignment = { vertical: 'middle', horizontal: 'right' };

    // En-têtes
    const H1 = ['Code fiche', 'Type', 'Patient', 'Sexe', 'Âge',
                 'Événement', 'Date apparition', 'Statut', 'Cas grave',
                 'Outcome', 'Notificateur', 'Centre de santé', 'Date création'];
    const h1Row = ws1.addRow(H1);
    h1Row.height = 28;
    h1Row.eachCell((cell) => {
      cell.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF009A44' } };
      cell.font      = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10, name: 'Calibri' };
      cell.alignment = { vertical: 'middle', horizontal: 'left' };
      cell.border    = { bottom: { style: 'medium', color: { argb: 'FF007A35' } } };
    });

    // Données
    fichesList.forEach((f: any, i: number) => {
      const even   = i % 2 === 0;
      const bgArgb = even ? 'FFFFFFFF' : 'FFF0FDF4';
      const age    = f.patient?.age
        ? `${f.patient.age} ${f.patient.age_unite ?? ''}`
        : '—';

      const row = ws1.addRow([
        f.code_fiche                        ?? '—',
        f.type_vigilance                    ?? '—',
        f.patient?.identite                 ?? '—',
        f.patient?.sexe_label               ?? '—',
        age,
        f.evenement?.libelle                ?? '—',
        f.evenement?.date_apparition        ? new Date(f.evenement.date_apparition).toLocaleDateString('fr-FR') : '—',
        f.statut_label                      ?? '—',
        f.evaluation?.est_grave ? 'Oui' : 'Non',
        f.evaluation?.outcome_label         ?? '—',
        f.notificateur?.nom_complet         ?? '—',
        f.notificateur?.centre_sante?.nom   ?? '—',
        f.created_at ? new Date(f.created_at).toLocaleDateString('fr-FR') : '—',
      ]);
      row.height = 20;

      row.eachCell((cell) => {
        cell.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } };
        cell.font      = { size: 10, name: 'Calibri', color: { argb: 'FF334155' } };
        cell.alignment = { vertical: 'middle', horizontal: 'left' };
        cell.border    = {
          bottom: { style: 'hair', color: { argb: 'FFE2E8F0' } },
          right:  { style: 'hair', color: { argb: 'FFE2E8F0' } },
        };
      });

      // Type : vert EIM, violet MAPI
      const typeCell = row.getCell(2);
      typeCell.font = {
        bold: true, size: 10, name: 'Calibri',
        color: { argb: f.type_vigilance === 'EIM' ? 'FF009A44' : 'FF7C3AED' },
      };

      // Cas grave : rouge Oui, gris Non
      const graveCell = row.getCell(9);
      graveCell.font = {
        bold: f.evaluation?.est_grave, size: 10, name: 'Calibri',
        color: { argb: f.evaluation?.est_grave ? 'FFDC2626' : 'FF94A3B8' },
      };
    });

    // Total
    const tot1 = ws1.addRow([`Total : ${fichesList.length} fiche(s)`, ...Array(12).fill('')]);
    ws1.mergeCells(`A${tot1.number}:M${tot1.number}`);
    tot1.height = 22;
    const tc1 = tot1.getCell(1);
    tc1.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
    tc1.font      = { bold: true, italic: true, size: 9, name: 'Calibri', color: { argb: 'FF64748B' } };
    tc1.alignment = { vertical: 'middle', horizontal: 'right' };
    tc1.border    = { top: { style: 'thin', color: { argb: 'FFE2E8F0' } } };

    // ════════════════════════════════════════════════
    //  FEUILLE 2 — Produits administrés
    // ════════════════════════════════════════════════
    const ws2 = wb.addWorksheet('Produits administrés', {
      views: [{ state: 'frozen', ySplit: 2 }],
      pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1 },
    });

    ws2.columns = [
      { key: 'code_fiche',    width: 18 },
      { key: 'nom_produit',   width: 32 },
      { key: 'presentation',  width: 20 },
      { key: 'voie',          width: 18 },
      { key: 'numero_lot',    width: 16 },
      { key: 'role',          width: 18 },
      { key: 'date_debut',    width: 16 },
      { key: 'date_arret',    width: 16 },
      { key: 'motif',         width: 34 },
    ];

    // Titre
    const t2 = ws2.addRow([
      'PRODUITS ADMINISTRÉS — MSP Congo',
      '', '', '', '', '', '', '',
      `Généré le ${dateStr}`,
    ]);
    ws2.mergeCells('A1:H1');
    t2.height = 34;
    t2.getCell(1).fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
    t2.getCell(1).font      = { bold: true, color: { argb: 'FFFFFFFF' }, size: 13, name: 'Calibri' };
    t2.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' };
    const t2date = t2.getCell(9);
    t2date.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
    t2date.font      = { italic: true, color: { argb: 'FF94A3B8' }, size: 9, name: 'Calibri' };
    t2date.alignment = { vertical: 'middle', horizontal: 'right' };

    // En-têtes
    const H2 = ['Code fiche', 'Nom produit', 'Présentation', 'Voie', 'N° de lot',
                 'Rôle', 'Date début', 'Date arrêt', 'Motif d\'administration'];
    const h2Row = ws2.addRow(H2);
    h2Row.height = 28;
    h2Row.eachCell((cell) => {
      cell.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E40AF' } };
      cell.font      = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10, name: 'Calibri' };
      cell.alignment = { vertical: 'middle', horizontal: 'left' };
      cell.border    = { bottom: { style: 'medium', color: { argb: 'FF1E3A8A' } } };
    });

    // Données produits
    let prodRowIndex = 0;
    fichesList.forEach((f: any) => {
      const produits: any[] = f.produits_administres ?? [];
      if (produits.length === 0) return;
      produits.forEach((p: any) => {
        const even   = prodRowIndex % 2 === 0;
        const bgArgb = even ? 'FFFFFFFF' : 'FFEFF6FF';
        const role   = p.est_diluant ? 'Diluant' : `Suspect #${p.ordre_suspicion}`;

        const row = ws2.addRow([
          f.code_fiche              ?? '—',
          p.nom_produit             ?? '—',
          p.presentation            ?? '—',
          p.voie_label              ?? '—',
          p.numero_lot              ?? '—',
          role,
          p.date_debut              ? new Date(p.date_debut).toLocaleDateString('fr-FR') : '—',
          p.date_arret              ? new Date(p.date_arret).toLocaleDateString('fr-FR') : '—',
          p.motif_administration    ?? '—',
        ]);
        row.height = 20;

        row.eachCell((cell) => {
          cell.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } };
          cell.font      = { size: 10, name: 'Calibri', color: { argb: 'FF334155' } };
          cell.alignment = { vertical: 'middle', horizontal: 'left' };
          cell.border    = {
            bottom: { style: 'hair', color: { argb: 'FFE2E8F0' } },
            right:  { style: 'hair', color: { argb: 'FFE2E8F0' } },
          };
        });

        // Rôle : rouge suspect principal, bleu diluant, gris autre suspect
        const roleCell = row.getCell(6);
        roleCell.font = {
          bold: p.est_suspect_principal, size: 10, name: 'Calibri',
          color: { argb: p.est_diluant ? 'FF0369A1' : p.est_suspect_principal ? 'FFDC2626' : 'FF64748B' },
        };

        prodRowIndex++;
      });
    });

    // Total produits
    const tot2 = ws2.addRow([`Total : ${prodRowIndex} produit(s)`, ...Array(8).fill('')]);
    ws2.mergeCells(`A${tot2.number}:I${tot2.number}`);
    tot2.height = 22;
    const tc2 = tot2.getCell(1);
    tc2.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
    tc2.font      = { bold: true, italic: true, size: 9, name: 'Calibri', color: { argb: 'FF64748B' } };
    tc2.alignment = { vertical: 'middle', horizontal: 'right' };
    tc2.border    = { top: { style: 'thin', color: { argb: 'FFE2E8F0' } } };

    // ── Téléchargement ────────────────────────────────
    const buffer = await wb.xlsx.writeBuffer();
    const blob   = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = URL.createObjectURL(blob);
    const a   = document.createElement('a');
    a.href     = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);

    toast.success(`${fichesList.length} fiche(s) exportée(s).`, 'Export réussi ✓');
  } catch (e) {
    console.error(e);
    toast.error('Impossible de générer le fichier Excel.', 'Erreur export');
  } finally {
    exporting.value = false;
  }
}
</script>

<style>
@import "../../assets/css/fiches.css";
</style>

<style scoped>
.fi-export-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 18px;
  background: #fff;
  border: 1.5px solid var(--congo-vert, #009a44);
  border-radius: 10px;
  color: var(--congo-vert, #009a44);
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s, border-color 0.15s, transform 0.15s, box-shadow 0.15s;
}
.fi-export-btn:hover:not(:disabled) {
  background: #f0fdf4;
  border-color: var(--congo-vert-sombre, #007a35);
  transform: translateY(-1px);
  box-shadow: 0 4px 14px rgba(0, 154, 68, 0.18);
}
.fi-export-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.fi-export-btn svg { width: 15px; height: 15px; }
@keyframes fi-spin { to { transform: rotate(360deg); } }
.fi-export-spin { animation: fi-spin 0.8s linear infinite; }

.fi-notif-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 12px 14px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
}
.fi-notif-avatar-wrap { flex-shrink: 0; }
.fi-notif-photo {
  width: 58px;
  height: 58px;
  object-fit: cover;
  border-radius: 10px;
  border: 1.5px solid #e2e8f0;
  display: block;
}
.fi-notif-avatar {
  width: 58px;
  height: 58px;
  border-radius: 10px;
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: #fff;
  font-size: 1.2rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  letter-spacing: 1px;
}
.fi-notif-info { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.fi-notif-name { font-size: 0.95rem; font-weight: 700; color: #0f172a; }
.fi-notif-profession { font-size: 0.8rem; color: #3b82f6; font-weight: 500; }
.fi-notif-centre {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 0.75rem;
  color: #475569;
  margin-top: 2px;
}
</style>
