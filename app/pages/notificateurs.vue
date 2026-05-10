<template>
  <div>
    <!-- ══════════════ EN-TÊTE ══════════════ -->
    <div class="nf-header">
      <div class="nf-header-left">
        <h1>Notificateurs</h1>
        <p>Gestion des professionnels de santé déclarants</p>
      </div>
      <div class="nf-header-actions">
        <button class="nf-export-btn" :disabled="exporting" @click="exportExcel">
          <svg v-if="exporting" class="nf-export-spin" viewBox="0 0 24 24" fill="none"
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

        <button class="nf-add-btn" @click="openCreate">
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
          Nouveau notificateur
        </button>
      </div>
    </div>

    <!-- ══════════════ STATS + DONUT ══════════════ -->
    <div class="nf-top-row">
      <!-- Carte total -->
      <div class="nf-stat-card nf-stat-main">
        <div class="nf-stat-card-accent" style="background: #3b82f6" />
        <div class="nf-stat-icon" style="background: #dbeafe">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#3B82F6"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </div>
        <div class="nf-stat-val">
          <AnimatedNumber :target="meta?.total ?? 0" :duration="900" />
        </div>
        <div class="nf-stat-lbl">Total notificateurs</div>
      </div>

      <!-- Donut chart professions -->
      <div class="nf-donut-card">
        <div class="nf-donut-title">Répartition par profession</div>
        <div class="nf-donut-wrap">
          <div class="nf-donut-chart-area">
            <canvas
              id="nf-donut-prof"
              width="160"
              height="160"
              role="img"
              aria-label="Répartition des notificateurs par profession"
            />
            <div class="nf-donut-center">
              <span class="nf-donut-center-val">{{ meta?.total ?? 0 }}</span>
              <span class="nf-donut-center-lbl">total</span>
            </div>
          </div>
          <div class="nf-donut-legend">
            <div
              v-for="p in donutProfData"
              :key="p.value"
              class="nf-donut-leg-item"
            >
              <span class="nf-donut-leg-dot" :style="{ background: p.color }" />
              <span class="nf-donut-leg-name">{{ p.label }}</span>
              <span class="nf-donut-leg-count">{{ p.count }}</span>
              <span class="nf-donut-leg-pct"
                >{{
                  totalProf > 0 ? Math.round((p.count / totalProf) * 100) : 0
                }}%</span
              >
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ══════════════ TOOLBAR ══════════════ -->
    <div class="nf-toolbar">
      <div class="nf-search-wrap">
        <svg
          class="nf-search-icon"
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
          class="nf-search-input"
          placeholder="Rechercher par nom, prénom, email…"
          @input="onSearch"
        />
      </div>

      <select
        v-model="filters.profession"
        class="nf-select"
        @change="applyFilters"
      >
        <option value="">Toutes les professions</option>
        <option v-for="p in professions" :key="p.value" :value="p.value">
          {{ p.label }}
        </option>
      </select>

      <div class="nf-toolbar-sep" />
      <span class="nf-count-badge">
        {{ meta?.total ?? 0 }} résultat{{ (meta?.total ?? 0) > 1 ? "s" : "" }}
      </span>
      <button v-if="hasFilters" class="nf-reset-btn" @click="resetFilters">
        ✕ Réinitialiser
      </button>
    </div>

    <!-- ══════════════ ERREUR ══════════════ -->
    <div v-if="error" class="nf-error-bar">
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
    <div class="nf-table-wrap">
      <!-- Skeleton -->
      <div v-if="loading">
        <div v-for="i in 8" :key="i" class="nf-skel-row">
          <div
            class="nf-skel"
            style="
              width: 36px;
              height: 36px;
              border-radius: 10px;
              flex-shrink: 0;
            "
          />
          <div style="flex: 1; display: flex; flex-direction: column; gap: 5px">
            <div class="nf-skel" style="width: 140px; height: 13px" />
            <div class="nf-skel" style="width: 100px; height: 11px" />
          </div>
          <div
            class="nf-skel"
            style="width: 90px; height: 22px; border-radius: 99px"
          />
          <div class="nf-skel" style="width: 130px; height: 12px" />
          <div class="nf-skel" style="width: 70px; height: 12px" />
          <div
            class="nf-skel"
            style="width: 32px; height: 32px; border-radius: 9px"
          />
          <div style="display: flex; gap: 5px">
            <div
              class="nf-skel"
              style="width: 30px; height: 30px; border-radius: 8px"
            />
            <div
              class="nf-skel"
              style="width: 30px; height: 30px; border-radius: 8px"
            />
            <div
              class="nf-skel"
              style="width: 30px; height: 30px; border-radius: 8px"
            />
          </div>
        </div>
      </div>

      <!-- Table -->
      <table v-else-if="items.length > 0" class="nf-table">
        <thead>
          <tr>
            <th class="th-sort" @click="toggleSort('nom')">
              Notificateur
              <span v-if="sortField === 'nom'">{{
                sortDir === "asc" ? "↑" : "↓"
              }}</span>
            </th>
            <th>Profession</th>
            <th>Centre de santé</th>
            <th>Contact</th>
            <th
              style="text-align: center"
              class="th-sort"
              @click="toggleSort('fiches')"
            >
              Fiches
              <span v-if="sortField === 'fiches'">{{
                sortDir === "asc" ? "↑" : "↓"
              }}</span>
            </th>
            <th style="text-align: right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(n, i) in sortedItems"
            :key="n.id"
            :style="{ animationDelay: i * 30 + 'ms' }"
          >
            <!-- Identité -->
            <td>
              <div class="nf-cell-identity">
                <div class="nf-avatar">{{ initials(n) }}</div>
                <div>
                  <div class="nf-cell-name">{{ n.nom_complet }}</div>
                  <div v-if="n.email" class="nf-cell-email">{{ n.email }}</div>
                </div>
              </div>
            </td>

            <!-- Profession -->
            <td>
              <span class="nf-prof-badge" :class="`nf-prof-${n.profession}`">
                {{ n.profession === 'autre' ? (n.profession_label_complet || 'Autre') : n.profession_label }}
              </span>
              <div
                v-if="n.specialite && n.profession === 'medecin'"
                style="font-size: 0.7rem; color: #94a3b8; margin-top: 3px"
              >
                {{ n.specialite }}
              </div>
            </td>

            <!-- Centre -->
            <td>
              <div v-if="n.centre_sante">
                <div class="nf-cell-centre-name">{{ n.centre_sante.nom }}</div>
                <div class="nf-cell-centre-loc">
                  📍 {{ n.centre_sante.localisation }}
                </div>
              </div>
              <span v-else style="color: #cbd5e1; font-size: 0.8rem">—</span>
            </td>

            <!-- Contact -->
            <td>
              <div
                v-if="n.telephone"
                style="font-size: 0.82rem; color: #334155"
              >
                📞 {{ formatPhone(n.telephone) }}
              </div>
              <div
                v-if="n.lieu_exercice"
                style="font-size: 0.72rem; color: #94a3b8; margin-top: 2px"
              >
                {{ n.lieu_exercice }}
              </div>
              <span
                v-if="!n.telephone && !n.lieu_exercice"
                style="color: #cbd5e1; font-size: 0.8rem"
                >—</span
              >
            </td>

            <!-- Nb fiches -->
            <td style="text-align: center">
              <span class="nf-fiches-count">{{ n.fiches_count ?? 0 }}</span>
            </td>

            <!-- Actions -->
            <td>
              <div class="nf-actions" style="justify-content: flex-end">
                <button
                  class="nf-action-btn nf-btn-view"
                  title="Voir les détails"
                  @click.stop="openDetail(n)"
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
                  class="nf-action-btn nf-btn-edit"
                  title="Modifier"
                  @click.stop="openEdit(n)"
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
                  class="nf-action-btn nf-btn-delete"
                  title="Supprimer"
                  @click.stop="openDelete(n)"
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
      <div v-else class="nf-empty">
        <div class="nf-empty-icon">👥</div>
        <div class="nf-empty-title">Aucun notificateur trouvé</div>
        <div class="nf-empty-sub">
          {{ hasFilters ? "Modifiez vos filtres ou créez" : "Créez" }} le
          premier notificateur.
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="meta && meta.last_page > 1" class="nf-pagination">
        <div class="nf-pagination-info">
          {{ meta.from }}–{{ meta.to }} sur {{ meta.total }} notificateurs
        </div>
        <div class="nf-pagination-btns">
          <button
            class="nf-page-btn"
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
            class="nf-page-btn"
            :class="{ active: p === meta.current_page }"
            @click="goPage(p)"
          >
            {{ p }}
          </button>
          <button
            class="nf-page-btn"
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

    <!-- ══════════════ DRAWER FORMULAIRE ══════════════ -->
    <Transition name="nf-drawer-fade">
      <div
        v-if="drawerOpen"
        class="nf-drawer-overlay"
        @click.self="closeDrawer"
      >
        <Transition name="nf-drawer-slide">
          <div v-if="drawerOpen" class="nf-drawer">
            <div class="nf-drawer-header">
              <div>
                <div class="nf-drawer-title">
                  {{
                    editMode
                      ? "Modifier le notificateur"
                      : "Nouveau notificateur"
                  }}
                </div>
                <div class="nf-drawer-subtitle">
                  {{
                    editMode
                      ? editTarget?.nom_complet
                      : "Professionnel de santé déclarant"
                  }}
                </div>
              </div>
              <button class="nf-drawer-close" @click="closeDrawer">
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

            <div class="nf-drawer-body">
              <!-- Identité -->
              <div class="nf-form-section">
                <div class="nf-form-section-title">Identité</div>
                <div class="nf-form-row">
                  <div class="nf-form-group">
                    <label class="nf-label"
                      >Nom <span class="req">*</span></label
                    >
                    <input
                      v-model="form.nom"
                      class="nf-input"
                      :class="{ 'is-error': formErrors.nom }"
                      placeholder="MOUKALA"
                    />
                    <div v-if="formErrors.nom" class="nf-field-error">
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
                      {{ formErrors.nom[0] }}
                    </div>
                  </div>
                  <div class="nf-form-group">
                    <label class="nf-label"
                      >Prénom <span class="req">*</span></label
                    >
                    <input
                      v-model="form.prenom"
                      class="nf-input"
                      :class="{ 'is-error': formErrors.prenom }"
                      placeholder="Jean-Pierre"
                    />
                    <div v-if="formErrors.prenom" class="nf-field-error">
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
                      {{ formErrors.prenom[0] }}
                    </div>
                  </div>
                </div>
              </div>

              <!-- Profession -->
              <div class="nf-form-section">
                <div class="nf-form-section-title">Profession</div>
                <div class="nf-form-row full">
                  <div class="nf-form-group">
                    <label class="nf-label"
                      >Profession <span class="req">*</span></label
                    >
                    <select
                      v-model="form.profession"
                      class="nf-select-field"
                      :class="{ 'is-error': formErrors.profession }"
                      @change="onProfessionChange"
                    >
                      <option value="">— Sélectionner —</option>
                      <option
                        v-for="p in professions"
                        :key="p.value"
                        :value="p.value"
                      >
                        {{ p.label }}
                      </option>
                    </select>
                    <div v-if="formErrors.profession" class="nf-field-error">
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
                      {{ formErrors.profession[0] }}
                    </div>
                  </div>
                </div>

                <!-- Spécialité / Profession autre (animée) -->
                <div
                  class="nf-specialite-wrap"
                  :class="{ visible: showSpecialite }"
                >
                  <div class="nf-form-group">
                    <label class="nf-label">
                      {{ form.profession === 'autre' ? 'Précisez la profession' : 'Spécialité médicale' }}
                    </label>
                    <input
                      v-model="form.specialite"
                      class="nf-input"
                      :placeholder="form.profession === 'autre' ? 'Kinésithérapeute, Opticien, Laborantin…' : 'Pédiatrie, Cardiologie, Infectiologie…'"
                    />
                    <div class="nf-hint">
                      {{ form.profession === 'autre' ? 'Sera affiché comme profession dans le tableau' : 'Uniquement pour les médecins' }}
                    </div>
                  </div>
                </div>
              </div>

              <!-- Contact -->
              <div class="nf-form-section">
                <div class="nf-form-section-title">Coordonnées</div>
                <div class="nf-form-row">
                  <div class="nf-form-group">
                    <label class="nf-label">Téléphone</label>
                    <input
                      v-model="form.telephone"
                      class="nf-input"
                      type="tel"
                      placeholder="+242 05 556 22 00"
                      @focus="onPhoneFocus"
                      @blur="form.telephone = cleanPhone(form.telephone)"
                    />
                  </div>
                  <div class="nf-form-group">
                    <label class="nf-label">Email</label>
                    <input
                      v-model="form.email"
                      type="email"
                      class="nf-input"
                      :class="{ 'is-error': formErrors.email }"
                      placeholder="prenom.nom@hopital.cg"
                    />
                    <div v-if="formErrors.email" class="nf-field-error">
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
                      {{ formErrors.email[0] }}
                    </div>
                  </div>
                </div>
                <div class="nf-form-row full">
                  <div class="nf-form-group">
                    <label class="nf-label">Lieu d'exercice</label>
                    <input
                      v-model="form.lieu_exercice"
                      class="nf-input"
                      placeholder="CHU Brazzaville, Service de pédiatrie"
                    />
                  </div>
                </div>
              </div>

              <!-- Photo -->
              <div class="nf-form-section">
                <div class="nf-form-section-title">Photo du notificateur</div>
                <div class="nf-form-row full">
                  <div class="nf-form-group">
                    <!-- Aperçu nouvelle photo sélectionnée -->
                    <div v-if="photoPreview" class="nf-photo-preview-wrap">
                      <img :src="photoPreview" class="nf-photo-preview" alt="Aperçu" />
                      <button class="nf-photo-remove-btn" title="Retirer" @click.prevent="removePhoto">✕</button>
                    </div>
                    <!-- Photo existante (mode édition, aucune nouvelle sélectionnée) -->
                    <div v-else-if="editMode && editTarget?.photo_url" class="nf-photo-preview-wrap">
                      <img :src="editTarget.photo_url" class="nf-photo-preview" alt="Photo actuelle" />
                      <span class="nf-photo-current-label">Photo actuelle</span>
                    </div>
                    <!-- Zone de dépôt / bouton -->
                    <label class="nf-photo-upload-zone">
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png"
                        class="nf-photo-input"
                        @change="onPhotoChange"
                      />
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" width="22" height="22" style="color:#94a3b8">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                      <span style="font-size:0.82rem;color:#475569">
                        {{ (photoPreview || (editMode && editTarget?.photo_url)) ? 'Remplacer la photo' : 'Cliquer pour ajouter une photo' }}
                      </span>
                      <span style="font-size:0.72rem;color:#94a3b8">JPG ou PNG · max 2 Mo</span>
                    </label>
                    <div v-if="formErrors.photo" class="nf-field-error">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                      {{ formErrors.photo[0] }}
                    </div>
                  </div>
                </div>
              </div>

              <!-- Centre de santé avec recherche -->
              <div class="nf-form-section">
                <div class="nf-form-section-title">
                  Centre de santé rattaché
                </div>
                <div class="nf-form-row full">
                  <div class="nf-form-group">
                    <label class="nf-label">Rechercher un centre</label>

                    <!-- Wrapper avec click-outside sur le conteneur entier -->
                    <div
                      style="position: relative"
                      v-click-outside="closeCentreDropdown"
                    >
                      <!-- Input recherche -->
                      <div style="position: relative">
                        <svg
                          style="
                            position: absolute;
                            left: 10px;
                            top: 50%;
                            transform: translateY(-50%);
                            width: 14px;
                            height: 14px;
                            color: #94a3b8;
                            pointer-events: none;
                          "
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
                          v-model="centreSearch"
                          class="nf-input"
                          style="padding-left: 32px; padding-right: 32px"
                          placeholder="Tapez pour rechercher un centre…"
                          autocomplete="off"
                          @focus="openCentreDropdown"
                          @input="openCentreDropdown"
                        />
                        <button
                          v-if="form.centre_sante_id || centreSearch"
                          @click.prevent="clearCentre"
                          style="
                            position: absolute;
                            right: 9px;
                            top: 50%;
                            transform: translateY(-50%);
                            background: none;
                            border: none;
                            cursor: pointer;
                            color: #94a3b8;
                            display: flex;
                            align-items: center;
                            padding: 2px;
                          "
                        >
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2.5"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            style="width: 13px; height: 13px"
                          >
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                          </svg>
                        </button>
                      </div>

                      <!-- Centre sélectionné -->
                      <div
                        v-if="selectedCentre && !centreDropdownOpen"
                        class="nf-centre-selected"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="2"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          style="width: 13px; height: 13px; flex-shrink: 0"
                        >
                          <path
                            d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
                          />
                          <polyline points="9 22 9 12 15 12 15 22" />
                        </svg>
                        <span class="nf-centre-selected-name">{{
                          selectedCentre.nom
                        }}</span>
                        <span class="nf-centre-selected-loc">{{
                          selectedCentre.localisation
                        }}</span>
                      </div>

                      <!-- Dropdown -->
                      <div v-if="centreDropdownOpen" class="nf-centre-dropdown">
                        <!-- Pas encore de centres chargés -->
                        <div
                          v-if="!centres.length"
                          style="
                            padding: 14px 12px;
                            font-size: 0.82rem;
                            color: #94a3b8;
                            text-align: center;
                          "
                        >
                          <svg
                            style="
                              display: block;
                              margin: 0 auto 8px;
                              animation: nfSpin 0.8s linear infinite;
                            "
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            width="18"
                            height="18"
                          >
                            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                          </svg>
                          Chargement des centres…
                        </div>

                        <!-- Résultats filtrés -->
                        <template v-else-if="filteredCentres.length > 0">
                          <!-- Option aucun rattachement -->
                          <div
                            class="nf-centre-option"
                            :class="{ selected: !form.centre_sante_id }"
                            @mousedown.prevent="selectCentre(null)"
                          >
                            <div
                              class="nf-centre-option-name"
                              style="color: #94a3b8; font-style: italic"
                            >
                              — Aucun rattachement —
                            </div>
                          </div>
                          <div
                            v-for="c in filteredCentres.slice(0, 10)"
                            :key="c.id"
                            class="nf-centre-option"
                            :class="{ selected: form.centre_sante_id === c.id }"
                            @mousedown.prevent="selectCentre(c)"
                          >
                            <div class="nf-centre-option-name">{{ c.nom }}</div>
                            <div class="nf-centre-option-loc">
                              {{ c.localisation }}
                            </div>
                          </div>
                          <div
                            v-if="filteredCentres.length > 10"
                            style="
                              padding: 7px 12px;
                              font-size: 0.72rem;
                              color: #94a3b8;
                              border-top: 1px solid #f1f5f9;
                              text-align: center;
                            "
                          >
                            + {{ filteredCentres.length - 10 }} autres — affinez
                            la recherche
                          </div>
                        </template>

                        <!-- Aucun résultat -->
                        <div
                          v-else
                          style="
                            padding: 16px 12px;
                            font-size: 0.82rem;
                            color: #94a3b8;
                            text-align: center;
                          "
                        >
                          Aucun centre pour « {{ centreSearch }} »
                        </div>
                      </div>
                    </div>
                    <!-- /wrapper click-outside -->

                    <div class="nf-hint">
                      Optionnel — rattachement à un établissement
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <!-- /body -->

            <div class="nf-drawer-footer">
              <button class="nf-btn-cancel" @click="closeDrawer">
                Annuler
              </button>
              <button
                class="nf-btn-submit"
                :disabled="submitting"
                @click="submitForm"
              >
                <svg
                  v-if="submitting"
                  class="nf-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  width="15"
                  height="15"
                >
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
                <svg
                  v-else
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  width="15"
                  height="15"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                {{
                  submitting
                    ? "Enregistrement…"
                    : editMode
                      ? "Mettre à jour"
                      : "Créer le notificateur"
                }}
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>

    <!-- ══════════════ DRAWER DÉTAIL ══════════════ -->
    <Transition name="nf-drawer-fade">
      <div
        v-if="detailOpen"
        class="nf-drawer-overlay"
        @click.self="detailOpen = false"
      >
        <Transition name="nf-drawer-slide">
          <div v-if="detailOpen" class="nf-drawer">
            <div class="nf-drawer-header">
              <div>
                <div class="nf-drawer-title">Fiche notificateur</div>
                <div class="nf-drawer-subtitle">Informations complètes</div>
              </div>
              <div style="display: flex; gap: 8px">
                <button
                  class="nf-action-btn nf-btn-edit"
                  title="Modifier"
                  style="width: 32px; height: 32px"
                  @click="
                    openEdit(detailItem!);
                    detailOpen = false;
                  "
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    style="width: 14px; height: 14px"
                  >
                    <path
                      d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
                    />
                    <path
                      d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
                    />
                  </svg>
                </button>
                <button class="nf-drawer-close" @click="detailOpen = false">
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
            </div>

            <div class="nf-drawer-body" v-if="detailItem">
              <!-- Photo principale -->
              <div v-if="detailItem.photo_url" class="nf-detail-photo-banner" @click="lightboxSrc = detailItem.photo_url">
                <img :src="detailItem.photo_url" class="nf-detail-photo-img" :alt="detailItem.nom_complet" />
                <div class="nf-photo-zoom-hint">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
                  Agrandir
                </div>
              </div>

              <div class="nf-detail-header" :class="{ 'nf-detail-header-with-photo': detailItem.photo_url }">
                <div v-if="!detailItem.photo_url" class="nf-detail-avatar">{{ initials(detailItem) }}</div>
                <div>
                  <div class="nf-detail-name">{{ detailItem.nom_complet }}</div>
                  <span
                    class="nf-prof-badge"
                    :class="`nf-prof-${detailItem.profession}`"
                  >
                    {{ detailItem.profession_label_complet }}
                  </span>
                </div>
              </div>

              <div class="nf-detail-info-grid" style="margin-top: 20px">
                <div class="nf-detail-field">
                  <div class="nf-detail-field-label">Téléphone</div>
                  <div class="nf-detail-field-value">
                    {{ formatPhone(detailItem.telephone) }}
                  </div>
                </div>
                <div class="nf-detail-field">
                  <div class="nf-detail-field-label">Email</div>
                  <div
                    class="nf-detail-field-value"
                    style="word-break: break-all"
                  >
                    {{ detailItem.email ?? "—" }}
                  </div>
                </div>
                <div class="nf-detail-field">
                  <div class="nf-detail-field-label">Lieu d'exercice</div>
                  <div class="nf-detail-field-value">
                    {{ detailItem.lieu_exercice ?? "—" }}
                  </div>
                </div>
                <div class="nf-detail-field">
                  <div class="nf-detail-field-label">Fiches soumises</div>
                  <div
                    class="nf-detail-field-value"
                    style="font-family: var(--font-stencil); font-size: 1.3rem"
                  >
                    {{ detailItem.fiches_count ?? 0 }}
                  </div>
                </div>
                <div class="nf-detail-field">
                  <div class="nf-detail-field-label">Enregistrement</div>
                  <div class="nf-detail-field-value">
                    {{ formatDate(detailItem.created_at) }}
                  </div>
                </div>
              </div>

              <div v-if="detailItem.centre_sante">
                <div class="nf-detail-section-title">Centre de santé</div>
                <div
                  style="
                    background: #f8fafc;
                    border: 1px solid #e2e8f0;
                    border-radius: 10px;
                    padding: 14px;
                  "
                >
                  <div
                    style="font-weight: 600; color: #0f172a; margin-bottom: 3px"
                  >
                    {{ detailItem.centre_sante.nom }}
                  </div>
                  <div style="font-size: 0.78rem; color: #64748b">
                    📍 {{ detailItem.centre_sante.localisation }}
                  </div>
                </div>
              </div>

              <div class="nf-detail-section-title">Fiches récentes</div>
              <div
                v-if="detailFiches === null"
                style="color: #94a3b8; font-size: 0.82rem; padding: 8px 0"
              >
                Chargement…
              </div>
              <div
                v-else-if="!detailFiches?.data?.length"
                style="color: #94a3b8; font-size: 0.82rem; padding: 12px 0"
              >
                Aucune fiche soumise.
              </div>
              <div v-else>
                <div
                  v-for="f in detailFiches.data"
                  :key="f.id"
                  class="nf-fiche-item"
                  @click="navigateTo(`/fiches/${f.id}`)"
                >
                  <span class="nf-fiche-code">{{ f.code_fiche }}</span>
                  <span
                    class="db-badge"
                    :class="`db-badge-${f.type_vigilance}`"
                    >{{ f.type_vigilance }}</span
                  >
                  <span
                    style="
                      flex: 1;
                      font-size: 0.78rem;
                      color: #475569;
                      overflow: hidden;
                      text-overflow: ellipsis;
                      white-space: nowrap;
                    "
                  >
                    {{ f.evenement?.libelle ?? "—" }}
                  </span>
                  <span class="db-badge" :class="`db-badge-${f.statut}`">{{
                    f.statut_label
                  }}</span>
                </div>
                <div
                  v-if="detailFiches.meta?.total > 5"
                  style="
                    font-size: 0.75rem;
                    color: #94a3b8;
                    text-align: center;
                    margin-top: 8px;
                  "
                >
                  + {{ detailFiches.meta.total - 5 }} autres fiches
                </div>
              </div>
            </div>

            <div class="nf-drawer-footer">
              <button class="nf-btn-cancel" @click="detailOpen = false">
                Fermer
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>

    <!-- ══════════════ MODAL DELETE ══════════════ -->
    <Transition name="nf-modal-fade">
      <div
        v-if="deleteTarget"
        class="nf-modal-overlay"
        @click.self="deleteTarget = null"
      >
        <div class="nf-modal">
          <div class="nf-modal-icon">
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
          <h3 class="nf-modal-title">Confirmer la suppression</h3>
          <p class="nf-modal-desc">
            Vous êtes sur le point de supprimer
            <span class="nf-modal-name">{{ deleteTarget.nom_complet }}</span
            >. Cette action est irréversible.
          </p>
          <div class="nf-modal-actions">
            <button class="nf-modal-cancel" @click="deleteTarget = null">
              Annuler
            </button>
            <button
              class="nf-modal-confirm-delete"
              :disabled="deleting"
              @click="confirmDelete"
            >
              <svg
                v-if="deleting"
                class="nf-spin"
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

    <!-- ══════════════ LIGHTBOX PHOTO ══════════════ -->
    <Transition name="nf-lightbox-fade">
      <div v-if="lightboxSrc" class="nf-lightbox-overlay" @click="lightboxSrc = null">
        <button class="nf-lightbox-close" @click.stop="lightboxSrc = null">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" width="20" height="20">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
        <img :src="lightboxSrc" class="nf-lightbox-img" @click.stop />
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
definePageMeta({});

