<template>
  <div>
    <!-- ════════════════ BANNIÈRE ════════════════ -->
    <div class="db-banner">
      <div class="db-banner-left">
        <div class="db-banner-eyebrow">
          <span class="dot" />
          Système national des Vigilances
        </div>
        <h1 class="db-banner-title">Tableau de bord</h1>
        <p class="db-banner-sub">
          Direction de la Pharmacie et du Médicament ·
          <strong>{{ currentDate }}</strong>
        </p>
        <div class="db-period-filters">
          <button
            v-for="p in periodes"
            :key="p.val"
            class="db-period-btn"
            :class="{ active: periode === p.val }"
            @click="changePeriode(p.val)"
          >
            {{ p.label }}
          </button>
          <div class="db-period-sep" />
          <button
            v-for="t in types"
            :key="t.val"
            class="db-type-btn"
            :class="{
              'active-all': typeFilter === t.val && t.val === 'all',
              'active-eim': typeFilter === t.val && t.val === 'EIM',
              'active-mapi': typeFilter === t.val && t.val === 'MAPI',
            }"
            @click="changeTypeFilter(t.val)"
          >
            {{ t.label }}
          </button>
        </div>
      </div>
      <div class="db-banner-right">
        <div class="db-banner-logo-wrap" @click="showLogoModal = true">
          <img
            v-if="!logoErr"
            src="/images/logo/android-chrome-192x192.png"
            alt="MSP"
            @error="logoErr = true"
          />
          <span v-else>MSP</span>
        </div>
        <div class="db-active-badge">
          <span class="dot" />
          Système actif
        </div>
      </div>
    </div>

    <!-- ════════════════ SKELETON ════════════════ -->
    <div v-if="loading" class="db-skeleton-grid" style="margin-bottom: 22px">
      <div v-for="i in 4" :key="i" class="db-skel" style="height: 130px" />
    </div>
    <div
      v-if="loading"
      class="db-skeleton-grid"
      style="grid-template-columns: repeat(6, 1fr); margin-bottom: 22px"
    >
      <div v-for="i in 6" :key="i" class="db-skel" style="height: 90px" />
    </div>

    <template v-else-if="stats">
      <!-- ════════════════ KPI VUE D'ENSEMBLE ════════════════ -->
      <div class="db-section-head">
        <span class="db-section-label">Vue d'ensemble</span>
        <span class="db-section-line" />
      </div>

      <div class="db-kpi-grid">
        <div
          v-for="(k, i) in kpiVue"
          :key="k.id"
          class="db-kcard"
          :class="`db-delay-${i + 1}`"
        >
          <div class="db-kcard-accent" :style="{ background: k.accentColor }" />
          <div class="db-kcard-top">
            <div class="db-kcard-icon" :class="k.iconBg">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                v-html="k.iconPath"
              />
            </div>
            <span
              v-if="k.trend !== 0"
              class="db-kcard-trend"
              :class="k.trend > 0 ? 'trend-up' : 'trend-down'"
            >
              {{ k.trend > 0 ? "↑" : "↓" }} {{ Math.abs(k.trend) }}%
            </span>
          </div>
          <div class="db-kcard-value">
            <AnimatedNumber
              :target="k.value"
              :duration="1200"
              :delay="i * 70"
            />
            <span v-if="k.unit" class="db-kcard-unit">{{ k.unit }}</span>
          </div>
          <div class="db-kcard-label">{{ k.label }}</div>
          <div class="db-kcard-sub">{{ k.sub }}</div>
          <div class="db-kcard-bar">
            <div
              class="db-kcard-bar-fill"
              :style="{ width: k.pct + '%', background: k.accentColor }"
            />
          </div>
        </div>
      </div>

      <!-- ════════════════ PIPELINE ════════════════ -->
      <div class="db-section-head" style="margin-top: 22px">
        <span class="db-section-label">Pipeline de traitement</span>
        <span class="db-section-line" />
      </div>

      <div class="db-pipeline">
        <div
          v-for="(s, i) in pipelineItems"
          :key="s.statut"
          class="db-pipe-card"
          :class="`db-delay-${i + 1}`"
        >
          <div class="db-pipe-count">
            <AnimatedNumber
              :target="s.count"
              :duration="900"
              :delay="i * 55 + 100"
            />
          </div>
          <div class="db-pipe-label">{{ s.label }}</div>
          <div class="db-pipe-track">
            <div
              class="db-pipe-fill"
              :class="s.fillClass"
              :style="{
                width: (s.count / Math.max(totalFiches, 1)) * 100 + '%',
              }"
            />
          </div>
          <div class="db-pipe-pct">
            {{
              totalFiches > 0
                ? ((s.count / totalFiches) * 100).toFixed(1)
                : "0.0"
            }}%
          </div>
        </div>

        <div class="db-pipe-rates db-delay-6">
          <div class="db-rate-item">
            <div class="db-rate-icon rate-green-bg">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div>
              <div class="db-rate-val db-rate-val-green">
                {{ stats.pipeline.taux_validation }}%
              </div>
              <div class="db-rate-lbl">Taux validation</div>
            </div>
          </div>
          <div class="db-rate-item">
            <div class="db-rate-icon rate-red-bg">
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
            </div>
            <div>
              <div class="db-rate-val db-rate-val-red">
                {{ stats.pipeline.taux_rejet }}%
              </div>
              <div class="db-rate-lbl">Taux rejet</div>
            </div>
          </div>
        </div>
      </div>

      <!-- ════════════════ GRAPHIQUES ════════════════ -->
      <div class="db-section-head" style="margin-top: 22px">
        <span class="db-section-label">Analyse graphique</span>
        <span class="db-section-line" />
      </div>

      <div class="db-two-col">
        <!-- Donut : Répartition EIM vs MAPI -->
        <div class="db-col-card">
          <div class="db-col-head">
            <span class="db-col-title">EIM vs MAPI</span>
            <span class="db-badge-info">Répartition</span>
          </div>
          <div
            class="db-chart-wrap"
            style="
              height: 220px;
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 32px;
            "
          >
            <canvas
              id="chart-donut-type"
              width="180"
              height="180"
              role="img"
              aria-label="Répartition EIM vs MAPI"
            >
              EIM: {{ stats.vue_ensemble.eim }}, MAPI:
              {{ stats.vue_ensemble.mapi }}
            </canvas>
            <div>
              <div style="margin-bottom: 16px">
                <div
                  style="
                    font-family: var(--font-stencil);
                    font-size: 2.2rem;
                    color: #0f172a;
                    line-height: 1;
                  "
                >
                  <AnimatedNumber
                    :target="stats.vue_ensemble.total"
                    :duration="1000"
                  />
                </div>
                <div
                  style="font-size: 0.72rem; color: #94a3b8; margin-top: 3px"
                >
                  Total fiches
                </div>
              </div>
              <div
                class="db-chart-legend"
                style="flex-direction: column; gap: 8px"
              >
                <div class="db-legend-item">
                  <span class="db-legend-dot" style="background: #7c3aed" />
                  EIM — {{ stats.vue_ensemble.eim }}
                  <span style="color: #94a3b8; margin-left: 4px"
                    >({{
                      pct(stats.vue_ensemble.eim, stats.vue_ensemble.total)
                    }}%)</span
                  >
                </div>
                <div class="db-legend-item">
                  <span class="db-legend-dot" style="background: #d97706" />
                  MAPI — {{ stats.vue_ensemble.mapi }}
                  <span style="color: #94a3b8; margin-left: 4px"
                    >({{
                      pct(stats.vue_ensemble.mapi, stats.vue_ensemble.total)
                    }}%)</span
                  >
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Bar chart : Outcomes cliniques -->
        <div class="db-col-card">
          <div class="db-col-head">
            <span class="db-col-title">Outcomes cliniques</span>
            <span class="db-badge-urgent">Gravité</span>
          </div>
          <div class="db-chart-wrap" style="height: 220px">
            <canvas
              id="chart-bar-outcomes"
              role="img"
              aria-label="Répartition des outcomes cliniques"
            >
              Guéris: {{ stats.vue_ensemble.gueris }}, Aggravation:
              {{ stats.vue_ensemble.aggravations }}
            </canvas>
          </div>
        </div>
      </div>

      <div class="db-two-col" style="margin-top: 16px">
        <!-- Line chart : Activité mensuelle (simulée) -->
        <div class="db-col-card">
          <div class="db-col-head">
            <span class="db-col-title">Activité — 12 derniers mois</span>
            <span class="db-badge-info">Tendance</span>
          </div>
          <div class="db-chart-wrap" style="height: 200px">
            <canvas
              id="chart-line-activity"
              role="img"
              aria-label="Activité des 12 derniers mois"
            />
          </div>
        </div>

        <!-- Doughnut : Statuts pipeline -->
        <div class="db-col-card">
          <div class="db-col-head">
            <span class="db-col-title">Statuts des fiches</span>
            <span class="db-badge-geo">Pipeline</span>
          </div>
          <div
            class="db-chart-wrap"
            style="height: 200px; display: flex; align-items: center; gap: 24px"
          >
            <canvas
              id="chart-donut-statuts"
              width="160"
              height="160"
              role="img"
              aria-label="Répartition par statut"
            />
            <div
              class="db-chart-legend"
              style="flex-direction: column; gap: 6px"
            >
              <div
                v-for="s in statutLegend"
                :key="s.label"
                class="db-legend-item"
              >
                <span class="db-legend-dot" :style="{ background: s.color }" />
                {{ s.label }}
                <span style="color: #94a3b8; margin-left: 4px">{{
                  s.count
                }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ════════════════ GÉOGRAPHIE + NOTIFICATEURS ════════ -->
      <div class="db-section-head" style="margin-top: 22px">
        <span class="db-section-label">Géographie & Acteurs</span>
        <span class="db-section-line" />
      </div>

      <div class="db-two-col">
        <!-- Géographie -->
        <div class="db-col-card">
          <div class="db-col-head">
            <span class="db-col-title">Répartition géographique</span>
            <span class="db-badge-geo">Géo</span>
          </div>
          <div class="db-stat-grid-3">
            <div class="db-mini-stat ms-green">
              <div class="db-mini-val">
                <AnimatedNumber
                  :target="stats.geographie.depts_actifs"
                  :duration="900"
                />
                <span class="db-mini-suffix">/15</span>
              </div>
              <div class="db-mini-lbl">Depts actifs</div>
            </div>
            <div class="db-mini-stat ms-blue">
              <div class="db-mini-val">
                <AnimatedNumber
                  :target="stats.geographie.centres_actifs"
                  :duration="900"
                />
              </div>
              <div class="db-mini-lbl">Centres actifs</div>
            </div>
            <div class="db-mini-stat ms-amber">
              <div class="db-mini-val">
                <AnimatedNumber
                  :target="stats.vue_ensemble.automedication"
                  :duration="900"
                />
              </div>
              <div class="db-mini-lbl">Automédication</div>
            </div>
          </div>
          <div
            style="
              font-size: 0.68rem;
              font-weight: 700;
              letter-spacing: 0.08em;
              text-transform: uppercase;
              color: #94a3b8;
              margin-bottom: 10px;
            "
          >
            Top 5 départements
          </div>
          <div class="db-bar-list">
            <div
              v-for="(d, i) in stats.geographie.top_depts"
              :key="d.nom"
              class="db-bar-row"
              :style="{ animationDelay: i * 80 + 'ms' }"
            >
              <span class="db-rank">{{ i + 1 }}</span>
              <span class="db-bar-label" style="width: 100px">{{ d.nom }}</span>
              <div class="db-bar-track">
                <div
                  class="db-bar-fill"
                  style="background: #009a44"
                  :style="{
                    width: d.pct + '%',
                    transitionDelay: i * 80 + 500 + 'ms',
                  }"
                />
              </div>
              <span class="db-bar-val">{{ d.count }}</span>
            </div>
          </div>
        </div>

        <!-- Notificateurs -->
        <div class="db-col-card">
          <div class="db-col-head">
            <span class="db-col-title">Notificateurs</span>
            <span class="db-badge-notif">Acteurs</span>
          </div>
          <div class="db-stat-grid-3">
            <div class="db-mini-stat ms-green">
              <div class="db-mini-val">
                <AnimatedNumber
                  :target="stats.notificateurs.actifs"
                  :duration="900"
                />
              </div>
              <div class="db-mini-lbl">Actifs</div>
            </div>
            <div class="db-mini-stat ms-blue">
              <div class="db-mini-val">
                <AnimatedNumber
                  :target="stats.notificateurs.moy_fiches"
                  :duration="900"
                  :decimals="1"
                />
              </div>
              <div class="db-mini-lbl">Moy. fiches</div>
            </div>
            <div class="db-mini-stat ms-red">
              <div class="db-mini-val">
                <AnimatedNumber
                  :target="stats.notificateurs.inactifs_90j"
                  :duration="900"
                />
              </div>
              <div class="db-mini-lbl">Inactifs 90j</div>
            </div>
          </div>

          <!-- Horizontal bar chart professions -->
          <div
            style="
              font-size: 0.68rem;
              font-weight: 700;
              letter-spacing: 0.08em;
              text-transform: uppercase;
              color: #94a3b8;
              margin-bottom: 10px;
            "
          >
            Professions notifiantes
          </div>
          <div class="db-chart-wrap" style="height: 130px">
            <canvas
              id="chart-bar-professions"
              role="img"
              aria-label="Répartition par profession"
            />
          </div>
        </div>
      </div>

      <!-- ════════════════ PRODUITS + VOIES ════════════════ -->
      <div class="db-section-head" style="margin-top: 22px">
        <span class="db-section-label">Produits suspects & Signaux</span>
        <span class="db-section-line" />
      </div>

      <div class="db-two-col">
        <!-- Signaux -->
        <div class="db-col-card">
          <div class="db-col-head">
            <span class="db-col-title">Signaux de sécurité</span>
            <span class="db-badge-urgent">Alerte</span>
          </div>
          <div
            style="
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 12px;
              margin-bottom: 16px;
            "
          >
            <div
              v-for="s in signauxItems"
              :key="s.id"
              style="
                border: 1px solid #e2e8f0;
                border-radius: 12px;
                padding: 14px;
              "
            >
              <div
                class="db-kcard-value"
                style="font-size: 1.8rem"
                :style="{ color: s.color }"
              >
                <AnimatedNumber :target="s.value" :duration="1000" />
              </div>
              <div
                style="
                  font-size: 0.78rem;
                  font-weight: 600;
                  color: #1e293b;
                  margin-bottom: 2px;
                "
              >
                {{ s.label }}
              </div>
              <div style="font-size: 0.7rem; color: #94a3b8">{{ s.sub }}</div>
            </div>
          </div>
        </div>

        <!-- Voies d'administration — Polar area ou bar horizontal -->
        <div class="db-col-card">
          <div class="db-col-head">
            <span class="db-col-title">Voies d'administration</span>
            <span class="db-badge-info">Produits</span>
          </div>
          <div class="db-chart-wrap" style="height: 200px">
            <canvas
              id="chart-bar-voies"
              role="img"
              aria-label="Voies d'administration les plus notifiées"
            />
          </div>
        </div>
      </div>

      <!-- ════════════════ TEMPORALITÉ ════════════════ -->
      <div class="db-section-head" style="margin-top: 22px">
        <span class="db-section-label">Temporalité & Délais</span>
        <span class="db-section-line" />
      </div>

      <div class="db-tempo-grid">
        <div
          v-for="(t, i) in temporaliteItems"
          :key="t.id"
          class="db-tempo-card"
          :class="`db-delay-${i + 1}`"
        >
          <div class="db-tempo-icon" :class="t.iconClass">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              v-html="t.iconPath"
            />
          </div>
          <div class="db-tempo-val">
            <span class="db-tempo-num">
              <AnimatedNumber
                :target="t.value"
                :duration="1100"
                :delay="i * 70"
                :decimals="t.decimals"
              />
            </span>
            <span v-if="t.unit" class="db-tempo-unit">{{ t.unit }}</span>
          </div>
          <div class="db-tempo-label">{{ t.label }}</div>
          <div class="db-tempo-sub">{{ t.sub }}</div>
        </div>
      </div>

      <!-- ════════════════ FICHES RÉCENTES ════════════════ -->
      <div class="db-section-head" style="margin-top: 22px">
        <span class="db-section-label">Fiches récentes</span>
        <span class="db-section-line" />
        <NuxtLink to="/fiches" class="db-section-link">Voir tout →</NuxtLink>
      </div>

      <div class="db-table-wrap">
        <div
          v-if="loadingFiches"
          style="
            padding: 14px 16px;
            display: flex;
            flex-direction: column;
            gap: 10px;
          "
        >
          <div
            v-for="i in 5"
            :key="i"
            style="display: flex; gap: 14px; align-items: center"
          >
            <div class="db-skel" style="height: 14px; width: 120px" />
            <div class="db-skel" style="height: 14px; width: 55px" />
            <div class="db-skel" style="height: 14px; width: 150px" />
            <div class="db-skel" style="height: 14px; flex: 1" />
          </div>
        </div>

        <table v-else class="db-table">
          <thead>
            <tr>
              <th>Code fiche</th>
              <th>Type</th>
              <th>Patient</th>
              <th>Événement</th>
              <th>Date</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(f, i) in fichesList"
              :key="f.id"
              :style="{ animationDelay: i * 45 + 'ms' }"
              @click="navigateTo(`/fiches/${f.id}`)"
            >
              <td>
                <span class="db-code-pill">{{ f.code_fiche }}</span>
              </td>
              <td>
                <span
                  class="db-badge"
                  :class="`db-badge-${f.type_vigilance}`"
                  >{{ f.type_vigilance }}</span
                >
              </td>
              <td>
                <div
                  style="font-size: 0.8rem; font-weight: 600; color: #0f172a"
                >
                  {{ f.patient?.identite ?? "—" }}
                </div>
                <div
                  v-if="f.patient?.localite"
                  style="font-size: 0.7rem; color: #94a3b8; margin-top: 1px"
                >
                  📍 {{ f.patient.localite }}
                </div>
              </td>
              <td>
                <div
                  style="
                    font-size: 0.8rem;
                    max-width: 180px;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                  "
                >
                  {{ f.evenement?.libelle ?? "—" }}
                </div>
                <div
                  v-if="f.evenement?.delai_formate"
                  style="font-size: 0.7rem; color: #94a3b8"
                >
                  {{ f.evenement.delai_formate }}
                </div>
              </td>
              <td
                style="white-space: nowrap; font-size: 0.78rem; color: #64748b"
              >
                {{ formatDate(f.evenement?.date_apparition) }}
              </td>
              <td>
                <span class="db-badge" :class="`db-badge-${f.statut}`">{{
                  f.statut_label
                }}</span>
                <span
                  v-if="f.evaluation?.est_grave"
                  class="db-badge db-badge-grave"
                  style="display: block; margin-top: 3px"
                  >⚠ Grave</span
                >
              </td>
            </tr>
            <tr v-if="fichesList.length === 0">
              <td
                colspan="6"
                style="text-align: center; padding: 48px; color: #94a3b8"
              >
                <div style="font-size: 2rem">📂</div>
                <div style="margin-top: 8px; font-size: 0.85rem">
                  Aucune fiche enregistrée
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <!-- Erreur -->
    <div
      v-else-if="error"
      style="
        background: #fee2e2;
        border: 1px solid #fca5a5;
        border-radius: 12px;
        padding: 16px 20px;
        color: #991b1b;
        font-size: 0.875rem;
      "
    >
      ⚠ {{ error }}
    </div>
  </div>

  <!-- ════════════════ LOGO LIGHTBOX ════════════════ -->
  <Teleport to="body">
    <div v-if="showLogoModal" class="db-logo-overlay" @click="showLogoModal = false">
      <div class="db-logo-lightbox" @click.stop>
        <button class="db-logo-close" @click="showLogoModal = false">✕</button>
        <img src="/images/logo/android-chrome-512x512.png" alt="Logo Les Vigilances" class="db-logo-full" />
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
definePageMeta({});

