<template>
  <div class="carto-wrap">

    <!-- ── PANNEAU FILTRES ─────────────────────────────────── -->
    <aside class="carto-panel" :class="{ 'carto-panel--collapsed': panelCollapsed }">

      <div class="carto-panel-header">
        <div class="carto-panel-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round" width="16" height="16">
            <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/>
            <line x1="9" y1="3" x2="9" y2="18"/>
            <line x1="15" y1="6" x2="15" y2="21"/>
          </svg>
          Cartographie
        </div>
      </div>

      <div class="carto-panel-body">

        <!-- Compteur -->
        <div class="carto-count">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round" width="13" height="13">
            <circle cx="12" cy="10" r="3"/>
            <path d="M12 21.7C17.3 17 20 13 20 10a8 8 0 1 0-16 0c0 3 2.7 6.9 8 11.7z"/>
          </svg>
          <span v-if="loading">Chargement…</span>
          <span v-else>{{ ficheCount }} fiche{{ ficheCount !== 1 ? 's' : '' }} géolocalisée{{ ficheCount !== 1 ? 's' : '' }}</span>
        </div>

        <!-- Type de vigilance -->
        <div class="carto-filter-group">
          <div class="carto-filter-label">Type de vigilance</div>
          <div class="carto-type-btns">
            <button class="carto-type-btn"
              :class="{ active: filters.type_vigilance === '' }"
              @click="setFilter('type_vigilance', '')">Tous</button>
            <button class="carto-type-btn carto-type-btn--eim"
              :class="{ active: filters.type_vigilance === 'EIM' }"
              @click="setFilter('type_vigilance', 'EIM')">EIM</button>
            <button class="carto-type-btn carto-type-btn--mapi"
              :class="{ active: filters.type_vigilance === 'MAPI' }"
              @click="setFilter('type_vigilance', 'MAPI')">MAPI</button>
          </div>
        </div>

        <!-- Statut -->
        <div class="carto-filter-group">
          <div class="carto-filter-label">Statut</div>
          <select class="carto-select" v-model="filters.statut" @change="loadMarkers">
            <option value="">Tous les statuts</option>
            <option value="brouillon">Brouillon</option>
            <option value="soumise">Soumise</option>
            <option value="en_cours">En cours</option>
            <option value="validee">Validée</option>
            <option value="rejetee">Rejetée</option>
            <option value="archivee">Archivée</option>
          </select>
        </div>

        <!-- Centre de santé -->
        <div class="carto-filter-group">
          <div class="carto-filter-label">Centre de santé</div>
          <select class="carto-select" v-model="filters.centre_sante_id" @change="loadMarkers">
            <option value="">Tous les centres</option>
            <option v-for="c in centres" :key="c.id" :value="c.id">{{ c.nom }}</option>
          </select>
        </div>

        <!-- Légende -->
        <div class="carto-legend">
          <div class="carto-legend-title">Légende</div>
          <div class="carto-legend-item">
            <span class="carto-dot carto-dot--eim"></span>
            EIM — Effet Indésirable Médicamenteux
          </div>
          <div class="carto-legend-item">
            <span class="carto-dot carto-dot--mapi"></span>
            MAPI — Manifestation Post-Vaccinale
          </div>
        </div>

        <!-- Réinitialiser -->
        <button v-if="hasActiveFilters" class="carto-reset-btn" @click="resetFilters">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round" width="13" height="13">
            <polyline points="1 4 1 10 7 10"/>
            <path d="M3.51 15a9 9 0 1 0 .49-4.14"/>
          </svg>
          Réinitialiser les filtres
        </button>

      </div>
    </aside>

    <!-- ── TAB FLOTTANT (toujours visible) ──────────────────── -->
    <button
      class="carto-tab"
      :style="{ left: panelCollapsed ? '48px' : '272px' }"
      :title="panelCollapsed ? 'Afficher les filtres' : 'Masquer les filtres'"
      @click="panelCollapsed = !panelCollapsed"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" stroke-linejoin="round" width="13" height="13">
        <polyline v-if="!panelCollapsed" points="15 18 9 12 15 6" />
        <polyline v-else                 points="9 18 15 12 9 6" />
      </svg>
    </button>

    <!-- ── CARTE ───────────────────────────────────────────── -->
    <div class="carto-map-wrap">
      <div ref="mapEl" class="carto-map" />

      <!-- Spinner overlay -->
      <Transition name="carto-fade">
        <div v-if="loading" class="carto-loading">
          <svg class="carto-spinner" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
            width="28" height="28">
            <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
          </svg>
        </div>
      </Transition>

      <!-- Message aucune donnée -->
      <Transition name="carto-fade">
        <div v-if="!loading && ficheCount === 0" class="carto-empty">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"
            stroke-linecap="round" stroke-linejoin="round" width="36" height="36">
            <circle cx="12" cy="10" r="3"/>
            <path d="M12 21.7C17.3 17 20 13 20 10a8 8 0 1 0-16 0c0 3 2.7 6.9 8 11.7z"/>
            <line x1="4" y1="4" x2="20" y2="20"/>
          </svg>
          <p>Aucune fiche géolocalisée<br>pour ces filtres</p>
        </div>
      </Transition>
    </div>

  </div>