const config = useRuntimeConfig();
const auth   = useAuthStore();
const toast  = useToastStore();
const { formatPhone, cleanPhone, onPhoneFocus } = usePhone();
const {
  items,
  meta,
  loading,
  error,
  professions,
  centres,
  loadEnums,
  fetchAll,
  create,
  update,
  remove,
  fetchFiches,
} = useNotificateurs();

// ── Directive click-outside ────────────────────────────────
const vClickOutside = {
  mounted(el: any, binding: any) {
    el._clickOutside = (e: Event) => {
      if (!el.contains(e.target as Node)) binding.value(e);
    };
    // Utiliser mousedown pour détecter avant le blur
    document.addEventListener("mousedown", el._clickOutside);
  },
  unmounted(el: any) {
    document.removeEventListener("mousedown", el._clickOutside);
  },
};

// ── Couleurs professions (cohérentes avec le donut) ────────
const PROF_COLORS: Record<string, string> = {
  medecin: "#7C3AED",
  dentiste: "#3B82F6",
  pharmacien: "#059669",
  sage_femme: "#EC4899",
  infirmier: "#F59E0B",
  autre: "#94A3B8",
};

// ── Filtres ────────────────────────────────────────────────
const filters = reactive({
  recherche: "",
  profession: "",
  page: 1,
  par_page: 15,
});
const hasFilters = computed(() => !!filters.recherche || !!filters.profession);

