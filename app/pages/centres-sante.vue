<template>
  <div>
    <!-- ══════════════ EN-TÊTE ══════════════ -->
    <div class="cs-header">
      <div class="cs-header-left">
        <h1>Centres de santé</h1>
        <p>Gestion des établissements de santé déclarants</p>
      </div>
      <div class="cs-header-actions">
        <button class="cs-export-btn" :disabled="exporting" @click="exportExcel">
          <svg v-if="exporting" class="cs-export-spin" viewBox="0 0 24 24" fill="none"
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

        <button class="cs-add-btn" @click="openCreate">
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
          Nouveau centre
        </button>
      </div>
    </div>

    <!-- ══════════════ STATS ══════════════ -->
    <div class="cs-stats-grid">
      <div class="cs-stat cs-delay-1">
        <div class="cs-stat-bar" style="background: #3b82f6" />
        <div class="cs-stat-icon" style="background: #dbeafe">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#3B82F6"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </div>
        <div class="cs-stat-val">
          <AnimatedNumber :target="meta?.total ?? 0" :duration="900" />
        </div>
        <div class="cs-stat-lbl">Total centres</div>
      </div>

      <div class="cs-stat cs-delay-2">
        <div class="cs-stat-bar" style="background: #3b82f6" />
        <div class="cs-stat-icon" style="background: #dbeafe">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#3B82F6"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          </svg>
        </div>
        <div class="cs-stat-val">
          <AnimatedNumber :target="countByType('public')" :duration="800" />
        </div>
        <div class="cs-stat-lbl">Centres publics</div>
      </div>

      <div class="cs-stat cs-delay-3">
        <div class="cs-stat-bar" style="background: #059669" />
        <div class="cs-stat-icon" style="background: #d1fae5">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#059669"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M12 8v8m-4-4h8" />
          </svg>
        </div>
        <div class="cs-stat-val">
          <AnimatedNumber :target="countByType('prive')" :duration="800" />
        </div>
        <div class="cs-stat-lbl">Centres privés</div>
      </div>

      <div class="cs-stat cs-delay-4">
        <div class="cs-stat-bar" style="background: #d97706" />
        <div class="cs-stat-icon" style="background: #fef3c7">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#D97706"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="16" />
            <line x1="8" y1="12" x2="16" y2="12" />
          </svg>
        </div>
        <div class="cs-stat-val">
          <AnimatedNumber
            :target="countByType('campagne_masse')"
            :duration="800"
          />
        </div>
        <div class="cs-stat-lbl">Campagnes de masse</div>
      </div>
    </div>

    <!-- ══════════════ TOOLBAR ══════════════ -->
    <div class="cs-toolbar">
      <div class="cs-search-wrap">
        <svg
          class="cs-search-icon"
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
          class="cs-search-input"
          placeholder="Rechercher par nom ou ville…"
          @input="onSearch"
        />
      </div>

      <select
        v-model="filters.type_centre"
        class="cs-select"
        @change="applyFilters"
      >
        <option value="">Tous les types</option>
        <option v-for="t in typesCentre" :key="t.value" :value="t.value">
          {{ t.label }}
        </option>
      </select>

      <select
        v-model="filters.departement_id"
        class="cs-select"
        @change="applyFilters"
      >
        <option value="">Tous les départements</option>
        <option v-for="d in departements" :key="d.id" :value="d.id">
          {{ d.nom }}
        </option>
      </select>

      <div class="cs-toolbar-sep" />
      <span class="cs-count"
        >{{ meta?.total ?? 0 }} résultat{{
          (meta?.total ?? 0) > 1 ? "s" : ""
        }}</span
      >
      <button v-if="hasFilters" class="cs-reset-btn" @click="resetFilters">
        ✕ Réinitialiser
      </button>
    </div>

    <!-- ══════════════ ERREUR ══════════════ -->
    <div v-if="error" class="cs-error-bar">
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
    <div class="cs-table-wrap">
      <!-- Skeleton -->
      <div v-if="loading">
        <div v-for="i in 8" :key="i" class="cs-skel-row">
          <div
            class="cs-skel"
            style="width: 38px; height: 38px; border-radius: 11px"
          />
          <div style="flex: 1; display: flex; flex-direction: column; gap: 5px">
            <div class="cs-skel" style="width: 160px; height: 13px" />
            <div class="cs-skel" style="width: 100px; height: 11px" />
          </div>
          <div
            class="cs-skel"
            style="width: 90px; height: 22px; border-radius: 99px"
          />
          <div class="cs-skel" style="width: 130px; height: 12px" />
          <div class="cs-skel" style="width: 40px; height: 12px" />
          <div style="display: flex; gap: 5px">
            <div
              class="cs-skel"
              style="width: 30px; height: 30px; border-radius: 8px"
            />
            <div
              class="cs-skel"
              style="width: 30px; height: 30px; border-radius: 8px"
            />
            <div
              class="cs-skel"
              style="width: 30px; height: 30px; border-radius: 8px"
            />
          </div>
        </div>
      </div>

      <!-- Données -->
      <table v-else-if="items.length > 0" class="cs-table">
        <thead>
          <tr>
            <th class="sortable" @click="toggleSort('nom')">
              Centre de santé
              <span v-if="sortField === 'nom'">{{
                sortDir === "asc" ? "↑" : "↓"
              }}</span>
            </th>
            <th>Type</th>
            <th>Localisation</th>
            <th>Contact</th>
            <th
              class="sortable"
              style="text-align: center"
              @click="toggleSort('notif')"
            >
              Notif.
              <span v-if="sortField === 'notif'">{{
                sortDir === "asc" ? "↑" : "↓"
              }}</span>
            </th>
            <th style="text-align: right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(c, i) in sortedItems"
            :key="c.id"
            :style="{ animationDelay: i * 30 + 'ms' }"
          >
            <!-- Identité -->
            <td>
              <div class="cs-cell-identity">
                <div class="cs-avatar">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                </div>
                <div>
                  <div class="cs-cell-name">{{ c.nom }}</div>
                  <div v-if="c.ville" class="cs-cell-sub">📍 {{ c.ville }}</div>
                </div>
              </div>
            </td>

            <!-- Type -->
            <td>
              <span class="cs-type-badge" :class="`cs-type-${c.type_centre}`">
                {{ c.type_centre_label }}
              </span>
            </td>

            <!-- Localisation -->
            <td>
              <div class="cs-loc-main">{{ locPrimaire(c) }}</div>
              <div class="cs-loc-dept">{{ locDept(c) }}</div>
              <span class="cs-loc-tag">{{ locType(c) }}</span>
            </td>

            <!-- Contact -->
            <td>
              <div
                v-if="c.telephone"
                style="font-size: 0.82rem; color: #334155"
              >
                📞 {{ formatPhone(c.telephone) }}
              </div>
              <span v-else style="color: #cbd5e1; font-size: 0.8rem">—</span>
            </td>

            <!-- Notificateurs -->
            <td style="text-align: center">
              <span
                class="cs-notif-count"
                :class="{ 'cs-notif-zero': !c.notificateurs_count }"
              >
                {{ c.notificateurs_count }}
              </span>
            </td>

            <!-- Actions -->
            <td>
              <div class="cs-actions">
                <button
                  class="cs-action-btn cs-btn-view"
                  title="Voir les détails"
                  @click.stop="openDetail(c)"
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
                  class="cs-action-btn cs-btn-edit"
                  title="Modifier"
                  @click.stop="openEdit(c)"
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
                  class="cs-action-btn cs-btn-delete"
                  title="Supprimer"
                  @click.stop="openDelete(c)"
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
      <div v-else class="cs-empty">
        <div class="cs-empty-icon">🏥</div>
        <div class="cs-empty-title">Aucun centre de santé trouvé</div>
        <div class="cs-empty-sub">
          {{ hasFilters ? "Modifiez vos filtres ou créez" : "Créez" }} le
          premier centre.
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="meta && meta.last_page > 1" class="cs-pagination">
        <div class="cs-pagination-info">
          {{ meta.from }}–{{ meta.to }} sur {{ meta.total }} centres
        </div>
        <div class="cs-pagination-btns">
          <button
            class="cs-page-btn"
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
            class="cs-page-btn"
            :class="{ active: p === meta.current_page }"
            @click="goPage(p)"
          >
            {{ p }}
          </button>
          <button
            class="cs-page-btn"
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
    <Transition name="cs-drawer-fade">
      <div
        v-if="drawerOpen"
        class="cs-drawer-overlay"
        @click.self="closeDrawer"
      >
        <Transition name="cs-drawer-slide">
          <div v-if="drawerOpen" class="cs-drawer">
            <div class="cs-drawer-header">
              <div>
                <div class="cs-drawer-title">
                  {{
                    editMode ? "Modifier le centre" : "Nouveau centre de santé"
                  }}
                </div>
                <div class="cs-drawer-sub">
                  {{
                    editMode
                      ? editTarget?.nom
                      : "Établissement de santé déclarant"
                  }}
                </div>
              </div>
              <button class="cs-drawer-close" @click="closeDrawer">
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

            <div class="cs-drawer-body">
              <!-- Section infos générales -->
              <div class="cs-form-section">
                <div class="cs-section-title">Informations générales</div>

                <div class="cs-form-row full">
                  <div class="cs-form-group">
                    <label class="cs-label"
                      >Nom du centre <span class="req">*</span></label
                    >
                    <input
                      v-model="form.nom"
                      class="cs-input"
                      :class="{ 'is-error': formErrors.nom }"
                      placeholder="Centre de Santé de Référence de Mfilou"
                    />
                    <FieldError :msg="formErrors.nom?.[0]" />
                  </div>
                </div>

                <div class="cs-form-row">
                  <div class="cs-form-group">
                    <label class="cs-label"
                      >Type de centre <span class="req">*</span></label
                    >
                    <select
                      v-model="form.type_centre"
                      class="cs-select-field"
                      :class="{ 'is-error': formErrors.type_centre }"
                    >
                      <option value="">— Sélectionner —</option>
                      <option
                        v-for="t in typesCentre"
                        :key="t.value"
                        :value="t.value"
                      >
                        {{ t.label }}
                      </option>
                    </select>
                    <FieldError :msg="formErrors.type_centre?.[0]" />
                  </div>
                  <div class="cs-form-group">
                    <label class="cs-label">Ville / Quartier</label>
                    <input
                      v-model="form.ville"
                      class="cs-input"
                      placeholder="Mfilou"
                    />
                  </div>
                </div>

                <div class="cs-form-row full">
                  <div class="cs-form-group">
                    <label class="cs-label">Téléphone</label>
                    <input
                      v-model="form.telephone"
                      class="cs-input"
                      type="tel"
                      placeholder="+242 05 556 22 00"
                      @focus="onPhoneFocus"
                      @blur="form.telephone = cleanPhone(form.telephone)"
                    />
                  </div>
                </div>
              </div>

              <!-- Section localisation géographique -->
              <div class="cs-form-section">
                <div class="cs-section-title">
                  Localisation géographique <span class="req">*</span>
                </div>

                <!-- Tabs mode localisation -->
                <div class="cs-loc-mode-tabs">
                  <button
                    class="cs-loc-tab"
                    :class="{ active: locMode === 'district' }"
                    @click.prevent="setLocMode('district')"
                  >
                    🌿 District
                  </button>
                  <button
                    class="cs-loc-tab"
                    :class="{ active: locMode === 'commune' }"
                    @click.prevent="setLocMode('commune')"
                  >
                    🏙️ Commune
                  </button>
                  <button
                    class="cs-loc-tab"
                    :class="{ active: locMode === 'arrondissement' }"
                    @click.prevent="setLocMode('arrondissement')"
                  >
                    🏘️ Arrondissement
                  </button>
                </div>

                <!-- Mode DISTRICT -->
                <div v-if="locMode === 'district'" class="cs-form-row">
                  <div class="cs-form-group">
                    <label class="cs-label"
                      >Département <span class="req">*</span></label
                    >
                    <select
                      v-model="selectedDeptDistrict"
                      class="cs-select-field"
                      @change="form.district_id = null"
                    >
                      <option :value="null">— Sélectionner —</option>
                      <option
                        v-for="d in departements"
                        :key="d.id"
                        :value="d.id"
                      >
                        {{ d.nom }}
                      </option>
                    </select>
                  </div>
                  <div class="cs-form-group">
                    <label class="cs-label"
                      >District <span class="req">*</span></label
                    >
                    <select
                      v-model="form.district_id"
                      class="cs-select-field"
                      :class="{ 'is-error': formErrors.localisation }"
                      :disabled="!selectedDeptDistrict"
                    >
                      <option :value="null">— Sélectionner —</option>
                      <option
                        v-for="d in filteredDistricts"
                        :key="d.id"
                        :value="d.id"
                      >
                        {{ d.nom }}
                      </option>
                    </select>
                    <FieldError
                      :msg="
                        formErrors.localisation?.[0] ??
                        formErrors.district_id?.[0]
                      "
                    />
                  </div>
                </div>

                <!-- Mode COMMUNE -->
                <div v-else-if="locMode === 'commune'" class="cs-form-row">
                  <div class="cs-form-group">
                    <label class="cs-label"
                      >Département <span class="req">*</span></label
                    >
                    <select
                      v-model="selectedDeptCommune"
                      class="cs-select-field"
                      @change="form.commune_id = null"
                    >
                      <option :value="null">— Sélectionner —</option>
                      <option
                        v-for="d in departements"
                        :key="d.id"
                        :value="d.id"
                      >
                        {{ d.nom }}
                      </option>
                    </select>
                  </div>
                  <div class="cs-form-group">
                    <label class="cs-label"
                      >Commune <span class="req">*</span></label
                    >
                    <select
                      v-model="form.commune_id"
                      class="cs-select-field"
                      :class="{ 'is-error': formErrors.localisation }"
                      :disabled="!selectedDeptCommune"
                    >
                      <option :value="null">— Sélectionner —</option>
                      <option
                        v-for="c in filteredCommunes"
                        :key="c.id"
                        :value="c.id"
                      >
                        {{ c.nom }}
                      </option>
                    </select>
                    <FieldError
                      :msg="
                        formErrors.localisation?.[0] ??
                        formErrors.commune_id?.[0]
                      "
                    />
                  </div>
                </div>

                <!-- Mode ARRONDISSEMENT -->
                <div v-else-if="locMode === 'arrondissement'">
                  <div class="cs-form-row">
                    <div class="cs-form-group">
                      <label class="cs-label"
                        >Commune <span class="req">*</span></label
                      >
                      <select
                        v-model="selectedCommuneArr"
                        class="cs-select-field"
                        @change="form.arrondissement_id = null"
                      >
                        <option :value="null">— Sélectionner —</option>
                        <option
                          v-for="c in communesAvecArr"
                          :key="c.id"
                          :value="c.id"
                        >
                          {{ c.nom }}
                        </option>
                      </select>
                      <div class="cs-hint">
                        Brazzaville ou Pointe-Noire principalement
                      </div>
                    </div>
                    <div class="cs-form-group">
                      <label class="cs-label"
                        >Arrondissement <span class="req">*</span></label
                      >
                      <select
                        v-model="form.arrondissement_id"
                        class="cs-select-field"
                        :class="{ 'is-error': formErrors.localisation }"
                        :disabled="!selectedCommuneArr"
                      >
                        <option :value="null">— Sélectionner —</option>
                        <option
                          v-for="a in filteredArrondissements"
                          :key="a.id"
                          :value="a.id"
                        >
                          {{ a.numero ? `${a.numero}. ` : "" }}{{ a.nom }}
                        </option>
                      </select>
                      <FieldError
                        :msg="
                          formErrors.localisation?.[0] ??
                          formErrors.arrondissement_id?.[0]
                        "
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <!-- /body -->

            <div class="cs-drawer-footer">
              <button class="cs-btn-cancel" @click="closeDrawer">
                Annuler
              </button>
              <button
                class="cs-btn-submit"
                :disabled="submitting"
                @click="submitForm"
              >
                <svg
                  v-if="submitting"
                  class="cs-spin"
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
                      : "Créer le centre"
                }}
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>

    <!-- ══════════════ DRAWER DÉTAIL ══════════════ -->
    <Transition name="cs-drawer-fade">
      <div
        v-if="detailOpen"
        class="cs-drawer-overlay"
        @click.self="detailOpen = false"
      >
        <Transition name="cs-drawer-slide">
          <div v-if="detailOpen" class="cs-drawer">
            <div class="cs-drawer-header">
              <div>
                <div class="cs-drawer-title">Fiche centre de santé</div>
                <div class="cs-drawer-sub">Informations complètes</div>
              </div>
              <div style="display: flex; gap: 8px">
                <button
                  class="cs-action-btn cs-btn-edit"
                  style="width: 32px; height: 32px"
                  title="Modifier"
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
                <button class="cs-drawer-close" @click="detailOpen = false">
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

            <div class="cs-drawer-body" v-if="detailItem">
              <!-- Hero -->
              <div class="cs-detail-hero">
                <div class="cs-detail-hero-name">{{ detailItem.nom }}</div>
                <div class="cs-detail-hero-loc">
                  📍 {{ detailItem.localisation }}
                </div>
                <div class="cs-detail-hero-badges">
                  <span
                    class="cs-type-badge"
                    :class="`cs-type-${detailItem.type_centre}`"
                  >
                    {{ detailItem.type_centre_label }}
                  </span>
                  <span
                    style="
                      display: inline-flex;
                      align-items: center;
                      gap: 5px;
                      padding: 3px 10px;
                      border-radius: 99px;
                      font-size: 0.71rem;
                      font-weight: 600;
                      background: rgba(255, 255, 255, 0.15);
                      color: #fff;
                    "
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      style="width: 11px; height: 11px"
                    >
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                    </svg>
                    {{ detailItem.notificateurs_count }} notificateur{{
                      detailItem.notificateurs_count !== 1 ? "s" : ""
                    }}
                  </span>
                </div>
              </div>

              <!-- Infos -->
              <div class="cs-detail-grid">
                <div>
                  <div class="cs-detail-field-label">Ville / Quartier</div>
                  <div class="cs-detail-field-value">
                    {{ detailItem.ville ?? "—" }}
                  </div>
                </div>
                <div>
                  <div class="cs-detail-field-label">Téléphone</div>
                  <div class="cs-detail-field-value">
                    {{ formatPhone(detailItem.telephone) }}
                  </div>
                </div>
                <div>
                  <div class="cs-detail-field-label">Enregistrement</div>
                  <div class="cs-detail-field-value">
                    {{ formatDate(detailItem.created_at) }}
                  </div>
                </div>
                <div>
                  <div class="cs-detail-field-label">Fiches soumises</div>
                  <div
                    class="cs-detail-field-value"
                    style="font-family: var(--font-stencil); font-size: 1.2rem"
                  >
                    Via notificateurs rattachés
                  </div>
                </div>
              </div>

              <!-- Notificateurs -->
              <div class="cs-section-sep">
                Notificateurs rattachés ({{
                  detailItem.notificateurs?.length ??
                  detailItem.notificateurs_count
                }})
              </div>
              <div
                v-if="loadingDetail"
                style="color: #94a3b8; font-size: 0.82rem"
              >
                Chargement…
              </div>
              <div
                v-else-if="!detailItem.notificateurs?.length"
                style="color: #94a3b8; font-size: 0.82rem; padding: 10px 0"
              >
                Aucun notificateur rattaché à ce centre.
              </div>
              <div v-else>
                <div
                  v-for="n in detailItem.notificateurs"
                  :key="n.id"
                  class="cs-notif-item"
                  @click="navigateTo('/notificateurs')"
                >
                  <div class="cs-notif-mini-avatar">
                    {{
                      `${n.prenom?.[0] ?? ""}${n.nom?.[0] ?? ""}`.toUpperCase()
                    }}
                  </div>
                  <div style="flex: 1; min-width: 0">
                    <div class="cs-notif-mini-name">{{ n.nom_complet }}</div>
                    <div class="cs-notif-mini-prof">
                      {{ n.profession_label }}
                    </div>
                  </div>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    style="
                      width: 13px;
                      height: 13px;
                      color: #cbd5e1;
                      flex-shrink: 0;
                    "
                  >
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </div>
              </div>
            </div>

            <div class="cs-drawer-footer">
              <button class="cs-btn-cancel" @click="detailOpen = false">
                Fermer
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>

    <!-- ══════════════ MODAL DELETE ══════════════ -->
    <Transition name="cs-modal-fade">
      <div
        v-if="deleteTarget"
        class="cs-modal-overlay"
        @click.self="deleteTarget = null"
      >
        <div class="cs-modal">
          <div class="cs-modal-icon">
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
          <h3 class="cs-modal-title">Confirmer la suppression</h3>
          <p class="cs-modal-desc">
            Vous êtes sur le point de supprimer
            <span class="cs-modal-name">{{ deleteTarget.nom }}</span
            >. Cette action est irréversible.
          </p>
          <div class="cs-modal-actions">
            <button class="cs-modal-cancel" @click="deleteTarget = null">
              Annuler
            </button>
            <button
              class="cs-modal-del"
              :disabled="deleting"
              @click="confirmDelete"
            >
              <svg
                v-if="deleting"
                class="cs-spin"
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
              {{ deleting ? "Suppression…" : "Supprimer définitivement" }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
definePageMeta({});

// ── Composant FieldError inline ───────────────────────────
const FieldError = defineComponent({
  props: { msg: String },
  setup: (p) => () =>
    p.msg
      ? h("div", { class: "cs-field-error" }, [
          h(
            "svg",
            {
              viewBox: "0 0 24 24",
              fill: "none",
              stroke: "currentColor",
              "stroke-width": "2",
              "stroke-linecap": "round",
              "stroke-linejoin": "round",
              style: "width:12px;height:12px;flex-shrink:0;",
            },
            [
              h("circle", { cx: "12", cy: "12", r: "10" }),
              h("line", { x1: "12", y1: "8", x2: "12", y2: "12" }),
              h("line", { x1: "12", y1: "16", x2: "12.01", y2: "16" }),
            ],
          ),
          p.msg,
        ])
      : null,
});

// ── Store & composables ───────────────────────────────────
const toast  = useToastStore();
const config = useRuntimeConfig();
const auth   = useAuthStore();
const { formatPhone, cleanPhone, onPhoneFocus } = usePhone();
const {
  items,
  meta,
  loading,
  error,
  enums,
  loadEnums,
  fetchAll,
  create,
  update,
  remove,
  fetchOne,
} = useCentresSante();

// ── Enums calculés ────────────────────────────────────────
const typesCentre = computed(() => enums.value?.types_centre ?? []);
const departements = computed(() => enums.value?.departements ?? []);
const districts = computed(() => enums.value?.districts ?? []);
const communes = computed(() => enums.value?.communes ?? []);
const arrondissements = computed(() => enums.value?.arrondissements ?? []);

const communesAvecArr = computed(() => {
  const idsAvecArr = new Set(arrondissements.value.map((a) => a.commune_id));
  return communes.value.filter((c) => idsAvecArr.has(c.id));
});

// ── Filtres ───────────────────────────────────────────────
const filters = reactive({
  recherche: "",
  type_centre: "",
  departement_id: "" as number | "",
  page: 1,
  par_page: 15,
});
const hasFilters = computed(
  () =>
    !!filters.recherche || !!filters.type_centre || !!filters.departement_id,
);

// ── Stats par type ────────────────────────────────────────
function countByType(type: string) {
  return items.value.filter((c) => c.type_centre === type).length;
}

// ── Tri ───────────────────────────────────────────────────
const sortField = ref("nom");
const sortDir = ref<"asc" | "desc">("asc");

const sortedItems = computed(() => {
  const arr = [...items.value];
  if (sortField.value === "notif") {
    arr.sort((a, b) =>
      sortDir.value === "asc"
        ? (a.notificateurs_count ?? 0) - (b.notificateurs_count ?? 0)
        : (b.notificateurs_count ?? 0) - (a.notificateurs_count ?? 0),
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

function toggleSort(f: string) {
  if (sortField.value === f)
    sortDir.value = sortDir.value === "asc" ? "desc" : "asc";
  else {
    sortField.value = f;
    sortDir.value = "asc";
  }
}

// ── Helpers localisation ──────────────────────────────────
function locPrimaire(c: any): string {
  if (c.arrondissement) return c.arrondissement.nom;
  if (c.commune) return c.commune.nom;
  if (c.district) return c.district.nom;
  return c.localisation?.split(",")[0] ?? "—";
}

function locDept(c: any): string {
  if (c.arrondissement?.commune) return c.arrondissement.commune.nom;
  if (c.commune?.departement) return c.commune.departement.nom;
  if (c.district?.departement) return c.district.departement.nom;
  return "";
}

function locType(c: any): string {
  if (c.arrondissement_id) return "Arrondissement";
  if (c.commune_id) return "Commune";
  if (c.district_id) return "District";
  return "";
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

// ── Formulaire ────────────────────────────────────────────
const drawerOpen = ref(false);
const editMode = ref(false);
const editTarget = ref<any>(null);
const submitting = ref(false);
const formErrors = ref<Record<string, string[]>>({});

// Mode localisation
const locMode = ref<"district" | "commune" | "arrondissement">("district");
const selectedDeptDistrict = ref<number | null>(null);
const selectedDeptCommune = ref<number | null>(null);
const selectedCommuneArr = ref<number | null>(null);

const filteredDistricts = computed(() =>
  selectedDeptDistrict.value
    ? districts.value.filter(
        (d) => d.departement_id === selectedDeptDistrict.value,
      )
    : [],
);
const filteredCommunes = computed(() =>
  selectedDeptCommune.value
    ? communes.value.filter(
        (c) => c.departement_id === selectedDeptCommune.value,
      )
    : [],
);
const filteredArrondissements = computed(() =>
  selectedCommuneArr.value
    ? arrondissements.value.filter(
        (a) => a.commune_id === selectedCommuneArr.value,
      )
    : [],
);

const emptyForm = () => ({
  nom: "",
  type_centre: "",
  ville: "",
  telephone: "",
  district_id: null as number | null,
  commune_id: null as number | null,
  arrondissement_id: null as number | null,
});
const form = reactive(emptyForm());

function setLocMode(mode: "district" | "commune" | "arrondissement") {
  locMode.value = mode;
  form.district_id = null;
  form.commune_id = null;
  form.arrondissement_id = null;
  selectedDeptDistrict.value = null;
  selectedDeptCommune.value = null;
  selectedCommuneArr.value = null;
}

// ── Export Excel ──────────────────────────────────────────
const exporting = ref(false);

async function exportExcel() {
  exporting.value = true;
  try {
    const ExcelJS = (await import('exceljs')).default;

    // Date du fichier
    const now      = new Date();
    const dd       = String(now.getDate()).padStart(2, '0');
    const mm       = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy     = now.getFullYear();
    const dateStr  = `${dd}/${mm}/${yyyy}`;
    const filename = `centres-sante_${dd}-${mm}-${yyyy}.xlsx`;

    // Récupère tous les centres
    const data = await $fetch<any>(`${config.public.apiBase}/centres-sante`, {
      headers: { Authorization: `Bearer ${auth.token}`, Accept: 'application/json' },
      params: { par_page: 1000 },
    });
    const centres = data.data ?? [];

    // ── Workbook ──────────────────────────────────────────
    const wb = new ExcelJS.Workbook();
    wb.creator  = 'MSP Congo — Les Vigilances';
    wb.created  = now;
    wb.modified = now;

    const ws = wb.addWorksheet('Centres de santé', {
      views: [{ state: 'frozen', ySplit: 2 }],
      pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1 },
    });

    ws.columns = [
      { key: 'nom',           width: 38 },
      { key: 'type',          width: 18 },
      { key: 'ville',         width: 20 },
      { key: 'telephone',     width: 22 },
      { key: 'district',      width: 24 },
      { key: 'departement',   width: 24 },
      { key: 'notificateurs', width: 16 },
    ];

    // ── Ligne 1 : Titre ───────────────────────────────────
    const titleRow = ws.addRow([
      'ÉTAT DES CENTRES DE SANTÉ — MSP Congo',
      '', '', '', '', '',
      `Généré le ${dateStr}`,
    ]);
    ws.mergeCells('A1:F1');
    titleRow.height = 34;

    const titleStyle = {
      fill:      { type: 'pattern' as const, pattern: 'solid' as const, fgColor: { argb: 'FF0F172A' } },
      font:      { bold: true, color: { argb: 'FFFFFFFF' }, size: 13, name: 'Calibri' },
      alignment: { vertical: 'middle' as const, horizontal: 'center' as const },
    };
    titleRow.getCell(1).fill      = titleStyle.fill;
    titleRow.getCell(1).font      = titleStyle.font;
    titleRow.getCell(1).alignment = titleStyle.alignment;

    // Cellule date (col G)
    const dateCell = titleRow.getCell(7);
    dateCell.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
    dateCell.font      = { italic: true, color: { argb: 'FF94A3B8' }, size: 9, name: 'Calibri' };
    dateCell.alignment = { vertical: 'middle', horizontal: 'right' };

    // ── Ligne 2 : En-têtes de colonnes ────────────────────
    const HEADERS = [
      'Nom du centre', 'Type', 'Ville', 'Téléphone',
      'District', 'Département', 'Notificateurs',
    ];
    const headerRow = ws.addRow(HEADERS);
    headerRow.height = 28;
    headerRow.eachCell((cell, col) => {
      cell.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF009A44' } };
      cell.font      = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10, name: 'Calibri' };
      cell.alignment = {
        vertical: 'middle',
        horizontal: col === 7 ? 'center' : 'left',
      };
      cell.border = {
        bottom: { style: 'medium', color: { argb: 'FF007A35' } },
      };
    });

    // ── Lignes de données ─────────────────────────────────
    centres.forEach((c: any, i: number) => {
      const even   = i % 2 === 0;
      const bgArgb = even ? 'FFFFFFFF' : 'FFF0FDF4';

      const tel = formatPhone(c.telephone);
      const row = ws.addRow([
        c.nom                              ?? '—',
        c.type_centre_label ?? c.type_centre ?? '—',
        c.ville                            ?? '—',
        tel !== '—' ? tel : '',
        c.district?.nom                    ?? '—',
        c.district?.departement?.nom       ?? '—',
        c.notificateurs_count              ?? 0,
      ]);
      row.height = 20;

      row.eachCell((cell, col) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } };
        cell.font = { size: 10, name: 'Calibri', color: { argb: 'FF334155' } };
        cell.alignment = {
          vertical: 'middle',
          horizontal: col === 7 ? 'center' : 'left',
        };
        cell.border = {
          bottom: { style: 'hair', color: { argb: 'FFE2E8F0' } },
          right:  { style: 'hair', color: { argb: 'FFE2E8F0' } },
        };
      });

      // Colonne Notificateurs : vert si > 0, gris sinon
      const notifCell = row.getCell(7);
      const count     = c.notificateurs_count ?? 0;
      notifCell.font  = {
        bold:  count > 0,
        size:  10,
        name:  'Calibri',
        color: { argb: count > 0 ? 'FF009A44' : 'FF94A3B8' },
      };
    });

    // ── Ligne de total ────────────────────────────────────
    const totalRow = ws.addRow([
      `Total : ${centres.length} centre(s)`,
      '', '', '', '', '', '',
    ]);
    ws.mergeCells(`A${totalRow.number}:G${totalRow.number}`);
    totalRow.height = 22;
    const totalCell = totalRow.getCell(1);
    totalCell.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
    totalCell.font      = { bold: true, italic: true, size: 9, name: 'Calibri', color: { argb: 'FF64748B' } };
    totalCell.alignment = { vertical: 'middle', horizontal: 'right' };
    totalCell.border    = { top: { style: 'thin', color: { argb: 'FFE2E8F0' } } };

    // ── Téléchargement ────────────────────────────────────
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

    toast.success(`${centres.length} centre(s) exporté(s).`, 'Export réussi ✓');
  } catch (e) {
    console.error(e);
    toast.error('Impossible de générer le fichier Excel.', 'Erreur export');
  } finally {
    exporting.value = false;
  }
}

function openCreate() {
  editMode.value = false;
  editTarget.value = null;
  Object.assign(form, emptyForm());
  formErrors.value = {};
  locMode.value = "district";
  selectedDeptDistrict.value = null;
  selectedDeptCommune.value = null;
  selectedCommuneArr.value = null;
  drawerOpen.value = true;
}

function openEdit(c: any) {
  editMode.value = true;
  editTarget.value = c;
  Object.assign(form, {
    nom: c.nom,
    type_centre: c.type_centre,
    ville: c.ville ?? "",
    telephone: cleanPhone(c.telephone ?? ""),
    district_id: c.district_id ?? null,
    commune_id: c.commune_id ?? null,
    arrondissement_id: c.arrondissement_id ?? null,
  });
  formErrors.value = {};

  // Déterminer le mode de localisation
  if (c.arrondissement_id) {
    locMode.value = "arrondissement";
    const arr = arrondissements.value.find((a) => a.id === c.arrondissement_id);
    selectedCommuneArr.value = arr?.commune_id ?? null;
  } else if (c.commune_id) {
    locMode.value = "commune";
    const com = communes.value.find((co) => co.id === c.commune_id);
    selectedDeptCommune.value = com?.departement_id ?? null;
  } else {
    locMode.value = "district";
    const dist = districts.value.find((d) => d.id === c.district_id);
    selectedDeptDistrict.value = dist?.departement_id ?? null;
  }

  drawerOpen.value = true;
}

function closeDrawer() {
  drawerOpen.value = false;
  formErrors.value = {};
}

async function submitForm() {
  submitting.value = true;
  formErrors.value = {};

  // Construire le payload propre selon le mode
  const base: any = {
    nom: form.nom,
    type_centre: form.type_centre,
  };
  if (form.ville) base.ville = form.ville;
  if (form.telephone) base.telephone = form.telephone;

  // Une seule FK de localisation selon le mode actif
  if (locMode.value === "district" && form.district_id)
    base.district_id = form.district_id;
  if (locMode.value === "commune" && form.commune_id)
    base.commune_id = form.commune_id;
  if (locMode.value === "arrondissement" && form.arrondissement_id)
    base.arrondissement_id = form.arrondissement_id;

  const result = editMode.value
    ? await update(editTarget.value.id, base)
    : await create(base);

  submitting.value = false;

  if (result.ok) {
    toast.success(
      editMode.value
        ? `« ${form.nom} » a été mis à jour.`
        : `« ${form.nom} » a été créé.`,
      editMode.value ? "Modification réussie ✓" : "Centre créé ✓",
    );
    drawerOpen.value = false;
    await fetchAll(buildParams());
  } else {
    formErrors.value = result.errors ?? {};
    const nb = Object.keys(formErrors.value).length;
    toast.error(
      nb > 0
        ? `${nb} champ${nb > 1 ? "s" : ""} invalide${nb > 1 ? "s" : ""} — veuillez corriger.`
        : "Une erreur est survenue.",
      "Erreur de validation",
    );
  }
}

// ── Détail ────────────────────────────────────────────────
const detailOpen = ref(false);
const detailItem = ref<any>(null);
const loadingDetail = ref(false);

async function openDetail(c: any) {
  detailItem.value = { ...c, notificateurs: [] };
  detailOpen.value = true;
  loadingDetail.value = true;

  const full = await fetchOne(c.id);
  if (full) Object.assign(detailItem.value, full);
  loadingDetail.value = false;
}

// ── Suppression ───────────────────────────────────────────
const deleteTarget = ref<any>(null);
const deleting = ref(false);

function openDelete(c: any) {
  deleteTarget.value = c;
}

async function confirmDelete() {
  if (!deleteTarget.value) return;
  const nom = deleteTarget.value.nom;
  const id = deleteTarget.value.id;
  deleting.value = true;

  const result = await remove(id);

  deleting.value = false;
  deleteTarget.value = null; // fermer le modal immédiatement

  if (result.ok) {
    toast.success(
      `« ${nom} » a été supprimé définitivement.`,
      "Suppression réussie",
    );
    await fetchAll(buildParams());
  } else {
    toast.error(result.message ?? "Suppression impossible.", "Erreur");
  }
}

// ── Pagination ────────────────────────────────────────────
const pageNumbers = computed(() => {
  if (!meta.value) return [];
  const pages: number[] = [];
  const curr = meta.value.current_page,
    total = meta.value.last_page;
  for (let i = Math.max(1, curr - 2); i <= Math.min(total, curr + 2); i++)
    pages.push(i);
  return pages;
});

function goPage(p: number) {
  filters.page = p;
  fetchAll(buildParams());
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function applyFilters() {
  filters.page = 1;
  fetchAll(buildParams());
}
function resetFilters() {
  filters.recherche = "";
  filters.type_centre = "";
  filters.departement_id = "";
  filters.page = 1;
  fetchAll(buildParams());
}

let debounce: ReturnType<typeof setTimeout>;
function onSearch() {
  clearTimeout(debounce);
  debounce = setTimeout(applyFilters, 380);
}

function buildParams() {
  return {
    recherche: filters.recherche || undefined,
    type_centre: filters.type_centre || undefined,
    departement_id: filters.departement_id || undefined,
    page: filters.page,
    par_page: filters.par_page,
  };
}

// ── Init ──────────────────────────────────────────────────
onMounted(async () => {
  await loadEnums();
  await fetchAll(buildParams());
});
</script>

<style>
@import "../assets/css/centres-sante.css";
</style>

<style scoped>
.cs-drawer-fade-enter-active,
.cs-drawer-fade-leave-active {
  transition: opacity 0.22s ease;
}
.cs-drawer-fade-enter-from,
.cs-drawer-fade-leave-to {
  opacity: 0;
}
.cs-drawer-slide-enter-active {
  transition: transform 0.28s cubic-bezier(0.4, 0, 0.2, 1);
}
.cs-drawer-slide-leave-active {
  transition: transform 0.22s ease;
}
.cs-drawer-slide-enter-from,
.cs-drawer-slide-leave-to {
  transform: translateX(100%);
}
.cs-modal-fade-enter-active,
.cs-modal-fade-leave-active {
  transition: opacity 0.2s ease;
}
.cs-modal-fade-enter-from,
.cs-modal-fade-leave-to {
  opacity: 0;
}
</style>