</template>

<script setup lang="ts">
definePageMeta({})

const config  = useRuntimeConfig()
const auth    = useAuthStore()
const toast   = useToastStore()

const mapEl        = ref<HTMLElement | null>(null)
const loading      = ref(true)
const panelCollapsed = ref(false)
const ficheCount   = ref(0)
const centres      = ref<{ id: number; nom: string }[]>([])

const filters = reactive({
  type_vigilance:  '',
  statut:          '',
  centre_sante_id: '' as string | number,
})

const hasActiveFilters = computed(
  () => !!filters.type_vigilance || !!filters.statut || !!filters.centre_sante_id
)

let map: any = null
const activeMarkers: any[] = []

// ── Helpers API ───────────────────────────────────────────────
function apiGet(path: string) {
  return $fetch<any>(config.public.apiBase + path, {
    headers: { Authorization: `Bearer ${auth.token}`, Accept: 'application/json' },
  })
}

// ── Centres de santé (pour le filtre) ─────────────────────────
async function loadCentres() {
  try {
    const data = await apiGet('/centres-sante?par_page=500')
    centres.value = (data.data ?? []).map((c: any) => ({ id: c.id, nom: c.nom }))
  } catch {
    // silencieux — filtre reste vide
  }
}

// ── Marqueurs ─────────────────────────────────────────────────
function clearMarkers() {
  activeMarkers.forEach(m => m.remove())
  activeMarkers.length = 0
}

async function loadMarkers() {
  if (!map) return
  loading.value = true
  clearMarkers()

  try {
    const params = new URLSearchParams()
    if (filters.type_vigilance)  params.set('type_vigilance',  String(filters.type_vigilance))
    if (filters.statut)          params.set('statut',          filters.statut)
    if (filters.centre_sante_id) params.set('centre_sante_id', String(filters.centre_sante_id))

    const fiches = await apiGet(`/fiches/carte?${params}`)
    ficheCount.value = fiches.length

    const mgl = (await import('maplibre-gl')).default

    for (const f of fiches) {
      const isEim  = f.type_vigilance === 'EIM'
      const color  = isEim ? '#009a44' : '#3b82f6'
      const border = isEim ? '#007a35' : '#1d4ed8'

      // Élément HTML du marqueur
      const el = document.createElement('div')
      el.style.cssText = [
        'width:14px', 'height:14px', 'border-radius:50%',
        `background:${color}`, `border:2.5px solid ${border}`,
        'box-shadow:0 1px 5px rgba(0,0,0,0.4)',
        'cursor:pointer', 'transition:transform .15s',
      ].join(';')
      el.addEventListener('mouseenter', () => { el.style.transform = 'scale(1.5)' })
      el.addEventListener('mouseleave', () => { el.style.transform = 'scale(1)' })

      // Popup HTML
      const centre = f.notificateur?.centre_sante
      const popup  = new mgl.Popup({
        closeButton: true,
        closeOnClick: false,
        offset: 14,
        maxWidth: '270px',
        className: 'carto-mgl-popup',
      }).setHTML(`
        <div class="cp-wrap">
          <div class="cp-header">
            <span class="cp-code">${f.code_fiche ?? '—'}</span>
            <span class="cp-type cp-type--${f.type_vigilance?.toLowerCase()}">${f.type_vigilance_label ?? ''}</span>
          </div>
          <div class="cp-statut">${f.statut_label ?? ''}</div>
          ${f.evenement_libelle ? `<div class="cp-evt">${f.evenement_libelle}</div>` : ''}
          ${f.notificateur ? `
            <div class="cp-notif">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round" width="11" height="11">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              <div>
                <div class="cp-notif-name">${f.notificateur.nom_complet}</div>
                <div class="cp-notif-prof">${f.notificateur.profession_label}</div>
              </div>
            </div>
          ` : ''}
          ${centre ? `
            <div class="cp-centre">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round" width="11" height="11">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                <polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
              ${centre.nom}
            </div>
          ` : ''}
          <div class="cp-coords">${f.latitude.toFixed(5)}, ${f.longitude.toFixed(5)}</div>
        </div>
      `)

      const marker = new mgl.Marker({ element: el })
        .setLngLat([f.longitude, f.latitude])
        .setPopup(popup)
        .addTo(map)

      activeMarkers.push(marker)
    }
  } catch {
    toast.error('Impossible de charger les données cartographiques.', 'Erreur')
  } finally {
    loading.value = false
  }
}