// ── Tri ────────────────────────────────────────────────────
const sortField = ref("nom");
const sortDir = ref<"asc" | "desc">("asc");

const sortedItems = computed(() => {
  const arr = [...items.value];
  if (sortField.value === "fiches") {
    arr.sort((a, b) =>
      sortDir.value === "asc"
        ? (a.fiches_count ?? 0) - (b.fiches_count ?? 0)
        : (b.fiches_count ?? 0) - (a.fiches_count ?? 0),
    );
  } else {
    arr.sort((a, b) =>
      sortDir.value === "asc"
        ? a.nom.localeCompare(b.nom)
        : b.nom.localeCompare(a.nom),
    );
  }
  return arr;
});

function toggleSort(field: string) {
  if (sortField.value === field)
    sortDir.value = sortDir.value === "asc" ? "desc" : "asc";
  else {
    sortField.value = field;
    sortDir.value = "asc";
  }
}

// ── Donut professions ──────────────────────────────────────
let donutChart: any = null;

const donutProfData = computed(() => {
  if (!professions.value.length || !items.value.length) return [];
  const counts: Record<string, number> = {};
  items.value.forEach((n) => {
    counts[n.profession] = (counts[n.profession] ?? 0) + 1;
  });
  return professions.value
    .filter((p) => (counts[p.value] ?? 0) > 0)
    .map((p) => ({
      value: p.value,
      label: p.label,
      count: counts[p.value] ?? 0,
      color: PROF_COLORS[p.value] ?? "#94A3B8",
    }))
    .sort((a, b) => b.count - a.count);
});