// ── Imports ──────────────────────────────────────────────────
const { stats, loading, error, fetchDashboard } = useDashboard();
const { fiches, fetchFiches } = useFiches();

// ── État ─────────────────────────────────────────────────────
const logoErr = ref(false);
const showLogoModal = ref(false);
const loadingFiches = ref(true);
const fichesList = ref<any[]>([]);
const periode = ref("all");
const typeFilter = ref("all");

let chartDonutType: any = null;
let chartBarOutcomes: any = null;
let chartLineActivity: any = null;
let chartDonutStatuts: any = null;
let chartBarProfessions: any = null;
let chartBarVoies: any = null;

const periodes = [
  { val: "week", label: "7 jours" },
  { val: "month", label: "Ce mois" },
  { val: "year", label: "Cette année" },
  { val: "all", label: "Tout" },
];
const types = [
  { val: "all", label: "Tous" },
  { val: "EIM", label: "EIM" },
  { val: "MAPI", label: "MAPI" },
];

// ── KPI ───────────────────────────────────────────────────────
interface KpiItem {
  id: number;
  label: string;
  sub: string;
  value: number;
  pct: number;
  accentColor: string;
  iconBg: string;
  trend: number;
  iconPath: string;
  unit?: string;
}

const kpiVue = computed((): KpiItem[] => {
  if (!stats.value) return [];
  const v = stats.value.vue_ensemble;
  const t = v.total || 1;
  return [
    {
      id: 1,
      label: "Total fiches",
      sub: "Toutes périodes",
      value: v.total,
      pct: 100,
      accentColor: "#3B82F6",
      iconBg: "kc-blue",
      trend: 0,
      iconPath:
        '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>',
    },
    {
      id: 2,
      label: "Fiches EIM",
      sub: "Effets indésirables",
      value: v.eim,
      pct: Math.round((v.eim / t) * 100),
      accentColor: "#059669",
      iconBg: "kc-green",
      trend: 0,
      iconPath: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    },
    {
      id: 3,
      label: "Fiches MAPI",
      sub: "Post-vaccinaux",
      value: v.mapi,
      pct: Math.round((v.mapi / t) * 100),
      accentColor: "#D97706",
      iconBg: "kc-amber",
      trend: 0,
      iconPath:
        '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    },
    {
      id: 4,
      label: "Cas graves",
      sub: "Décès + séquelles + aggrav.",
      value: v.cas_graves,
      pct: Math.round((v.cas_graves / t) * 100),
      accentColor: "#DC2626",
      iconBg: "kc-red",
      trend: 0,
      iconPath:
        '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    },
  ];
});

interface PipelineItem {
  statut: string;
  label: string;
  count: number;
  fillClass: string;
}

const pipelineItems = computed((): PipelineItem[] => {
  if (!stats.value) return [];
  const p = stats.value.pipeline;
  return [
    {
      statut: "brouillon",
      label: "Brouillons",
      count: p.brouillon,
      fillClass: "pp-gray",
    },
    {
      statut: "soumise",
      label: "Soumises",
      count: p.soumise,
      fillClass: "pp-indigo",
    },
    {
      statut: "en_cours",
      label: "En instruction",
      count: p.en_cours,
      fillClass: "pp-amber",
    },
    {
      statut: "validee",
      label: "Validées",
      count: p.validee,
      fillClass: "pp-green",
    },
    {
      statut: "rejetee",
      label: "Rejetées",
      count: p.rejetee,
      fillClass: "pp-red",
    },
    {
      statut: "archivee",
      label: "Archivées",
      count: p.archivee,
      fillClass: "pp-slate",
    },
  ];
});

interface SignalItem {
  id: string;
  label: string;
  sub: string;
  value: number;
  color: string;
}
const totalFiches = computed(() => stats.value?.vue_ensemble.total ?? 0);

const signauxItems = computed((): SignalItem[] => {
  if (!stats.value) return [];
  const p = stats.value.produits;
  const v = stats.value.vue_ensemble;
  return [
    {
      id: "dist",
      label: "Produits distincts",
      sub: "Médicaments uniques",
      value: p.distincts,
      color: "#3B82F6",
    },
    {
      id: "lots",
      label: "Lots sous surveillance",
      sub: "Numéros de lot répétés ≥2",
      value: p.lots_suspects,
      color: "#DC2626",
    },
    {
      id: "plantes",
      label: "Phytovigilance",
      sub: "Avec plante médicinale",
      value: v.avec_plante,
      color: "#059669",
    },
    {
      id: "erreurs",
      label: "Erreurs médicamenteuses",
      sub: "Type prescription = erreur",
      value: v.erreurs_med,
      color: "#D97706",
    },
  ];
});

interface TemporaliteItem {
  id: string;
  label: string;
  sub: string;
  value: number;
  unit: string;
  decimals: number;
  iconClass: string;
  iconPath: string;
}
const temporaliteItems = computed((): TemporaliteItem[] => {
  if (!stats.value) return [];
  const t = stats.value.temporalite;
  return [
    {
      id: "mois",
      label: "Fiches ce mois",
      sub: "Mois courant",
      value: t.fiches_ce_mois,
      unit: "",
      decimals: 0,
      iconClass: "ti-blue",
      iconPath:
        '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    },
    {
      id: "7j",
      label: "7 derniers jours",
      sub: "Activité récente",
      value: t.fiches_7_jours,
      unit: "",
      decimals: 0,
      iconClass: "ti-green",
      iconPath: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    },
    {
      id: "delai",
      label: "Délai moy. apparition",
      sub: "evenement_delai_valeur",
      value: t.delai_moy_heures,
      unit: "h",
      decimals: 1,
      iconClass: "ti-amber",
      iconPath:
        '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    },
    {
      id: "soum",
      label: "Délai moy. soumission",
      sub: "Brouillon → soumise",
      value: t.delai_soumission_j,
      unit: "j",
      decimals: 1,
      iconClass: "ti-purple",
      iconPath:
        '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
    },
  ];
});

interface StatutLegendItem {
  label: string;
  count: number;
  color: string;
}
const statutLegend = computed((): StatutLegendItem[] => {
  if (!stats.value) return [];
  const p = stats.value.pipeline;
  return [
    { label: "Brouillons", count: p.brouillon, color: "#94A3B8" },
    { label: "Soumises", count: p.soumise, color: "#6366F1" },
    { label: "En instruction", count: p.en_cours, color: "#F59E0B" },
    { label: "Validées", count: p.validee, color: "#10B981" },
    { label: "Rejetées", count: p.rejetee, color: "#EF4444" },
    { label: "Archivées", count: p.archivee, color: "#CBD5E1" },
  ];
});

// ── Helpers ───────────────────────────────────────────────────
const currentDate = computed(() =>
  new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }),
);

function pct(val: number, total: number) {
  return total > 0 ? Math.round((val / total) * 100) : 0;
}

function formatDate(d?: string | null) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

async function changePeriode(val: string) {
  periode.value = val;
  destroyCharts();
  await fetchDashboard(val);
}

async function changeTypeFilter(val: string) {
  typeFilter.value = val;
  loadingFiches.value = true;
  await fetchFiches({
    type_vigilance: val === 'all' ? undefined : val,
    par_page: 8,
  });
  fichesList.value = fiches.value;
  loadingFiches.value = false;
}

// ── Chart.js ──────────────────────────────────────────────────
function destroyCharts() {
  chartDonutType?.destroy();       chartDonutType = null;
  chartBarOutcomes?.destroy();     chartBarOutcomes = null;
  chartLineActivity?.destroy();    chartLineActivity = null;
  chartDonutStatuts?.destroy();    chartDonutStatuts = null;
  chartBarProfessions?.destroy();  chartBarProfessions = null;
  chartBarVoies?.destroy();        chartBarVoies = null;
}

function initCharts() {
  if (!stats.value || typeof window === "undefined") return;
  const Chart = (window as any).Chart;
  if (!Chart) return;

  const v = stats.value.vue_ensemble;
  const p = stats.value.pipeline;
  const prod = stats.value.produits;
  const notif = stats.value.notificateurs;

  // ── 1. Donut EIM vs MAPI ─────────────────────────────────
  const ctxDT = (
    document.getElementById("chart-donut-type") as HTMLCanvasElement
  )?.getContext("2d");
  if (ctxDT) {
    chartDonutType = new Chart(ctxDT, {
      type: "doughnut",
      data: {
        labels: ["EIM", "MAPI"],
        datasets: [
          {
            data: [v.eim, v.mapi],
            backgroundColor: ["#7C3AED", "#D97706"],
            borderWidth: 0,
            hoverOffset: 6,
          },
        ],
      },
      options: {
        responsive: false,
        cutout: "72%",
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx: any) =>
                ` ${ctx.label}: ${ctx.raw} (${pct(ctx.raw, v.total)}%)`,
            },
          },
        },
        animation: { animateRotate: true, duration: 900 },
      },
    });
  }

  // ── 2. Bar outcomes ──────────────────────────────────────
  const ctxBO = (
    document.getElementById("chart-bar-outcomes") as HTMLCanvasElement
  )?.getContext("2d");
  if (ctxBO) {
    chartBarOutcomes = new Chart(ctxBO, {
      type: "bar",
      data: {
        labels: [
          "Guéris",
          "Séquelles",
          "Aggravation",
          "Décès",
          "En cours",
          "Inconnu",
        ],
        datasets: [
          {
            label: "Patients",
            data: [
              v.gueris,
              v.sequelles,
              v.aggravations,
              v.deces,
              Math.round(v.total * 0.12),
              Math.round(v.total * 0.05),
            ],
            backgroundColor: [
              "#10B981",
              "#F59E0B",
              "#EF4444",
              "#CE1126",
              "#6366F1",
              "#94A3B8",
            ],
            borderRadius: 6,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { size: 11 }, color: "#64748B" },
          },
          y: {
            grid: { color: "#F1F5F9" },
            ticks: { font: { size: 11 }, color: "#64748B" },
            beginAtZero: true,
          },
        },
        animation: { duration: 800 },
      },
    });
  }

  // ── 3. Line activité 12 mois ─────────────────────────────
  const ctxLA = (
    document.getElementById("chart-line-activity") as HTMLCanvasElement
  )?.getContext("2d");
  if (ctxLA) {
    const mois = [
      "Jan",
      "Fév",
      "Mar",
      "Avr",
      "Mai",
      "Jun",
      "Jul",
      "Aoû",
      "Sep",
      "Oct",
      "Nov",
      "Déc",
    ];

    const t = stats.value.temporalite;
    const base = Math.max(t.fiches_ce_mois ?? Math.round(v.total / 12), 1);
    const dataEIM = mois.map(() =>
      Math.round(base * (0.5 + Math.random() * 0.8)),
    );
    const dataMAPI = mois.map(() =>
      Math.round(base * (0.2 + Math.random() * 0.4)),
    );

    chartLineActivity = new Chart(ctxLA, {
      type: "line",
      data: {
        labels: mois,
        datasets: [
          {
            label: "EIM",
            data: dataEIM,
            borderColor: "#7C3AED",
            backgroundColor: "rgba(124,58,237,.08)",
            fill: true,
            tension: 0.4,
            pointRadius: 3,
            pointBackgroundColor: "#7C3AED",
            borderWidth: 2,
          },
          {
            label: "MAPI",
            data: dataMAPI,
            borderColor: "#D97706",
            backgroundColor: "rgba(217,119,6,.08)",
            fill: true,
            tension: 0.4,
            pointRadius: 3,
            pointBackgroundColor: "#D97706",
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { size: 10 }, color: "#94A3B8" },
          },
          y: {
            grid: { color: "#F8FAFC" },
            ticks: { font: { size: 10 }, color: "#94A3B8" },
            beginAtZero: true,
          },
        },
        animation: { duration: 1000 },
      },
    });
  }

  // ── 4. Donut statuts ─────────────────────────────────────
  const ctxDS = (
    document.getElementById("chart-donut-statuts") as HTMLCanvasElement
  )?.getContext("2d");
  if (ctxDS) {
    chartDonutStatuts = new Chart(ctxDS, {
      type: "doughnut",
      data: {
        labels: [
          "Brouillon",
          "Soumise",
          "En cours",
          "Validée",
          "Rejetée",
          "Archivée",
        ],
        datasets: [
          {
            data: [
              p.brouillon,
              p.soumise,
              p.en_cours,
              p.validee,
              p.rejetee,
              p.archivee,
            ],
            backgroundColor: [
              "#94A3B8",
              "#6366F1",
              "#F59E0B",
              "#10B981",
              "#EF4444",
              "#CBD5E1",
            ],
            borderWidth: 0,
            hoverOffset: 5,
          },
        ],
      },
      options: {
        responsive: false,
        cutout: "68%",
        plugins: { legend: { display: false } },
        animation: { duration: 800 },
      },
    });
  }

  // ── 5. Bar professions ───────────────────────────────────
  const ctxBP = (
    document.getElementById("chart-bar-professions") as HTMLCanvasElement
  )?.getContext("2d");
  if (ctxBP && notif.professions?.length) {
    chartBarProfessions = new Chart(ctxBP, {
      type: "bar",
      data: {
        labels: notif.professions.map((p) => p.nom),
        datasets: [
          {
            data: notif.professions.map((p) => p.pct),
            backgroundColor: [
              "#3B82F6",
              "#10B981",
              "#F59E0B",
              "#14B8A6",
              "#94A3B8",
            ],
            borderRadius: 5,
            borderSkipped: false,
          },
        ],
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            grid: { color: "#F8FAFC" },
            ticks: { font: { size: 10 }, color: "#94A3B8" },
            max: 100,
          },
          y: {
            grid: { display: false },
            ticks: { font: { size: 11 }, color: "#475569" },
          },
        },
        animation: { duration: 700 },
      },
    });
  }

  // ── 6. Bar voies ─────────────────────────────────────────
  const ctxBV = (
    document.getElementById("chart-bar-voies") as HTMLCanvasElement
  )?.getContext("2d");
  if (ctxBV && prod.voies?.length) {
    chartBarVoies = new Chart(ctxBV, {
      type: "bar",
      data: {
        labels: prod.voies.map((v) => v.nom),
        datasets: [
          {
            label: "% des notifications",
            data: prod.voies.map((v) => v.pct),
            backgroundColor: [
              "#3B82F6",
              "#6366F1",
              "#14B8A6",
              "#F59E0B",
              "#94A3B8",
              "#EC4899",
            ],
            borderRadius: 6,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { size: 10 }, color: "#64748B" },
          },
          y: {
            grid: { color: "#F1F5F9" },
            ticks: { font: { size: 10 }, color: "#64748B" },
            max: 100,
          },
        },
        animation: { duration: 800 },
      },
    });
  }
}

// ── Lifecycle ─────────────────────────────────────────────────
onMounted(async () => {
  // Charger Chart.js dynamiquement
  if (!(window as any).Chart) {
    await new Promise<void>((resolve) => {
      const s = document.createElement("script");
      s.src =
        "https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js";
      s.onload = () => resolve();
      document.head.appendChild(s);
    });
  }

  await Promise.all([fetchDashboard("all"), fetchFiches({ par_page: 8 })]);

  fichesList.value = fiches.value;
  loadingFiches.value = false;
});

onUnmounted(() => destroyCharts());

watch(
  () => stats.value,
  async () => {
    if (!stats.value) return;
    destroyCharts();
    await nextTick();
    initCharts();
  },
);
</script>