// ── Filtres ───────────────────────────────────────────────────
function setFilter(key: keyof typeof filters, value: string) {
  (filters as any)[key] = value
  loadMarkers()
}

function resetFilters() {
  filters.type_vigilance  = ''
  filters.statut          = ''
  filters.centre_sante_id = ''
  loadMarkers()
}

// ── Initialisation ────────────────────────────────────────────
onMounted(async () => {
  await loadCentres()

  const mgl = (await import('maplibre-gl')).default

  map = new mgl.Map({
    container: mapEl.value!,
    style: {
      version: 8,
      sources: {
        osm: {
          type: 'raster',
          tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
          tileSize: 256,
          attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>',
        },
      },
      layers: [{ id: 'osm', type: 'raster', source: 'osm', minzoom: 0, maxzoom: 22 }],
    },
    center: [15.28, -4.27], // Brazzaville
    zoom: 5,
  })

  map.addControl(new mgl.NavigationControl(),               'top-right')
  map.addControl(new mgl.ScaleControl({ unit: 'metric' }), 'bottom-right')
  map.addControl(new mgl.FullscreenControl(),              'top-right')

  map.on('load', loadMarkers)
})

onUnmounted(() => {
  clearMarkers()
  map?.remove()
  map = null
})
</script>

<!-- CSS MapLibre (global obligatoire) -->
<style>
@import 'maplibre-gl/dist/maplibre-gl.css';

/* ── Popup MapLibre — styles globaux ─── */
.carto-mgl-popup .maplibregl-popup-content {
  padding: 0;
  border-radius: 12px;
  box-shadow: 0 8px 30px rgba(0,0,0,0.18);
  overflow: hidden;
  font-family: inherit;
}
.carto-mgl-popup .maplibregl-popup-tip { display: none; }
.carto-mgl-popup .maplibregl-popup-close-button {
  top: 6px; right: 8px;
  font-size: 16px; color: #94a3b8;
  background: none; border: none; cursor: pointer;
}