const totalProf = computed(() =>
  donutProfData.value.reduce((s, p) => s + p.count, 0),
);

async function renderDonut() {
  await nextTick();
  if (typeof window === "undefined") return;
  const Chart = (window as any).Chart;
  if (!Chart || !donutProfData.value.length) return;

  donutChart?.destroy();
  const ctx = (
    document.getElementById("nf-donut-prof") as HTMLCanvasElement
  )?.getContext("2d");
  if (!ctx) return;

  donutChart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: donutProfData.value.map((p) => p.label),
      datasets: [
        {
          data: donutProfData.value.map((p) => p.count),
          backgroundColor: donutProfData.value.map((p) => p.color),
          borderWidth: 2,
          borderColor: "#fff",
          hoverOffset: 5,
        },
      ],
    },
    options: {
      responsive: false,
      cutout: "70%",
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx: any) =>
              ` ${ctx.label} : ${ctx.raw} (${Math.round((ctx.raw / totalProf.value) * 100)}%)`,
          },
        },
      },
      animation: { animateRotate: true, duration: 800 },
    },
  });
}

// ── Centre de santé avec recherche ─────────────────────────
const centreSearch = ref("");
const centreDropdownOpen = ref(false);

const filteredCentres = computed(() => {
  const q = centreSearch.value.toLowerCase().trim();
  if (!q) return centres.value; // Tout afficher si pas de recherche
  return centres.value.filter(
    (c) =>
      c.nom.toLowerCase().includes(q) ||
      c.localisation.toLowerCase().includes(q),
  );
});

