<template>
  <div class="ff-page">
    <!-- ══════ EN-TÊTE STICKY ══════ -->
    <div class="ff-page-header">
      <div class="ff-page-header-inner">
        <div class="ff-page-header-left">
          <NuxtLink to="/fiches" class="ff-back-btn">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Retour
          </NuxtLink>
          <div>
            <h1 class="ff-page-title">Nouvelle fiche de notification</h1>
            <p class="ff-page-sub">
              Étape {{ currentStep }} sur {{ STEPS.length }} · Enregistrement en
              brouillon
            </p>
          </div>
        </div>
      </div>

      <!-- Indicateur d'étapes -->
      <div class="fi-steps">
        <div
          v-for="s in STEPS"
          :key="s.id"
          class="fi-step"
          :class="{
            active: currentStep === s.id,
            done: currentStep > s.id,
            error: hasStepError(s.id),
          }"
          @click="currentStep = s.id"
        >
          <div class="fi-step-num">
            <svg
              v-if="currentStep > s.id && !hasStepError(s.id)"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
              width="10"
              height="10"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <template v-else>{{ s.id }}</template>
          </div>
          <div class="fi-step-label">{{ s.label }}</div>
        </div>
      </div>
    </div>

    <!-- ══════ CORPS ══════ -->
    <div class="ff-body">
      <!-- ──────── ÉTAPE 1 — PATIENT ──────── -->
      <template v-if="currentStep === 1">
        <!-- ── GPS ── -->
        <div class="fi-gps-block">
          <div class="fi-gps-header">
            <div class="fi-gps-header-left">
              <div class="fi-gps-icon">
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
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                  <path
                    d="M12 2a10 10 0 0 1 0 20A10 10 0 0 1 12 2z"
                    stroke="none"
                    fill="none"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="3"
                    fill="currentColor"
                    stroke="none"
                  />
                  <line x1="12" y1="2" x2="12" y2="6" />
                  <line x1="12" y1="18" x2="12" y2="22" />
                  <line x1="2" y1="12" x2="6" y2="12" />
                  <line x1="18" y1="12" x2="22" y2="12" />
                </svg>
              </div>
              <div>
                <div class="fi-gps-title">
                  Coordonnées GPS du lieu de déclaration
                </div>
                <div class="fi-gps-sub">
                  Optionnel — permet de localiser la déclaration sur la carte
                </div>
              </div>
            </div>
            <div class="fi-gps-actions">
              <button
                v-if="gpsStatus !== 'done'"
                type="button"
                class="fi-gps-btn"
                :disabled="gpsStatus === 'loading'"
                @click="captureGps"
              >
                <svg
                  v-if="gpsStatus === 'loading'"
                  class="fi-gps-spin"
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
                  width="14"
                  height="14"
                >
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                  <path
                    d="M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12"
                  />
                </svg>
                {{ gpsStatus === "loading" ? "Localisation…" : "Localiser" }}
              </button>
              <button
                v-if="gpsStatus === 'done'"
                type="button"
                class="fi-gps-btn fi-gps-btn-reset"
                @click="clearGps"
              >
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
                  <polyline points="1 4 1 10 7 10" />
                  <path d="M3.51 15a9 9 0 1 0 .49-3" />
                </svg>
                Réinitialiser
              </button>
            </div>
          </div>

          <!-- Résultat -->
          <div
            v-if="gpsStatus === 'done' && form.latitude !== null"
            class="fi-gps-result"
          >
            <div class="fi-gps-coords-grid">
              <div class="fi-gps-coord">
                <div class="fi-gps-coord-label">Latitude</div>
                <div class="fi-gps-coord-value">
                  {{ form.latitude.toFixed(6) }}°
                </div>
              </div>
              <div class="fi-gps-coord">
                <div class="fi-gps-coord-label">Longitude</div>
                <div class="fi-gps-coord-value">
                  {{ form.longitude?.toFixed(6) }}°
                </div>
              </div>
              <div class="fi-gps-coord">
                <div class="fi-gps-coord-label">Précision</div>
                <div class="fi-gps-coord-value">± {{ gpsAccuracy }} m</div>
              </div>
            </div>
            <a
              :href="`https://www.google.com/maps?q=${form.latitude},${form.longitude}`"
              target="_blank"
              rel="noopener noreferrer"
              class="fi-gps-maps-link"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                width="13"
                height="13"
              >
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              Voir sur Google Maps
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                width="11"
                height="11"
              >
                <path
                  d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
                />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
            </a>
          </div>

          <!-- Erreur -->
          <div v-if="gpsStatus === 'error'" class="fi-gps-error">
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
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {{ gpsError }}
          </div>
        </div>

        <div class="fi-section">
          <div class="fi-section-title">Bloc A — Identification du patient</div>
          <div class="fi-form-row" style="margin-bottom: 16px">
            <div class="fi-form-group">
              <label class="fi-label">Initiale nom</label>
              <input
                v-model="form.patient_initiale_nom"
                class="fi-input"
                :class="{ 'is-error': formErrors.patient_initiale_nom }"
                placeholder="M"
                maxlength="1"
                style="text-transform: uppercase"
              />
              <div class="fi-hint">Première lettre du nom de famille</div>
              <div
                v-if="formErrors.patient_initiale_nom"
                class="fi-field-error"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                </svg>
                {{ formErrors.patient_initiale_nom[0] }}
              </div>
            </div>
            <div class="fi-form-group">
              <label class="fi-label">Initiale prénom</label>
              <input
                v-model="form.patient_initiale_prenom"
                class="fi-input"
                :class="{ 'is-error': formErrors.patient_initiale_prenom }"
                placeholder="J"
                maxlength="1"
                style="text-transform: uppercase"
              />
              <div class="fi-hint">Première lettre du prénom</div>
            </div>
          </div>
          <div class="fi-form-group" style="margin-bottom: 16px">
            <label class="fi-label">Sexe <span class="req">*</span></label>
            <div class="fi-sexe-choice">
              <button
                class="fi-sexe-btn"
                :class="{ 'active-M': form.patient_sexe === 'M' }"
                @click="onSexeChange('M')"
              >
                ♂ Masculin
              </button>
              <button
                class="fi-sexe-btn"
                :class="{ 'active-F': form.patient_sexe === 'F' }"
                @click="onSexeChange('F')"
              >
                ♀ Féminin
              </button>
            </div>
            <div v-if="formErrors.patient_sexe" class="fi-field-error">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
              </svg>
              {{ formErrors.patient_sexe[0] }}
            </div>
          </div>
          <div class="fi-form-row three" style="margin-bottom: 14px">
            <div class="fi-form-group" style="grid-column: span 2">
              <label class="fi-label">Âge</label>
              <input
                v-model="form.patient_age"
                type="number"
                class="fi-input"
                min="0"
                max="120"
                placeholder="25"
              />
            </div>
            <div class="fi-form-group">
              <label class="fi-label">Unité <span class="req">*</span></label>
              <select v-model="form.patient_age_unite" class="fi-select-field">
                <option value="jours">Jours</option>
                <option value="mois">Mois</option>
                <option value="ans">Ans</option>
              </select>
            </div>
          </div>
          <div v-if="form.patient_sexe === 'F'" style="margin-bottom: 16px">
            <div
              class="fi-conduite-card"
              :class="{ active: form.patient_grossesse }"
              style="max-width: 300px"
              @click="
                form.patient_grossesse = !form.patient_grossesse;
                if (!form.patient_grossesse)
                  form.patient_age_gestationnel_sa = '';
              "
            >
              <div class="fi-conduite-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="12" cy="8" r="5" />
                  <path d="M12 13v9" />
                  <path d="M9 19l3 2 3-2" />
                </svg>
              </div>
              <div class="fi-conduite-text">Patiente enceinte</div>
            </div>
            <Transition name="fi-modal-fade">
              <div
                v-if="form.patient_grossesse"
                class="fi-form-group"
                style="margin-top: 10px; max-width: 200px"
              >
                <label class="fi-label"
                  >Âge gestationnel (SA) <span class="req">*</span></label
                >
                <input
                  v-model="form.patient_age_gestationnel_sa"
                  type="number"
                  class="fi-input"
                  :class="{
                    'is-error': formErrors.patient_age_gestationnel_sa,
                  }"
                  min="1"
                  max="42"
                  placeholder="28"
                />
                <div class="fi-hint">Semaines d'aménorrhée (1–42)</div>
                <div
                  v-if="formErrors.patient_age_gestationnel_sa"
                  class="fi-field-error"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                  </svg>
                  {{ formErrors.patient_age_gestationnel_sa[0] }}
                </div>
              </div>
            </Transition>
          </div>
          <div class="fi-form-row">
            <div class="fi-form-group">
              <label class="fi-label">Localité</label>
              <input
                v-model="form.patient_localite"
                class="fi-input"
                placeholder="Brazzaville, Poto-Poto"
              />
            </div>
            <div class="fi-form-group">
              <label class="fi-label">Téléphone</label>
              <input
                v-model="form.patient_telephone"
                class="fi-input"
                type="tel"
                placeholder="+242 05 556 22 00"
                @focus="onPhoneFocus"
                @blur="form.patient_telephone = cleanPhone(form.patient_telephone)"
              />
            </div>
          </div>
          <div class="fi-form-row full">
            <div class="fi-form-group">
              <label class="fi-label">Antécédents médicaux</label>
              <textarea
                v-model="form.patient_antecedents"
                class="fi-textarea"
                placeholder="Antécédents médicaux, allergies connues, facteurs associés…"
              />
            </div>
          </div>
        </div>
      </template>

      <!-- ──────── ÉTAPE 2 — ÉVÉNEMENT ──────── -->
      <template v-if="currentStep === 2">
        <div class="fi-section">
          <div class="fi-section-title">
            Bloc B — Description de l'événement indésirable
          </div>
          <div class="fi-form-row full" style="margin-bottom: 14px">
            <div class="fi-form-group">
              <label class="fi-label">Libellé de l'événement</label>
              <input
                v-model="form.evenement_libelle"
                class="fi-input"
                :class="{ 'is-error': formErrors.evenement_libelle }"
                placeholder="Ex: Choc anaphylactique après administration d'amoxicilline"
                maxlength="300"
              />
              <div class="fi-hint">Description courte (max 300 caractères)</div>
            </div>
          </div>
          <div class="fi-form-row full" style="margin-bottom: 14px">
            <div class="fi-form-group">
              <label class="fi-label">Description clinique complète</label>
              <textarea
                v-model="form.evenement_description"
                class="fi-textarea"
                style="min-height: 100px"
                placeholder="Description clinique et paraclinique détaillée de l'événement indésirable…"
              />
            </div>
          </div>
          <div class="fi-form-row three" style="margin-bottom: 14px">
            <div class="fi-form-group" style="grid-column: span 2">
              <label class="fi-label">Date d'apparition</label>
              <input
                v-model="form.evenement_date_apparition"
                type="date"
                class="fi-input"
                :class="{ 'is-error': formErrors.evenement_date_apparition }"
                :max="today"
              />
              <div
                v-if="formErrors.evenement_date_apparition"
                class="fi-field-error"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                </svg>
                {{ formErrors.evenement_date_apparition[0] }}
              </div>
            </div>
            <div class="fi-form-group">
              <label class="fi-label">Délai d'apparition</label>
              <input
                v-model="form.evenement_delai_valeur"
                type="number"
                class="fi-input"
                min="1"
                placeholder="3"
              />
            </div>
          </div>
          <div
            v-if="form.evenement_delai_valeur"
            class="fi-form-row full"
            style="margin-bottom: 14px"
          >
            <div class="fi-form-group" style="max-width: 200px">
              <label class="fi-label"
                >Unité du délai <span class="req">*</span></label
              >
              <select
                v-model="form.evenement_delai_unite"
                class="fi-select-field"
                :class="{ 'is-error': formErrors.evenement_delai_unite }"
              >
                <option value="">— Sélectionner —</option>
                <option value="heures">Heures</option>
                <option value="jours">Jours</option>
                <option value="mois">Mois</option>
              </select>
              <div
                v-if="formErrors.evenement_delai_unite"
                class="fi-field-error"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                </svg>
                {{ formErrors.evenement_delai_unite[0] }}
              </div>
            </div>
          </div>
          <div class="fi-form-row full">
            <div class="fi-form-group">
              <label class="fi-label">Diagnostics différentiels exclus</label>
              <textarea
                v-model="form.diagnostics_differentiels"
                class="fi-textarea"
                placeholder="Diagnostics différentiels exclus avec arguments cliniques…"
              />
            </div>
          </div>
        </div>
      </template>

      <!-- ──────── ÉTAPE 3 — CONDUITE & ÉVALUATION ──────── -->
      <template v-if="currentStep === 3">
        <div class="fi-section">
          <div class="fi-section-title">
            Bloc C — Conduite adoptée <span class="tag">obligatoire</span>
          </div>
          <div class="fi-conduite-grid">
            <label class="fi-conduite-card" :class="{ active: conduiteSelectionnee === 'arret_produit' }">
              <input type="radio" name="conduite_nouvelle" value="arret_produit" v-model="conduiteSelectionnee" class="fi-conduite-check" />
              <div class="fi-conduite-icon stop">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10" /><line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                </svg>
              </div>
              <div class="fi-conduite-text">Arrêt du produit</div>
            </label>
            <label class="fi-conduite-card" :class="{ active: conduiteSelectionnee === 'reduction_dose' }">
              <input type="radio" name="conduite_nouvelle" value="reduction_dose" v-model="conduiteSelectionnee" class="fi-conduite-check" />
              <div class="fi-conduite-icon reduce">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                </svg>
              </div>
              <div class="fi-conduite-text">Réduction de dose</div>
            </label>
            <label class="fi-conduite-card" :class="{ active: conduiteSelectionnee === 'traitement_correcteur' }">
              <input type="radio" name="conduite_nouvelle" value="traitement_correcteur" v-model="conduiteSelectionnee" class="fi-conduite-check" />
              <div class="fi-conduite-icon treat">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
              </div>
              <div class="fi-conduite-text">Traitement correcteur</div>
            </label>
            <label class="fi-conduite-card" :class="{ active: conduiteSelectionnee === 'hospitalisation' }">
              <input type="radio" name="conduite_nouvelle" value="hospitalisation" v-model="conduiteSelectionnee" class="fi-conduite-check" />
              <div class="fi-conduite-icon hospit">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </div>
              <div class="fi-conduite-text">Hospitalisation</div>
            </label>
            <label class="fi-conduite-card" :class="{ active: conduiteSelectionnee === 'prolongation_hospit' }" style="grid-column: span 2">
              <input type="radio" name="conduite_nouvelle" value="prolongation_hospit" v-model="conduiteSelectionnee" class="fi-conduite-check" />
              <div class="fi-conduite-icon prolong">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M12 8v8m-4-4h8" />
                </svg>
              </div>
              <div class="fi-conduite-text">Prolongation d'hospitalisation</div>
            </label>
          </div>
          <Transition name="fi-modal-fade">
            <div
              v-if="form.conduite_traitement_correcteur"
              class="fi-form-group"
              style="margin-top: 12px"
            >
              <label class="fi-label"
                >Détail du traitement correcteur
                <span class="req">*</span></label
              >
              <textarea
                v-model="form.conduite_traitement_detail"
                class="fi-textarea"
                :class="{ 'is-error': formErrors.conduite_traitement_detail }"
                placeholder="Médicament, dose, durée du traitement correcteur…"
              />
              <div
                v-if="formErrors.conduite_traitement_detail"
                class="fi-field-error"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                </svg>
                {{ formErrors.conduite_traitement_detail[0] }}
              </div>
            </div>
          </Transition>
        </div>
        <div class="fi-section">
          <div class="fi-section-title">Bloc D — Évaluation / Évolution</div>
          <div class="fi-form-row">
            <div class="fi-form-group">
              <label class="fi-label">Date d'évaluation</label>
              <input
                v-model="form.evaluation_date"
                type="date"
                class="fi-input"
                :class="{ 'is-error': formErrors.evaluation_date }"
                :max="today"
                :min="form.evenement_date_apparition || undefined"
              />
              <div class="fi-hint">
                Doit être ≥ à la date d'apparition de l'événement
              </div>
              <div v-if="formErrors.evaluation_date" class="fi-field-error">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                </svg>
                {{ formErrors.evaluation_date[0] }}
              </div>
            </div>
            <div class="fi-form-group">
              <label class="fi-label">Évolution (outcome)</label>
              <select v-model="form.evaluation_outcome" class="fi-select-field">
                <option value="">— Non renseigné —</option>
                <option value="gueri">Guéri</option>
                <option value="gueri_avec_sequelles">
                  Guéri avec séquelles
                </option>
                <option value="guerison_en_cours">Guérison en cours</option>
                <option value="aggravation">Aggravation</option>
                <option value="decede">Décédé</option>
                <option value="inconnu">Inconnu</option>
              </select>
            </div>
          </div>
          <div
            v-if="
              form.evaluation_outcome &&
              ['decede', 'gueri_avec_sequelles', 'aggravation'].includes(
                form.evaluation_outcome,
              )
            "
            class="fi-imputa-result"
            style="
              background: #fef2f2;
              border: 1px solid #fecaca;
              color: #b91c1c;
            "
          >
            ⚠ Ce cas sera classifié comme <strong>grave</strong> (ICH E2A)
          </div>
        </div>
      </template>

      <!-- ──────── ÉTAPE 4 — CONTEXTE & IMPUTABILITÉ ──────── -->
      <template v-if="currentStep === 4">
        <div class="fi-section">
          <div class="fi-section-title">Bloc E — Contexte de prescription</div>
          <div class="fi-form-row">
            <div class="fi-form-group">
              <label class="fi-label">Type de prescription</label>
              <select v-model="form.type_prescription" class="fi-select-field">
                <option value="">— Non renseigné —</option>
                <option value="prescription_medicale">
                  Prescription médicale
                </option>
                <option value="automedication">Automédication</option>
                <option value="erreur_medicamenteuse">
                  Erreur médicamenteuse
                </option>
                <option value="produit_defectueux">Produit défectueux</option>
              </select>
            </div>
            <div class="fi-form-group">
              <label class="fi-label">Type de centre de santé</label>
              <select v-model="form.type_centre" class="fi-select-field">
                <option value="">— Non renseigné —</option>
                <option value="public">Centre public</option>
                <option value="prive">Centre privé</option>
                <option value="campagne_masse">Campagne de masse</option>
              </select>
            </div>
          </div>
          <Transition name="fi-modal-fade">
            <div v-if="form.type_vigilance === 'MAPI'" class="fi-form-row">
              <div class="fi-form-group">
                <label class="fi-label"
                  >Stratégie vaccinale <span class="req">*</span></label
                >
                <select
                  v-model="form.strategie_vaccinale"
                  class="fi-select-field"
                  :class="{ 'is-error': formErrors.strategie_vaccinale }"
                >
                  <option value="">— Sélectionner —</option>
                  <option value="avancee">Stratégie avancée</option>
                  <option value="mobile">Stratégie mobile</option>
                  <option value="fixe">Stratégie fixe</option>
                  <option value="autre">Autre (préciser)</option>
                </select>
                <div
                  v-if="formErrors.strategie_vaccinale"
                  class="fi-field-error"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                  </svg>
                  {{ formErrors.strategie_vaccinale[0] }}
                </div>
              </div>
              <div
                v-if="form.strategie_vaccinale === 'autre'"
                class="fi-form-group"
              >
                <label class="fi-label"
                  >Préciser la stratégie <span class="req">*</span></label
                >
                <input
                  v-model="form.strategie_vaccinale_detail"
                  class="fi-input"
                  placeholder="Précision…"
                  maxlength="200"
                />
              </div>
            </div>
          </Transition>
        </div>
        <div class="fi-section">
          <div class="fi-section-title">
            Bloc F — Plante médicinale impliquée
          </div>
          <div
            class="fi-conduite-card"
            :class="{ active: form.plante_impliquee }"
            style="max-width: 340px; margin-bottom: 14px"
            @click="form.plante_impliquee = !form.plante_impliquee"
          >
            <div class="fi-conduite-icon">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path
                  d="M12 22s-8-4.5-8-11.8A8 8 0 0 1 12 2a8 8 0 0 1 8 8.2c0 7.3-8 11.8-8 11.8z"
                />
              </svg>
            </div>
            <div class="fi-conduite-text">
              Une plante médicinale est impliquée
            </div>
          </div>
          <Transition name="fi-modal-fade">
            <div v-if="form.plante_impliquee">
              <div class="fi-form-row">
                <div class="fi-form-group">
                  <label class="fi-label"
                    >Nom de la plante <span class="req">*</span></label
                  >
                  <input
                    v-model="form.plante_nom"
                    class="fi-input"
                    :class="{ 'is-error': formErrors.plante_nom }"
                    placeholder="Nom vernaculaire ou scientifique"
                  />
                  <div v-if="formErrors.plante_nom" class="fi-field-error">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    >
                      <circle cx="12" cy="12" r="10" />
                    </svg>
                    {{ formErrors.plante_nom[0] }}
                  </div>
                </div>
                <div class="fi-form-group">
                  <label class="fi-label">Partie utilisée & quantité</label>
                  <input
                    v-model="form.plante_partie_quantite"
                    class="fi-input"
                    placeholder="Feuilles, 100g"
                  />
                </div>
              </div>
              <div class="fi-form-row">
                <div class="fi-form-group">
                  <label class="fi-label">Mode de préparation</label>
                  <select
                    v-model="form.plante_mode_preparation"
                    class="fi-select-field"
                  >
                    <option value="">— Sélectionner —</option>
                    <option value="infusion">Infusion</option>
                    <option value="decoction">Décoction</option>
                    <option value="maceration">Macération</option>
                    <option value="autre">Autre (préciser)</option>
                  </select>
                </div>
                <div
                  v-if="form.plante_mode_preparation === 'autre'"
                  class="fi-form-group"
                >
                  <label class="fi-label">Préciser le mode</label>
                  <input
                    v-model="form.plante_preparation_detail"
                    class="fi-input"
                    placeholder="Mode de préparation…"
                    maxlength="200"
                  />
                </div>
              </div>
              <div class="fi-form-row full">
                <div class="fi-form-group">
                  <label class="fi-label"
                    >Description libre de la préparation</label
                  >
                  <textarea
                    v-model="form.plante_description"
                    class="fi-textarea"
                    placeholder="Description libre de la préparation et du mode d'utilisation…"
                  />
                </div>
              </div>
            </div>
          </Transition>
        </div>
        <div class="fi-section">
          <div class="fi-section-title">
            Bloc G — Imputabilité (critères OMS)
          </div>
          <div class="fi-hint" style="margin-bottom: 14px">
            NULL = non évaluable / non renseigné (acceptable)
          </div>
          <div class="fi-form-row">
            <div class="fi-form-group">
              <label class="fi-label"
                >Rechallenge — Réadministration du produit</label
              >
              <div class="fi-tristate">
                <button
                  class="fi-tristate-btn"
                  :class="{
                    'active-null': form.rechallenge_readministration === null,
                  }"
                  @click="onReadminChange(null)"
                >
                  — Non évalué
                </button>
                <button
                  class="fi-tristate-btn"
                  :class="{
                    'active-true': form.rechallenge_readministration === true,
                  }"
                  @click="onReadminChange(true)"
                >
                  Oui
                </button>
                <button
                  class="fi-tristate-btn"
                  :class="{
                    'active-false': form.rechallenge_readministration === false,
                  }"
                  @click="onReadminChange(false)"
                >
                  Non
                </button>
              </div>
            </div>
            <div
              v-if="form.rechallenge_readministration !== null"
              class="fi-form-group"
            >
              <label class="fi-label"
                >Réapparition de l'EI après réadministration</label
              >
              <div class="fi-tristate">
                <button
                  class="fi-tristate-btn"
                  :class="{
                    'active-null': form.rechallenge_reapparition_ei === null,
                  }"
                  @click="form.rechallenge_reapparition_ei = null"
                >
                  — Non évalué
                </button>
                <button
                  class="fi-tristate-btn"
                  :class="{
                    'active-true': form.rechallenge_reapparition_ei === true,
                  }"
                  @click="form.rechallenge_reapparition_ei = true"
                >
                  Oui
                </button>
                <button
                  class="fi-tristate-btn"
                  :class="{
                    'active-false': form.rechallenge_reapparition_ei === false,
                  }"
                  @click="form.rechallenge_reapparition_ei = false"
                >
                  Non
                </button>
              </div>
            </div>
          </div>
          <div
            v-if="
              form.rechallenge_readministration !== null &&
              form.rechallenge_reapparition_ei !== null
            "
            class="fi-imputa-result"
            :class="rechallengePositif ? 'positif' : 'negatif'"
            style="margin-bottom: 16px"
          >
            Rechallenge {{ rechallengePositif ? "POSITIF ✓" : "NÉGATIF ✗" }}
          </div>
          <div class="fi-form-row">
            <div class="fi-form-group">
              <label class="fi-label"
                >Dechallenge — Arrêt / diminution du produit</label
              >
              <div class="fi-tristate">
                <button
                  class="fi-tristate-btn"
                  :class="{
                    'active-null': form.dechallenge_arret_diminution === null,
                  }"
                  @click="onDechallengeArretChange(null)"
                >
                  — Non évalué
                </button>
                <button
                  class="fi-tristate-btn"
                  :class="{
                    'active-true': form.dechallenge_arret_diminution === true,
                  }"
                  @click="onDechallengeArretChange(true)"
                >
                  Oui
                </button>
                <button
                  class="fi-tristate-btn"
                  :class="{
                    'active-false': form.dechallenge_arret_diminution === false,
                  }"
                  @click="onDechallengeArretChange(false)"
                >
                  Non
                </button>
              </div>
            </div>
            <div
              v-if="form.dechallenge_arret_diminution !== null"
              class="fi-form-group"
            >
              <label class="fi-label">Disparition de l'EI après arrêt</label>
              <div class="fi-tristate">
                <button
                  class="fi-tristate-btn"
                  :class="{
                    'active-null': form.dechallenge_disparition_ei === null,
                  }"
                  @click="form.dechallenge_disparition_ei = null"
                >
                  — Non évalué
                </button>
                <button
                  class="fi-tristate-btn"
                  :class="{
                    'active-true': form.dechallenge_disparition_ei === true,
                  }"
                  @click="form.dechallenge_disparition_ei = true"
                >
                  Oui
                </button>
                <button
                  class="fi-tristate-btn"
                  :class="{
                    'active-false': form.dechallenge_disparition_ei === false,
                  }"
                  @click="form.dechallenge_disparition_ei = false"
                >
                  Non
                </button>
              </div>
            </div>
          </div>
          <div
            v-if="
              form.dechallenge_arret_diminution !== null &&
              form.dechallenge_disparition_ei !== null
            "
            class="fi-imputa-result"
            :class="dechallengePositif ? 'positif' : 'negatif'"
            style="margin-bottom: 16px"
          >
            Dechallenge {{ dechallengePositif ? "POSITIF ✓" : "NÉGATIF ✗" }}
          </div>
          <div class="fi-form-row full">
            <div class="fi-form-group">
              <label class="fi-label">Description de l'imputabilité</label>
              <textarea
                v-model="form.description_imputabilite"
                class="fi-textarea"
                style="min-height: 90px"
                placeholder="Décrivez les circonstances du rechallenge ou dechallenge, les délais observés…"
              />
              <div class="fi-hint">
                Contexte de la réadministration ou de l'arrêt du produit et
                évolution observée
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- ──────── ÉTAPE 5 — PRODUITS ADMINISTRÉS ──────── -->
      <template v-if="currentStep === 5">
        <div class="fi-section">
          <div class="fi-section-title">
            Produits administrés / Vaccins <span class="tag">recommandé</span>
          </div>
          <div class="fi-hint" style="margin-bottom: 14px">
            Listez tous les produits administrés au patient, par ordre de
            suspicion.
          </div>
          <div
            v-if="products.length === 0"
            style="
              text-align: center;
              padding: 24px;
              color: #94a3b8;
              font-size: 0.83rem;
              background: #f8fafc;
              border-radius: 10px;
              border: 1.5px dashed #e2e8f0;
              margin-bottom: 12px;
            "
          >
            Aucun produit ajouté. Cliquez sur « Ajouter un produit » pour
            commencer.
          </div>
          <div
            v-for="(p, idx) in products"
            :key="idx"
            class="fi-produit-form-card"
            :class="p.est_diluant ? 'diluant' : 'suspect'"
          >
            <div class="fi-produit-form-header">
              <span class="fi-produit-form-title">
                {{
                  p.est_diluant
                    ? "💧 Diluant"
                    : `🔬 Suspect #${p.ordre_suspicion}`
                }}
                <template v-if="p.nom_produit"> — {{ p.nom_produit }}</template>
              </span>
              <button
                class="fi-produit-remove-btn"
                title="Supprimer"
                @click="removeProduct(idx)"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div class="fi-form-row">
              <div class="fi-form-group" style="flex: 2.4">
                <label class="fi-label"
                  >Nom du produit <span class="req">*</span></label
                >
                <div class="fi-med-wrap">
                  <input
                    v-model="p.nom_produit"
                    class="fi-input fl-produit-input"
                    placeholder="Rechercher un médicament…"
                    autocomplete="off"
                    @input="searchMedicaments(p)"
                    @focus="searchMedicaments(p)"
                    @blur="closeMedDropdown(p)"
                  />
                  <div v-if="p._medLoading" class="fi-med-spinner">
                    <svg
                      class="fi-med-spin"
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
                  </div>
                  <ul
                    v-if="p._medOpen && p._medResults.length"
                    class="fi-med-dropdown"
                  >
                    <li
                      v-for="med in p._medResults"
                      :key="med.id"
                      class="fi-med-item"
                      @mousedown.prevent="selectMedicament(p, med)"
                    >
                      <span class="fi-med-nom">{{ med.nom }}</span>
                      <span v-if="med.forme || med.dosage" class="fi-med-meta">
                        {{
                          [med.forme, med.dosage].filter(Boolean).join(" · ")
                        }}
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
              <div class="fi-form-group">
                <label class="fi-label">Présentation</label>
                <input
                  v-model="p.presentation"
                  class="fi-input"
                  placeholder="Gélule, sirop…"
                />
              </div>
            </div>
            <div class="fi-form-row three">
              <div class="fi-form-group">
                <label class="fi-label">Dose</label>
                <input v-model="p.dose" class="fi-input" placeholder="500 mg" />
              </div>
              <div class="fi-form-group">
                <label class="fi-label">Modalité de prise</label>
                <input
                  v-model="p.modalite_prise"
                  class="fi-input"
                  placeholder="Ex : 1 cp matin et soir"
                />
              </div>
              <div class="fi-form-group">
                <label class="fi-label">Voie d'administration</label>
                <select v-model="p.voie_administration" class="fi-select-field">
                  <option value="">— Non renseigné —</option>
                  <option value="orale">Orale</option>
                  <option value="intraveineuse">Intraveineuse (IV)</option>
                  <option value="intramusculaire">Intramusculaire (IM)</option>
                  <option value="sous_cutanee">Sous-cutanée (SC)</option>
                  <option value="intradermique">Intradermique (ID)</option>
                  <option value="topique">Topique / Cutanée</option>
                  <option value="inhalee">Inhalée</option>
                  <option value="rectale">Rectale</option>
                  <option value="sublinguale">Sublinguale</option>
                  <option value="autre">Autre</option>
                </select>
              </div>
            </div>
            <div class="fi-form-row three">
              <div class="fi-form-group">
                <label class="fi-label">Site d'administration</label>
                <select v-model="p.site_administration" class="fi-select-field">
                  <option value="">— Non renseigné —</option>
                  <optgroup label="Membres supérieurs">
                    <option value="Deltoïde gauche">Deltoïde gauche</option>
                    <option value="Deltoïde droit">Deltoïde droit</option>
                    <option value="Avant-bras gauche">Avant-bras gauche</option>
                    <option value="Avant-bras droit">Avant-bras droit</option>
                    <option value="Main gauche">Main gauche</option>
                    <option value="Main droite">Main droite</option>
                  </optgroup>
                  <optgroup label="Membres inférieurs">
                    <option value="Vaste externe gauche (cuisse)">Vaste externe gauche (cuisse)</option>
                    <option value="Vaste externe droit (cuisse)">Vaste externe droit (cuisse)</option>
                    <option value="Jambe gauche">Jambe gauche</option>
                    <option value="Jambe droite">Jambe droite</option>
                    <option value="Pied gauche">Pied gauche</option>
                    <option value="Pied droit">Pied droit</option>
                  </optgroup>
                  <optgroup label="Tronc">
                    <option value="Région fessière gauche">Région fessière gauche</option>
                    <option value="Région fessière droite">Région fessière droite</option>
                    <option value="Abdomen">Abdomen</option>
                    <option value="Dos / Région dorsale">Dos / Région dorsale</option>
                    <option value="Région lombaire">Région lombaire</option>
                    <option value="Région sous-claviculaire">Région sous-claviculaire</option>
                    <option value="Région jugulaire / cervicale">Région jugulaire / cervicale</option>
                  </optgroup>
                  <option value="Autre">Autre</option>
                </select>
                <input
                  v-if="p.site_administration === 'Autre'"
                  v-model="p.site_administration_autre"
                  class="fi-input"
                  style="margin-top: 6px"
                  placeholder="Préciser le site…"
                />
              </div>
              <div class="fi-form-group">
                <label class="fi-label">Fabricant</label>
                <input
                  v-model="p.fabricant"
                  class="fi-input"
                  placeholder="Nom du laboratoire…"
                />
              </div>
              <div class="fi-form-group">
                <label class="fi-label">N° de lot</label>
                <input
                  v-model="p.numero_lot"
                  class="fi-input"
                  placeholder="LOT-2024-001"
                />
              </div>
            </div>
            <div class="fi-form-row">
              <div class="fi-form-group">
                <label class="fi-label">Date de début</label>
                <input
                  v-model="p.date_debut"
                  type="date"
                  class="fi-input"
                  :max="today"
                />
              </div>
              <div class="fi-form-group">
                <label class="fi-label">Date d'arrêt</label>
                <input
                  v-model="p.date_arret"
                  type="date"
                  class="fi-input"
                  :max="today"
                  :min="p.date_debut || undefined"
                />
              </div>
            </div>
            <div class="fi-form-row full">
              <div class="fi-form-group">
                <label class="fi-label">Motif d'administration</label>
                <input
                  v-model="p.motif_administration"
                  class="fi-input"
                  placeholder="Indication thérapeutique…"
                />
              </div>
            </div>
            <div
              style="
                display: flex;
                align-items: center;
                gap: 8px;
                margin-top: 8px;
              "
            >
              <label
                style="
                  display: flex;
                  align-items: center;
                  gap: 6px;
                  cursor: pointer;
                  font-size: 0.8rem;
                  color: #374151;
                "
              >
                <input
                  type="checkbox"
                  v-model="p.est_diluant"
                  @change="onDiluantChange(p)"
                />
                C'est un diluant (non suspect)
              </label>
            </div>
          </div>
          <button class="fi-add-produit-btn" @click="addProduct">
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
            Ajouter un produit
          </button>
        </div>
      </template>

      <!-- ──────── ÉTAPE 6 — IDENTIFICATION ──────── -->
      <template v-if="currentStep === 6">
        <div class="fi-section">
          <div class="fi-section-title">
            Type de vigilance <span class="tag">requis</span>
          </div>
          <div class="fi-type-choice">
            <button
              class="fi-type-btn"
              :class="{ 'active-EIM': form.type_vigilance === 'EIM' }"
              @click="form.type_vigilance = 'EIM'"
            >
              <div class="fi-type-btn-badge">EIM</div>
              <div class="fi-type-btn-name">
                Effet Indésirable Médicamenteux
              </div>
            </button>
            <button
              class="fi-type-btn"
              :class="{ 'active-MAPI': form.type_vigilance === 'MAPI' }"
              @click="form.type_vigilance = 'MAPI'"
            >
              <div class="fi-type-btn-badge">MAPI</div>
              <div class="fi-type-btn-name">
                Manifestation Post-Vaccinale Indésirable
              </div>
            </button>
          </div>
          <div
            v-if="formErrors.type_vigilance"
            class="fi-field-error"
            style="margin-top: 8px"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
            </svg>
            {{ formErrors.type_vigilance[0] }}
          </div>
        </div>

        <div class="fi-section">
          <div class="fi-section-title">
            Code de la fiche <span class="tag">requis</span>
          </div>
          <div v-if="selectedNoti" class="fi-locality-summary">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              style="width: 14px; height: 14px; flex-shrink: 0"
            >
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <div>
              <span v-if="selectedNoti.centre_sante"
                >{{ selectedNoti.centre_sante.nom }} ·
                {{ selectedNoti.centre_sante.localisation }}</span
              >
              <span
                v-if="form.patient_localite"
                style="margin-left: 8px; color: #64748b"
                >· Patient : {{ form.patient_localite }}</span
              >
            </div>
            <button
              v-if="selectedNoti.departement_code && form.type_vigilance"
              class="fi-regen-btn"
              title="Regénérer le code"
              @click="generateCodeFiche"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                style="width: 12px; height: 12px"
              >
                <polyline points="23 4 23 10 17 10" />
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
              </svg>
              Regénérer
            </button>
          </div>
          <div class="fi-form-row full">
            <div class="fi-form-group">
              <label class="fi-label"
                >Code fiche <span class="req">*</span></label
              >
              <input
                :value="form.code_fiche"
                readonly
                class="fi-input"
                :class="{ 'is-error': formErrors.code_fiche }"
                placeholder="Sélectionnez EIM ou MAPI ci-dessus…"
                style="
                  font-family: &quot;Courier New&quot;, monospace;
                  letter-spacing: 0.05em;
                  font-size: 1rem;
                  font-weight: 700;
                  cursor: default;
                  background: #f8fafc;
                  color: #0f172a;
                "
              />
              <div class="fi-hint">
                Généré automatiquement · Format : DEP/DIST/CTR/EIM|MAPI/PVaa/NUM
              </div>
              <!-- Statut unicité -->
              <div
                v-if="codeCheckStatus === 'checking'"
                class="ff-code-check checking"
              >
                <svg
                  class="ff-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
                Vérification de l'unicité…
              </div>
              <div
                v-else-if="codeCheckStatus === 'unique'"
                class="ff-code-check unique"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Code disponible
              </div>
              <div
                v-else-if="codeCheckStatus === 'conflict'"
                class="ff-code-check conflict"
              >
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
                Ce code existe déjà — cliquez sur Regénérer
              </div>
              <div v-if="formErrors.code_fiche" class="fi-field-error">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                </svg>
                {{ formErrors.code_fiche[0] }}
              </div>
            </div>
          </div>
        </div>

        <div class="fi-section">
          <div class="fi-section-title">
            Notificateur <span class="tag">requis</span>
          </div>
          <div class="fi-notif-fixed-card">
            <div class="fi-notif-fixed-avatar">
              <img
                v-if="authStore.user?.notificateur?.photo_url"
                :src="authStore.user.notificateur.photo_url"
                class="fi-notif-fixed-photo"
                alt=""
              />
              <span v-else>
                {{
                  (
                    authStore.user?.notificateur?.nom_complet ??
                    authStore.user?.name ??
                    "?"
                  )
                    .split(" ")
                    .map((w: string) => w[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase()
                }}
              </span>
            </div>
            <div class="fi-notif-fixed-info">
              <div class="fi-notif-fixed-name">
                {{
                  authStore.user?.notificateur?.nom_complet ??
                  authStore.user?.name
                }}
              </div>
              <div class="fi-notif-fixed-prof">
                {{ authStore.user?.notificateur?.profession_label }}
              </div>
              <div
                v-if="authStore.user?.notificateur?.centre_sante"
                class="fi-notif-fixed-centre"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  width="11"
                  height="11"
                >
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
                {{ authStore.user.notificateur.centre_sante.nom }}
              </div>
            </div>
            <div class="fi-notif-fixed-badge">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                width="13"
                height="13"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Déclarant
            </div>
          </div>
          <div
            v-if="formErrors.notificateur_id"
            class="fi-field-error"
            style="margin-top: 8px"
          >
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
            {{ formErrors.notificateur_id[0] }}
          </div>
        </div>
      </template>
    </div>
    <!-- /ff-body -->

    <!-- ══════ PIED DE PAGE STICKY ══════ -->
    <div class="ff-footer">
      <div class="ff-footer-inner">
        <div class="ff-footer-left">
          <button
            v-if="currentStep > 1"
            class="fi-btn-prev"
            @click="currentStep--"
          >
            ← Précédent
          </button>
          <button
            class="fi-btn-draft"
            :disabled="submitting"
            @click="submitForm(true)"
          >
            <svg
              v-if="submitting"
              class="fi-spin"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              width="13"
              height="13"
            >
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
            {{ submitting ? "Enregistrement…" : "Enregistrer brouillon" }}
          </button>
        </div>
        <div class="ff-footer-right">
          <NuxtLink to="/fiches" class="fi-btn-cancel-modal">Annuler</NuxtLink>
          <button
            v-if="currentStep < STEPS.length"
            class="fi-btn-next"
            @click="currentStep++"
          >
            Suivant →
          </button>
          <button
            v-else
            class="fi-btn-save"
            :disabled="submitting"
            @click="submitForm(false)"
          >
            <svg
              v-if="submitting"
              class="fi-spin"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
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
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              width="13"
              height="13"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            {{ submitting ? "Enregistrement…" : "Créer la fiche" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({});

const toast = useToastStore();
const { cleanPhone, onPhoneFocus } = usePhone();
const authStore = useAuthStore();
const config = useRuntimeConfig();
const { meta, fetchFiches, createFiche, addProduit, checkCodeExists } =
  useFiches();

const STEPS = [
  { id: 1, label: "Patient" },
  { id: 2, label: "Événement" },
  { id: 3, label: "Conduite & Évolution" },
  { id: 4, label: "Contexte & Imputabilité" },
  { id: 5, label: "Produits" },
  { id: 6, label: "Identification" },
];

const today = new Date().toISOString().split("T")[0];
const currentStep = ref(1);
const submitting = ref(false);
const formErrors = ref<Record<string, string[]>>({});

// ── Code check status ──────────────────────────────────
const codeCheckStatus = ref<"idle" | "checking" | "unique" | "conflict">(
  "idle",
);

// ── Formulaire ─────────────────────────────────────────
const emptyForm = (): any => ({
  code_fiche: "",
  type_vigilance: "",
  notificateur_id: null,
  latitude: null as number | null,
  longitude: null as number | null,
  patient_initiale_nom: "",
  patient_initiale_prenom: "",
  patient_sexe: "",
  patient_age: "",
  patient_age_unite: "ans",
  patient_grossesse: false,
  patient_age_gestationnel_sa: "",
  patient_localite: "",
  patient_telephone: "",
  patient_antecedents: "",
  evenement_libelle: "",
  evenement_description: "",
  evenement_date_apparition: "",
  evenement_delai_valeur: "",
  evenement_delai_unite: "",
  diagnostics_differentiels: "",
  conduite_arret_produit: false,
  conduite_reduction_dose: false,
  conduite_traitement_correcteur: false,
  conduite_traitement_detail: "",
  conduite_hospitalisation: false,
  conduite_prolongation_hospit: false,
  evaluation_date: "",
  evaluation_outcome: "",
  type_prescription: "",
  type_centre: "",
  strategie_vaccinale: "",
  strategie_vaccinale_detail: "",
  plante_impliquee: false,
  plante_nom: "",
  plante_partie_quantite: "",
  plante_mode_preparation: "",
  plante_preparation_detail: "",
  plante_description: "",
  rechallenge_readministration: null as boolean | null,
  rechallenge_reapparition_ei: null as boolean | null,
  dechallenge_arret_diminution: null as boolean | null,
  dechallenge_disparition_ei: null as boolean | null,
  description_imputabilite: "",
});

const form = reactive(emptyForm());

// ── Produits ───────────────────────────────────────────
const emptyProduct = () => ({
  _isNew: true,
  ordre_suspicion: 1,
  nom_produit: "",
  presentation: "",
  est_diluant: false,
  fabricant: "",
  numero_lot: "",
  dose: "",
  modalite_prise: "",
  voie_administration: "",
  site_administration: "",
  site_administration_autre: "",
  date_debut: "",
  date_arret: "",
  motif_administration: "",
  // Médicament search state (non envoyé à l'API)
  _medResults: [] as Array<{
    id: number;
    nom: string;
    forme: string | null;
    dosage: string | null;
  }>,
  _medOpen: false,
  _medLoading: false,
  _medTimer: null as ReturnType<typeof setTimeout> | null,
});
const products = ref<ReturnType<typeof emptyProduct>[]>([]);

function addProduct() {
  const nextOrdre = products.value.filter((p) => !p.est_diluant).length + 1;
  products.value.push({ ...emptyProduct(), ordre_suspicion: nextOrdre });
}
function removeProduct(idx: number) {
  products.value.splice(idx, 1);
  let n = 1;
  for (const p of products.value) {
    if (!p.est_diluant) p.ordre_suspicion = n++;
  }
}
function onDiluantChange(p: any) {
  p.ordre_suspicion = p.est_diluant
    ? products.value.filter((x) => x.est_diluant).length + 10
    : products.value.filter((x) => !x.est_diluant).length;
}

// ── Recherche médicaments essentiels ───────────────────
function searchMedicaments(p: any) {
  if (p._medTimer) clearTimeout(p._medTimer);
  const q = p.nom_produit.trim();
  if (q.length < 2) {
    p._medResults = [];
    p._medOpen = false;
    return;
  }
  p._medTimer = setTimeout(async () => {
    p._medLoading = true;
    try {
      const res = await $fetch<
        Array<{
          id: number;
          nom: string;
          forme: string | null;
          dosage: string | null;
        }>
      >(`${config.public.apiBase}/medicaments-essentiels`, {
        headers: {
          Authorization: `Bearer ${authStore.token}`,
          Accept: "application/json",
        },
        params: { q },
      });
      p._medResults = res;
      p._medOpen = res.length > 0;
    } catch {}
    p._medLoading = false;
  }, 300);
}

function selectMedicament(
  p: any,
  med: { id: number; nom: string; forme: string | null; dosage: string | null },
) {
  p.nom_produit = med.nom;
  p.presentation = med.forme ?? "";
  p.dose = med.dosage ?? "";
  p._medResults = [];
  p._medOpen = false;
}

function closeMedDropdown(p: any) {
  setTimeout(() => {
    p._medOpen = false;
  }, 180);
}

// ── Géolocalisation GPS ────────────────────────────────
const gpsStatus = ref<"idle" | "loading" | "done" | "error">("idle");
const gpsAccuracy = ref<number | null>(null);
const gpsError = ref<string | null>(null);

function captureGps() {
  if (!navigator.geolocation) {
    gpsError.value =
      "La géolocalisation n'est pas supportée par ce navigateur.";
    gpsStatus.value = "error";
    return;
  }
  gpsStatus.value = "loading";
  gpsError.value = null;
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      form.latitude = parseFloat(pos.coords.latitude.toFixed(7));
      form.longitude = parseFloat(pos.coords.longitude.toFixed(7));
      gpsAccuracy.value = Math.round(pos.coords.accuracy);
      gpsStatus.value = "done";
    },
    (err) => {
      const msgs: Record<number, string> = {
        1: "Permission refusée. Autorisez la localisation dans votre navigateur.",
        2: "Position indisponible. Vérifiez votre connexion.",
        3: "Délai dépassé. Réessayez.",
      };
      gpsError.value = msgs[err.code] ?? "Erreur de géolocalisation.";
      gpsStatus.value = "error";
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
  );
}

function clearGps() {
  form.latitude = null;
  form.longitude = null;
  gpsAccuracy.value = null;
  gpsStatus.value = "idle";
  gpsError.value = null;
}

// ── Validation par étape ───────────────────────────────
function hasStepError(stepId: number): boolean {
  const map: Record<number, string[]> = {
    1: [
      "patient_sexe",
      "patient_age",
      "patient_initiale_nom",
      "patient_initiale_prenom",
      "patient_age_gestationnel_sa",
    ],
    2: [
      "evenement_libelle",
      "evenement_date_apparition",
      "evenement_delai_valeur",
      "evenement_delai_unite",
    ],
    3: ["conduite_traitement_detail", "evaluation_date", "evaluation_outcome"],
    4: [
      "strategie_vaccinale",
      "plante_nom",
      "plante_mode_preparation",
      "description_imputabilite",
    ],
    5: [],
    6: ["code_fiche", "type_vigilance", "notificateur_id"],
  };
  return map[stepId]?.some((f) => !!formErrors.value[f]) ?? false;
}

// ── Helpers conditionnels ──────────────────────────────
function onSexeChange(sexe: string) {
  form.patient_sexe = sexe;
  if (sexe !== "F") {
    form.patient_grossesse = false;
    form.patient_age_gestationnel_sa = "";
  }
}
const conduiteSelectionnee = computed({
  get(): string | null {
    if (form.conduite_arret_produit) return 'arret_produit'
    if (form.conduite_reduction_dose) return 'reduction_dose'
    if (form.conduite_traitement_correcteur) return 'traitement_correcteur'
    if (form.conduite_hospitalisation) return 'hospitalisation'
    if (form.conduite_prolongation_hospit) return 'prolongation_hospit'
    return null
  },
  set(val: string | null) {
    form.conduite_arret_produit        = val === 'arret_produit'
    form.conduite_reduction_dose       = val === 'reduction_dose'
    form.conduite_traitement_correcteur = val === 'traitement_correcteur'
    form.conduite_hospitalisation      = val === 'hospitalisation'
    form.conduite_prolongation_hospit  = val === 'prolongation_hospit'
    if (val !== 'traitement_correcteur') form.conduite_traitement_detail = ''
  },
})
function onReadminChange(val: boolean | null) {
  form.rechallenge_readministration = val;
  if (val === null) form.rechallenge_reapparition_ei = null;
}
function onDechallengeArretChange(val: boolean | null) {
  form.dechallenge_arret_diminution = val;
  if (val === null) form.dechallenge_disparition_ei = null;
}

const rechallengePositif = computed(
  () =>
    form.rechallenge_readministration === true &&
    form.rechallenge_reapparition_ei === true,
);
const dechallengePositif = computed(
  () =>
    form.dechallenge_arret_diminution === true &&
    form.dechallenge_disparition_ei === true,
);

// ── Notificateur courant (pour affichage et génération de code) ─
const selectedNoti = computed(() => authStore.user?.notificateur ?? null);

// ── Génération + vérification du code fiche ────────────
async function generateCodeFiche() {
  const noti = selectedNoti.value;
  const type = form.type_vigilance;
  if (!noti?.departement_code || !noti.district_id || !noti.centre_id || !type)
    return;

  const dept = noti.departement_code.toUpperCase();
  const dist = String(noti.district_id).padStart(3, "0");
  const ctr = String(noti.centre_id).padStart(3, "0");
  const pv = "PV" + new Date().getFullYear().toString().slice(-2);
  let baseNum = (meta.value?.total ?? 0) + 1;

  codeCheckStatus.value = "checking";
  for (let attempt = 0; attempt < 20; attempt++) {
    const candidate = `${dept}/${dist}/${ctr}/${type}/${pv}/${String(baseNum).padStart(4, "0")}`;
    const exists = await checkCodeExists(candidate);
    if (!exists) {
      form.code_fiche = candidate;
      codeCheckStatus.value = "unique";
      return;
    }
    baseNum++;
  }
  // Fallback si toutes les tentatives échouent
  form.code_fiche = `${dept}/${dist}/${ctr}/${type}/${pv}/${String(baseNum).padStart(4, "0")}`;
  codeCheckStatus.value = "conflict";
}

// Génère dès que le type de vigilance est choisi
watch(
  () => form.type_vigilance,
  (newType) => {
    if (newType) generateCodeFiche();
  },
);
// Génère aussi à l'arrivée sur l'étape 6 si le code est encore vide
watch(currentStep, (step) => {
  if (step === 6 && !form.code_fiche && form.type_vigilance)
    generateCodeFiche();
});

// ── Soumission ─────────────────────────────────────────
async function submitForm(asBrouillon = false) {
  if (!form.type_vigilance) {
    formErrors.value = {
      type_vigilance: ["Sélectionnez un type de vigilance."],
    };
    currentStep.value = 6;
    return;
  }
  if (!form.notificateur_id) {
    formErrors.value = { notificateur_id: ["Sélectionnez un notificateur."] };
    currentStep.value = 6;
    return;
  }
  if (!form.code_fiche.trim()) {
    await generateCodeFiche();
    if (!form.code_fiche.trim()) {
      formErrors.value = { code_fiche: ["Le code fiche est obligatoire."] };
      currentStep.value = 6;
      return;
    }
  }

  submitting.value = true;
  formErrors.value = {};

  const payload: Record<string, any> = {};
  for (const [k, v] of Object.entries(form)) {
    if (v === "" || v === undefined) continue;
    payload[k] = v;
  }
  const requiredBools = [
    "conduite_arret_produit",
    "conduite_reduction_dose",
    "conduite_traitement_correcteur",
    "conduite_hospitalisation",
    "conduite_prolongation_hospit",
    "plante_impliquee",
    "patient_grossesse",
  ];
  requiredBools.forEach((k) => {
    payload[k] = form[k] ?? false;
  });
  if (!payload.patient_sexe) payload.patient_sexe = "M";
  if (!payload.patient_age_unite) payload.patient_age_unite = "ans";

  // L'API interdit rechallenge_reapparition_ei / dechallenge_disparition_ei
  // (Rule::prohibitedIf) si leur parent est null — null est "présent" en PHP
  if (form.rechallenge_readministration === null)
    delete payload.rechallenge_reapparition_ei;
  if (form.dechallenge_arret_diminution === null)
    delete payload.dechallenge_disparition_ei;

  const result = await createFiche(payload);

  if (result.ok) {
    const ficheId = result.data?.id;
    if (ficheId && products.value.length > 0) {
      for (const p of products.value) {
        if (!p._isNew || !p.nom_produit.trim()) continue;
        const { _isNew: _, _medResults: __, _medOpen: ___, _medLoading: ____, _medTimer: _____, site_administration_autre: ______, ...rawProdData } = p;
        // Résoudre "Autre" pour site_administration
        if (rawProdData.site_administration === 'Autre') {
          rawProdData.site_administration = p.site_administration_autre.trim() || 'Autre'
        }
        // Filtrer les chaînes vides — les enums vides échouent la validation Laravel
        const prodData = Object.fromEntries(
          Object.entries(rawProdData).filter(
            ([, v]) => v !== "" && v !== undefined,
          ),
        );
        const prodResult = await addProduit(ficheId, prodData);
        if (!prodResult.ok) {
          toast.error(
            prodResult.message ?? "Erreur lors de l'enregistrement.",
            `Produit : ${p.nom_produit}`,
          );
        }
      }
    }
    submitting.value = false;
    toast.success(
      `Fiche ${form.code_fiche} créée${asBrouillon ? " en brouillon" : ""}.`,
      "Fiche créée ✓",
    );
    navigateTo("/fiches");
  } else {
    submitting.value = false;
    formErrors.value = result.errors ?? {};
    const nb = Object.keys(formErrors.value).length;
    toast.error(
      nb > 0
        ? `${nb} champ${nb > 1 ? "s" : ""} invalide${nb > 1 ? "s" : ""} — veuillez corriger.`
        : (result.message ?? "Erreur lors de la création."),
      "Erreur de validation",
    );
    for (let s = 1; s <= STEPS.length; s++) {
      if (hasStepError(s)) {
        currentStep.value = s;
        break;
      }
    }
  }
}

// ── Init ───────────────────────────────────────────────
onMounted(async () => {
  await Promise.all([fetchFiches({ par_page: 1 }), authStore.refreshUser()]);
  form.notificateur_id = authStore.user?.notificateur?.id ?? null;
});
</script>

<style>
@import "../../assets/css/fiche-form.css";
</style>

<style scoped>
.fi-med-wrap {
  position: relative;
}
.fi-med-wrap .fi-input::placeholder {
  color: #64748b;
  opacity: 1;
}

.fi-med-spinner {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
  pointer-events: none;
}
@keyframes fi-med-rotate {
  to {
    transform: rotate(360deg);
  }
}
.fi-med-spin {
  animation: fi-med-rotate 0.8s linear infinite;
}

.fi-med-dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  background: #fff;
  border: 1.5px solid #e2e8f0;
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  z-index: 200;
  max-height: 240px;
  overflow-y: auto;
  padding: 4px 0;
  list-style: none;
  margin: 0;
}

.fi-med-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 12px;
  cursor: pointer;
  transition: background 0.13s;
}
.fi-med-item:hover {
  background: #f0f9ff;
}

.fi-med-nom {
  font-size: 0.85rem;
  font-weight: 600;
  color: #0f172a;
}
.fi-med-meta {
  font-size: 0.75rem;
  color: #64748b;
}
</style>