/* ── Contenu popup ─── */
.cp-wrap { padding: 14px 16px; min-width: 220px; }
.cp-header { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.cp-code { font-size: 0.82rem; font-weight: 700; color: #0f172a; }
.cp-type { font-size: 0.68rem; font-weight: 700; padding: 2px 8px; border-radius: 99px; }
.cp-type--eim  { background: #dcfce7; color: #166534; }
.cp-type--mapi { background: #dbeafe; color: #1e40af; }
.cp-statut { font-size: 0.72rem; color: #64748b; margin-bottom: 6px; text-transform: capitalize; }
.cp-evt { font-size: 0.8rem; color: #334155; margin-bottom: 8px;
  border-left: 3px solid #e2e8f0; padding-left: 8px; font-style: italic; }
.cp-notif { display: flex; align-items: flex-start; gap: 6px; margin-bottom: 5px; color: #475569; }
.cp-notif svg { margin-top: 2px; flex-shrink: 0; color: #94a3b8; }
.cp-notif-name { font-size: 0.78rem; font-weight: 600; color: #0f172a; }
.cp-notif-prof { font-size: 0.7rem; color: #3b82f6; }
.cp-centre { display: flex; align-items: center; gap: 5px; font-size: 0.72rem; color: #64748b; margin-bottom: 6px; }
.cp-centre svg { color: #94a3b8; flex-shrink: 0; }
.cp-coords { font-size: 0.65rem; color: #94a3b8; margin-top: 4px; font-family: monospace; }
</style>

<style scoped>
/* ── Layout ──────────────────────────────────────────────── */
.carto-wrap {
  position: relative;
  display: flex;
  height: calc(100vh - 69px); /* hauteur db-page */
  overflow: hidden;
  margin: -24px; /* annule le padding db-page */
}

/* ── Panneau filtres ─────────────────────────────────────── */
.carto-panel {
  width: 272px;
  flex-shrink: 0;
  background: #fff;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  transition: width 0.25s ease;
  overflow: hidden;
  z-index: 10;
}
.carto-panel--collapsed {
  width: 48px;
}
.carto-panel--collapsed .carto-panel-body { display: none; }
.carto-panel--collapsed .carto-panel-title { opacity: 0; pointer-events: none; }

.carto-panel-header {
  display: flex;
  align-items: center;
  padding: 16px 14px;
  border-bottom: 1px solid #f1f5f9;
  flex-shrink: 0;
  overflow: hidden;
}
.carto-panel-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.88rem;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  transition: opacity 0.2s ease;
}

/* ── Tab flottant ── */
.carto-tab {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 30;
  width: 20px;
  height: 52px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-left: none;
  border-radius: 0 10px 10px 0;
  box-shadow: 3px 0 10px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #64748b;
  transition: left 0.25s ease, background 0.15s, color 0.15s;
  padding: 0;
}
.carto-tab:hover {
  background: #009a44;
  border-color: #009a44;
  color: #fff;
  box-shadow: 3px 0 14px rgba(0, 154, 68, 0.3);
}

.carto-panel-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px 14px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* Compteur */
.carto-count {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.78rem;
  font-weight: 600;
  color: #475569;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 8px 10px;
}
.carto-count svg { color: #009a44; flex-shrink: 0; }

/* Groupes de filtres */
.carto-filter-group { display: flex; flex-direction: column; gap: 7px; }
.carto-filter-label {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #94a3b8;
}

/* Boutons type */
.carto-type-btns { display: flex; gap: 5px; }
.carto-type-btn {
  flex: 1;
  padding: 6px 0;
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  background: #fff;
  font-size: 0.75rem;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  transition: all 0.15s;
}
.carto-type-btn:hover { border-color: #cbd5e1; background: #f8fafc; }
.carto-type-btn.active { background: #0f172a; border-color: #0f172a; color: #fff; }
.carto-type-btn--eim.active  { background: #009a44; border-color: #009a44; }
.carto-type-btn--mapi.active { background: #3b82f6; border-color: #3b82f6; }

/* Select */
.carto-select {
  width: 100%;
  padding: 8px 10px;
  border: 1.5px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.8rem;
  color: #334155;
  background: #fff;
  cursor: pointer;
  outline: none;
  transition: border-color 0.15s;
}
.carto-select:focus { border-color: #009a44; }

/* Légende */
.carto-legend { display: flex; flex-direction: column; gap: 7px; }
.carto-legend-title {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #94a3b8;
}
.carto-legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.78rem;
  color: #475569;
}
.carto-dot {
  width: 12px; height: 12px;
  border-radius: 50%;
  flex-shrink: 0;
  border: 2px solid rgba(0,0,0,0.15);
}
.carto-dot--eim  { background: #009a44; }
.carto-dot--mapi { background: #3b82f6; }

/* Bouton reset */
.carto-reset-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  padding: 8px;
  border: 1.5px dashed #e2e8f0;
  border-radius: 8px;
  background: none;
  font-size: 0.75rem;
  font-weight: 600;
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.15s;
}
.carto-reset-btn:hover { border-color: #ef4444; color: #ef4444; background: #fef2f2; }

/* ── Carte ───────────────────────────────────────────────── */
.carto-map-wrap {
  flex: 1;
  position: relative;
  overflow: hidden;
}
.carto-map { width: 100%; height: 100%; }

/* Spinner */
.carto-loading {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255,255,255,0.6);
  backdrop-filter: blur(2px);
  z-index: 50;
}
.carto-spinner {
  animation: carto-spin 0.8s linear infinite;
  color: #009a44;
}
@keyframes carto-spin { to { transform: rotate(360deg); } }

/* Message vide */
.carto-empty {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  background: rgba(255,255,255,0.92);
  backdrop-filter: blur(4px);
  border-radius: 16px;
  padding: 24px 32px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.1);
  text-align: center;
  color: #94a3b8;
  pointer-events: none;
  z-index: 40;
}
.carto-empty p { font-size: 0.82rem; line-height: 1.5; margin: 0; }

/* Transitions */
.carto-fade-enter-active, .carto-fade-leave-active { transition: opacity 0.2s; }
.carto-fade-enter-from, .carto-fade-leave-to { opacity: 0; }
</style>