const selectedCentre = computed(
  () => centres.value.find((c) => c.id === form.centre_sante_id) ?? null,
);

function openCentreDropdown() {
  centreDropdownOpen.value = true;
}

function closeCentreDropdown() {
  // Délai pour laisser mousedown se déclencher avant la fermeture
  setTimeout(() => {
    centreDropdownOpen.value = false;
  }, 150);
}

function selectCentre(c: any) {
  if (c === null) {
    form.centre_sante_id = null;
  } else {
    form.centre_sante_id = c.id;
  }
  centreSearch.value = "";
  centreDropdownOpen.value = false;
}

function clearCentre() {
  form.centre_sante_id = null;
  centreSearch.value = "";
  centreDropdownOpen.value = false;
}

// ── Formulaire ─────────────────────────────────────────────
const drawerOpen = ref(false);
const editMode = ref(false);
const editTarget = ref<any>(null);
const submitting = ref(false);
const formErrors = ref<Record<string, string[]>>({});
const showSpecialite = ref(false);

// Photo upload
const photoFile = ref<File | null>(null);
const photoPreview = ref<string | null>(null);

function onPhotoChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  photoFile.value = file;
  const reader = new FileReader();
  reader.onload = (ev) => { photoPreview.value = ev.target?.result as string; };
  reader.readAsDataURL(file);
}

function removePhoto() {
  photoFile.value = null;
  photoPreview.value = null;
}

const emptyForm = () => ({
  nom: "",
  prenom: "",
  profession: "",
  specialite: "",
  telephone: "",
  email: "",
  lieu_exercice: "",
  centre_sante_id: null as number | null,
});

const form = reactive(emptyForm());

function openCreate() {
  editMode.value = false;
  editTarget.value = null;
  Object.assign(form, emptyForm());
  formErrors.value = {};
  showSpecialite.value = false;
  centreSearch.value = "";
  photoFile.value = null;
  photoPreview.value = null;
  drawerOpen.value = true;
}

function openEdit(n: any) {
  editMode.value = true;
  editTarget.value = n;
  Object.assign(form, {
    nom: n.nom,
    prenom: n.prenom,
    profession: n.profession,
    specialite: n.specialite ?? "",
    telephone: cleanPhone(n.telephone ?? ""),
    email: n.email ?? "",
    lieu_exercice: n.lieu_exercice ?? "",
    centre_sante_id: n.centre_sante?.id ?? null,
  });
  formErrors.value = {};
  showSpecialite.value = n.profession === "medecin" || n.profession === "autre";
  centreSearch.value = "";
  photoFile.value = null;
  photoPreview.value = null;
  drawerOpen.value = true;
}

function closeDrawer() {
  drawerOpen.value = false;
  formErrors.value = {};
  centreDropdownOpen.value = false;
  photoFile.value = null;
  photoPreview.value = null;
}

function onProfessionChange() {
  const isAutre = form.profession === "autre";
  const p = professions.value.find((p) => p.value === form.profession);
  showSpecialite.value = (p?.necessite_specialite ?? false) || isAutre;
  form.specialite = "";
}

async function submitForm() {
  submitting.value = true;
  formErrors.value = {};

  const payload: any = { ...form };
  if (!payload.centre_sante_id) delete payload.centre_sante_id;
  if (!payload.specialite) delete payload.specialite;
  if (photoFile.value) payload.photo = photoFile.value;

  const result = editMode.value
    ? await update(editTarget.value.id, payload)
    : await create(payload);

  submitting.value = false;

  if (result.ok) {
    toast.success(
      editMode.value
        ? `${form.prenom} ${form.nom} a été mis à jour.`
        : `${form.prenom} ${form.nom} a été créé.`,
      editMode.value ? "Modification réussie ✓" : "Notificateur créé ✓",
    );
    drawerOpen.value = false;
    await fetchAll(buildParams());
    await renderDonut();
  } else {
    formErrors.value = result.errors ?? {};
    const nbErreurs = Object.keys(formErrors.value).length;
    toast.error(
      `${nbErreurs} champ${nbErreurs > 1 ? "s" : ""} invalide${nbErreurs > 1 ? "s" : ""} — veuillez corriger.`,
      "Erreur de validation",
    );
  }
}

// ── Détail ─────────────────────────────────────────────────
const detailOpen = ref(false);
const detailItem = ref<any>(null);
const detailFiches = ref<any>(null);
const lightboxSrc = ref<string | null>(null);

async function openDetail(n: any) {
  detailItem.value = n;
  detailFiches.value = null;
  detailOpen.value = true;
  detailFiches.value = await fetchFiches(n.id);
}

// ── Suppression ────────────────────────────────────────────
const deleteTarget = ref<any>(null);
const deleting = ref(false);

function openDelete(n: any) {
  deleteTarget.value = n;
}

async function confirmDelete() {
  if (!deleteTarget.value) return;
  const nom = deleteTarget.value.nom_complet;
  deleting.value = true;
  const result = await remove(deleteTarget.value.id);
  deleting.value = false;

  if (result.ok) {
    toast.success(
      `${nom} a été supprimé définitivement.`,
      "Suppression réussie",
    );
    deleteTarget.value = null;
    await fetchAll(buildParams());
    await renderDonut();
  } else {
    toast.error(result.message ?? "Suppression impossible.", "Erreur");
    deleteTarget.value = null;
  }
}

// ── Pagination ─────────────────────────────────────────────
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
  fetchAll(buildParams());
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetFilters() {
  filters.recherche = "";
  filters.profession = "";
  filters.page = 1;
  fetchAll(buildParams());
}

let debounce: ReturnType<typeof setTimeout>;
function onSearch() {
  clearTimeout(debounce);
  debounce = setTimeout(applyFilters, 380);
}

function applyFilters() {
  filters.page = 1;
  fetchAll(buildParams());
}

function buildParams() {
  return {
    recherche: filters.recherche || undefined,
    profession: filters.profession || undefined,
    page: filters.page,
    par_page: filters.par_page,
  };
}

// ── Helpers ────────────────────────────────────────────────
function initials(n: any) {
  return `${n.prenom?.[0] ?? ""}${n.nom?.[0] ?? ""}`.toUpperCase();
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

// ── Init ───────────────────────────────────────────────────
onMounted(async () => {
  // Charger Chart.js si pas encore chargé
  if (!(window as any).Chart) {
    await new Promise<void>((resolve) => {
      const s = document.createElement("script");
      s.src =
        "https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js";
      s.onload = () => resolve();
      document.head.appendChild(s);
    });
  }
  await loadEnums();
  await fetchAll(buildParams());
  await renderDonut();
});

onUnmounted(() => donutChart?.destroy());

// Re-render donut quand les données changent
watch(donutProfData, renderDonut);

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
    const filename = `notificateurs_${dd}-${mm}-${yyyy}.xlsx`;

    // Fetch all notificateurs with current filters
    const data = await $fetch<any>(`${config.public.apiBase}/notificateurs`, {
      headers: { Authorization: `Bearer ${auth.token}`, Accept: 'application/json' },
      params: {
        recherche:  filters.recherche  || undefined,
        profession: filters.profession || undefined,
        par_page:   1000,
        page:       1,
      },
    });
    const notifs: any[] = data.data ?? [];

    // ── Workbook ──────────────────────────────────────
    const wb = new ExcelJS.Workbook();
    wb.creator  = 'MSP Congo — Les Vigilances';
    wb.created  = now;
    wb.modified = now;

    const ws = wb.addWorksheet('Notificateurs', {
      views: [{ state: 'frozen', ySplit: 2 }],
      pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1 },
    });

    ws.columns = [
      { key: 'nom_complet',   width: 32 },
      { key: 'profession',    width: 22 },
      { key: 'specialite',    width: 22 },
      { key: 'telephone',     width: 22 },
      { key: 'email',         width: 28 },
      { key: 'lieu_exercice', width: 28 },
      { key: 'centre_sante',  width: 30 },
      { key: 'fiches',        width: 12 },
      { key: 'created_at',    width: 18 },
    ];

    // ── Ligne 1 : Titre ───────────────────────────────
    const titleRow = ws.addRow([
      'ÉTAT DES NOTIFICATEURS — MSP Congo',
      '', '', '', '', '', '', '',
      `Généré le ${dateStr}`,
    ]);
    ws.mergeCells('A1:H1');
    titleRow.height = 34;
    titleRow.getCell(1).fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
    titleRow.getCell(1).font      = { bold: true, color: { argb: 'FFFFFFFF' }, size: 13, name: 'Calibri' };
    titleRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' };
    const dateCell = titleRow.getCell(9);
    dateCell.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
    dateCell.font      = { italic: true, color: { argb: 'FF94A3B8' }, size: 9, name: 'Calibri' };
    dateCell.alignment = { vertical: 'middle', horizontal: 'right' };

    // ── Ligne 2 : En-têtes ────────────────────────────
    const HEADERS = [
      'Nom complet', 'Profession', 'Spécialité', 'Téléphone',
      'Email', 'Lieu d\'exercice', 'Centre de santé', 'Fiches', 'Date inscription',
    ];
    const headerRow = ws.addRow(HEADERS);
    headerRow.height = 28;
    headerRow.eachCell((cell, col) => {
      cell.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF009A44' } };
      cell.font      = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10, name: 'Calibri' };
      cell.alignment = { vertical: 'middle', horizontal: col === 8 ? 'center' : 'left' };
      cell.border    = { bottom: { style: 'medium', color: { argb: 'FF007A35' } } };
    });

    // ── Lignes de données ─────────────────────────────
    const PROF_ARGB: Record<string, string> = {
      medecin:    'FF7C3AED',
      dentiste:   'FF3B82F6',
      pharmacien: 'FF059669',
      sage_femme: 'FFEC4899',
      infirmier:  'FFF59E0B',
      autre:      'FF94A3B8',
    };

    notifs.forEach((n: any, i: number) => {
      const even   = i % 2 === 0;
      const bgArgb = even ? 'FFFFFFFF' : 'FFF0FDF4';
      const count  = n.fiches_count ?? 0;

      const row = ws.addRow([
        n.nom_complet                   ?? '—',
        n.profession_label              ?? '—',
        n.specialite                    ?? '—',
        formatPhone(n.telephone),
        n.email                         ?? '—',
        n.lieu_exercice                 ?? '—',
        n.centre_sante?.nom             ?? '—',
        count,
        n.created_at ? new Date(n.created_at).toLocaleDateString('fr-FR') : '—',
      ]);
      row.height = 20;

      row.eachCell((cell, col) => {
        cell.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } };
        cell.font      = { size: 10, name: 'Calibri', color: { argb: 'FF334155' } };
        cell.alignment = { vertical: 'middle', horizontal: col === 8 ? 'center' : 'left' };
        cell.border    = {
          bottom: { style: 'hair', color: { argb: 'FFE2E8F0' } },
          right:  { style: 'hair', color: { argb: 'FFE2E8F0' } },
        };
      });

      // Profession : couleur par type
      const profCell = row.getCell(2);
      profCell.font = {
        size: 10, name: 'Calibri',
        color: { argb: PROF_ARGB[n.profession] ?? 'FF94A3B8' },
      };

      // Fiches : vert si > 0, gris si 0
      const ficheCell = row.getCell(8);
      ficheCell.font = {
        bold: count > 0, size: 10, name: 'Calibri',
        color: { argb: count > 0 ? 'FF009A44' : 'FF94A3B8' },
      };
    });

    // ── Ligne de total ────────────────────────────────
    const totalRow = ws.addRow([`Total : ${notifs.length} notificateur(s)`, ...Array(8).fill('')]);
    ws.mergeCells(`A${totalRow.number}:I${totalRow.number}`);
    totalRow.height = 22;
    const totalCell = totalRow.getCell(1);
    totalCell.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
    totalCell.font      = { bold: true, italic: true, size: 9, name: 'Calibri', color: { argb: 'FF64748B' } };
    totalCell.alignment = { vertical: 'middle', horizontal: 'right' };
    totalCell.border    = { top: { style: 'thin', color: { argb: 'FFE2E8F0' } } };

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

    toast.success(`${notifs.length} notificateur(s) exporté(s).`, 'Export réussi ✓');
  } catch (e) {
    console.error(e);
    toast.error('Impossible de générer le fichier Excel.', 'Erreur export');
  } finally {
    exporting.value = false;
  }
}
</script>

<style>
@import "../assets/css/notificateurs.css";
</style>

<style scoped>
.nf-export-btn {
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
.nf-export-btn:hover:not(:disabled) {
  background: #f0fdf4;
  border-color: var(--congo-vert-sombre, #007a35);
  transform: translateY(-1px);
  box-shadow: 0 4px 14px rgba(0, 154, 68, 0.18);
}
.nf-export-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.nf-export-btn svg { width: 15px; height: 15px; }
@keyframes nf-spin { to { transform: rotate(360deg); } }
.nf-export-spin { animation: nf-spin 0.8s linear infinite; }

/* ── Photo upload zone ─────────────────────────────────── */
.nf-photo-upload-zone {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 20px 16px;
  border: 2px dashed #e2e8f0;
  border-radius: 10px;
  cursor: pointer;
  transition: border-color 0.18s, background 0.18s;
  background: #f8fafc;
  margin-top: 8px;
}
.nf-photo-upload-zone:hover {
  border-color: #3b82f6;
  background: #eff6ff;
}
.nf-photo-input {
  display: none;
}
.nf-photo-preview-wrap {
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  background: #f8fafc;
  margin-bottom: 8px;
}
.nf-photo-preview {
  width: 72px;
  height: 72px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  flex-shrink: 0;
}
.nf-photo-remove-btn {
  position: absolute;
  top: 6px;
  right: 8px;
  background: #fee2e2;
  color: #dc2626;
  border: none;
  border-radius: 50%;
  width: 22px;
  height: 22px;
  font-size: 0.65rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  line-height: 1;
}
.nf-photo-remove-btn:hover { background: #fecaca; }
.nf-photo-current-label {
  font-size: 0.75rem;
  color: #64748b;
  font-style: italic;
}

/* ── Photo dans le drawer détail ───────────────────────── */
.nf-detail-photo-banner {
  width: 100%;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 16px;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  max-height: 220px;
  position: relative;
  cursor: zoom-in;
}
.nf-detail-photo-img {
  width: 100%;
  max-height: 220px;
  object-fit: cover;
  display: block;
  transition: filter 0.2s;
}
.nf-detail-photo-banner:hover .nf-detail-photo-img {
  filter: brightness(0.82);
}
.nf-photo-zoom-hint {
  position: absolute;
  bottom: 10px;
  right: 10px;
  background: rgba(0,0,0,0.55);
  color: #fff;
  font-size: 0.72rem;
  padding: 4px 10px;
  border-radius: 99px;
  display: flex;
  align-items: center;
  gap: 5px;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.18s;
}
.nf-detail-photo-banner:hover .nf-photo-zoom-hint {
  opacity: 1;
}
.nf-detail-header-with-photo {
  padding-top: 0;
}

/* ── Lightbox ────────────────────────────────────────────── */
.nf-lightbox-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(0, 0, 0, 0.88);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: zoom-out;
}
.nf-lightbox-img {
  max-width: 90vw;
  max-height: 90vh;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 24px 80px rgba(0,0,0,0.6);
  cursor: default;
}
.nf-lightbox-close {
  position: absolute;
  top: 18px;
  right: 18px;
  background: rgba(255,255,255,0.12);
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #fff;
  transition: background 0.15s;
}
.nf-lightbox-close:hover { background: rgba(255,255,255,0.22); }
.nf-lightbox-fade-enter-active,
.nf-lightbox-fade-leave-active { transition: opacity 0.2s ease; }
.nf-lightbox-fade-enter-from,
.nf-lightbox-fade-leave-to { opacity: 0; }

/* ── Transitions ────────────────────────────────────────── */
.nf-drawer-fade-enter-active,
.nf-drawer-fade-leave-active {
  transition: opacity 0.22s ease;
}
.nf-drawer-fade-enter-from,
.nf-drawer-fade-leave-to {
  opacity: 0;
}
.nf-drawer-slide-enter-active {
  transition: transform 0.28s cubic-bezier(0.4, 0, 0.2, 1);
}
.nf-drawer-slide-leave-active {
  transition: transform 0.22s ease;
}
.nf-drawer-slide-enter-from,
.nf-drawer-slide-leave-to {
  transform: translateX(100%);
}
.nf-modal-fade-enter-active,
.nf-modal-fade-leave-active {
  transition: opacity 0.2s ease;
}
.nf-modal-fade-enter-from,
.nf-modal-fade-leave-to {
  opacity: 0;
}
</style>
