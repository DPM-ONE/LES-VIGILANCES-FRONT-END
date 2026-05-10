<template>
  <div class="fd-page">

    <!-- ══════ EN-TÊTE STICKY ══════ -->
    <div class="fd-header">
      <div class="fd-header-inner">

        <div class="fd-header-left">
          <NuxtLink to="/dashboard" class="fd-back-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
              stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Tableau de bord
          </NuxtLink>

          <div class="fd-header-title-block">
            <div v-if="loading" class="fd-skel" style="width:200px;height:22px;border-radius:6px" />
            <template v-else>
              <h1 class="fd-title">
                Fiche
                <span v-if="fiche" class="fd-code-pill">{{ fiche.code_fiche }}</span>
              </h1>
            </template>
            <div class="fd-header-badges">
              <template v-if="loading">
                <div class="fd-skel" style="width:52px;height:20px;border-radius:99px" />
                <div class="fd-skel" style="width:72px;height:20px;border-radius:99px" />
              </template>
              <template v-else-if="fiche">
                <span class="fi-badge" :class="`fi-badge-${fiche.type_vigilance}`">
                  {{ fiche.type_vigilance }}
                </span>
                <span class="fi-badge" :class="`fi-badge-${fiche.statut}`">
                  {{ fiche.statut_label }}
                </span>
                <span v-if="fiche.evaluation?.est_grave" class="fi-badge fi-badge-grave">
                  ⚠ Grave
                </span>
              </template>
            </div>
          </div>
        </div>

        <div v-if="fiche && !loading && fiche.can_edit" class="fd-header-right">
          <NuxtLink :to="`/fiches/${fiche.id}/modifier`" class="fd-edit-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" width="14" height="14">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            Modifier / Consulter
          </NuxtLink>
        </div>

      </div>
    </div>

    <!-- ══════ SKELETON ══════ -->
    <div v-if="loading" class="fd-body">
      <div class="fd-skeleton-wrap">
        <div v-for="i in 4" :key="i" class="fd-section fd-skel-section">
          <div class="fd-skel" style="width:160px;height:14px;margin-bottom:14px;border-radius:4px" />
          <div class="fd-detail-grid">
            <div v-for="j in 4" :key="j" class="fd-detail-field">
              <div class="fd-skel" style="width:80px;height:10px;margin-bottom:6px;border-radius:3px" />
              <div class="fd-skel" style="width:100%;height:14px;border-radius:4px" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ══════ ERREUR ══════ -->
    <div v-else-if="error" class="fd-body">
      <div class="fd-error-card">
        <div class="fd-error-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round" width="28" height="28">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <div class="fd-error-title">Fiche introuvable</div>
        <p class="fd-error-sub">{{ error }}</p>
        <NuxtLink to="/dashboard" class="fd-back-btn" style="margin-top:16px;display:inline-flex">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
            stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Retour au tableau de bord
        </NuxtLink>
      </div>
    </div>

    <!-- ══════ CONTENU ══════ -->
    <div v-else-if="fiche" class="fd-body">

      <!-- ─── Notificateur ─── -->
      <div class="fd-section">
        <div class="fd-section-header">
          <span class="fd-section-icon fd-icon-blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" width="15" height="15">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </span>
          <span class="fd-section-title">Notificateur</span>
        </div>
        <!-- Avatar / photo -->
        <div v-if="fiche.notificateur" class="fd-notif-card">
          <div class="fd-notif-avatar-wrap">
            <img
              v-if="fiche.notificateur.photo_url"
              :src="fiche.notificateur.photo_url"
              :alt="fiche.notificateur.nom_complet"
              class="fd-notif-photo"
            />
            <div v-else class="fd-notif-avatar">
              {{ fiche.notificateur.nom_complet.split(' ').map(w => w[0]).slice(0,2).join('') }}
            </div>
          </div>
          <div class="fd-notif-info">
            <div class="fd-notif-name">{{ fiche.notificateur.nom_complet }}</div>
            <div class="fd-notif-profession">{{ fiche.notificateur.profession_label_complet || fiche.notificateur.profession_label }}</div>
            <div v-if="fiche.notificateur.centre_sante" class="fd-notif-centre">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round" width="11" height="11">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                <polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
              {{ fiche.notificateur.centre_sante.nom }}
              <span v-if="fiche.notificateur.centre_sante.localisation" style="color:#94a3b8">
                · {{ fiche.notificateur.centre_sante.localisation }}
              </span>
            </div>
          </div>
        </div>
        <div v-else class="fd-detail-grid">
          <div class="fd-detail-field" style="grid-column: span 2">
            <div class="fd-field-value" style="color:#94a3b8">Aucun notificateur associé</div>
          </div>
        </div>
      </div>

      <!-- ─── GPS ─── -->
      <div v-if="fiche.gps" class="fd-section fd-gps-section">
        <div class="fd-section-header">
          <span class="fd-section-icon fd-icon-sky">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" width="15" height="15">
              <circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>
              <path d="M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12"/>
            </svg>
          </span>
          <span class="fd-section-title">Coordonnées GPS</span>
        </div>
        <div class="fd-gps-coords">
          <div class="fd-gps-coord-item">
            <div class="fd-field-label">Latitude</div>
            <div class="fd-field-value fd-field-mono">{{ fiche.gps.latitude.toFixed(6) }}°</div>
          </div>
          <div class="fd-gps-coord-item">
            <div class="fd-field-label">Longitude</div>
            <div class="fd-field-value fd-field-mono">{{ fiche.gps.longitude.toFixed(6) }}°</div>
          </div>
          <div class="fd-gps-coord-item">
            <div class="fd-field-label">Coordonnées</div>
            <div class="fd-field-value fd-field-mono">{{ fiche.gps.coordonnees }}</div>
          </div>
          <a
            :href="fiche.gps.google_maps_url"
            target="_blank"
            rel="noopener noreferrer"
            class="fd-gps-maps-btn"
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
      </div>

      <!-- ─── Bloc A — Patient ─── -->
      <div class="fd-section">
        <div class="fd-section-header">
          <span class="fd-section-icon fd-icon-green">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" width="15" height="15">
              <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3" />
              <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4" />
              <circle cx="20" cy="10" r="2" />
            </svg>
          </span>
          <span class="fd-section-title">Bloc A — Patient</span>
        </div>
        <div class="fd-detail-grid">
          <div class="fd-detail-field">
            <div class="fd-field-label">Identité (pseudonymisée)</div>
            <div class="fd-field-value fd-field-mono">{{ fiche.patient?.identite || '—' }}</div>
          </div>
          <div class="fd-detail-field">
            <div class="fd-field-label">Sexe</div>
            <div class="fd-field-value">{{ fiche.patient?.sexe_label ?? '—' }}</div>
          </div>
          <div class="fd-detail-field">
            <div class="fd-field-label">Âge</div>
            <div class="fd-field-value">
              {{ fiche.patient?.age ? `${fiche.patient.age} ${fiche.patient.age_unite_label}` : '—' }}
            </div>
          </div>
          <div class="fd-detail-field">
            <div class="fd-field-label">Grossesse</div>
            <span class="fi-detail-bool" :class="fiche.patient?.grossesse ? 'oui' : 'non'">
              {{ fiche.patient?.grossesse
                ? `Oui${fiche.patient.age_gestationnel_sa ? ` (${fiche.patient.age_gestationnel_sa} SA)` : ''}`
                : 'Non' }}
            </span>
          </div>
          <div v-if="fiche.patient?.localite" class="fd-detail-field">
            <div class="fd-field-label">Localité</div>
            <div class="fd-field-value">📍 {{ fiche.patient.localite }}</div>
          </div>
          <div v-if="fiche.patient?.telephone" class="fd-detail-field">
            <div class="fd-field-label">Téléphone</div>
            <div class="fd-field-value">{{ formatPhone(fiche.patient.telephone) }}</div>
          </div>
          <div v-if="fiche.patient?.antecedents" class="fd-detail-field" style="grid-column: span 2">
            <div class="fd-field-label">Antécédents</div>
            <div class="fd-field-value fd-field-multiline">{{ fiche.patient.antecedents }}</div>
          </div>
        </div>
      </div>

      <!-- ─── Bloc B — Événement ─── -->
      <div class="fd-section">
        <div class="fd-section-header">
          <span class="fd-section-icon fd-icon-amber">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" width="15" height="15">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </span>
          <span class="fd-section-title">Bloc B — Événement indésirable</span>
        </div>
        <div class="fd-detail-grid">
          <div class="fd-detail-field" style="grid-column: span 2">
            <div class="fd-field-label">Libellé</div>
            <div class="fd-field-value fd-field-emphasis">{{ fiche.evenement?.libelle ?? '—' }}</div>
          </div>
          <div class="fd-detail-field">
            <div class="fd-field-label">Date d'apparition</div>
            <div class="fd-field-value">
              {{ fiche.evenement?.date_apparition ? formatDate(fiche.evenement.date_apparition) : '—' }}
            </div>
          </div>
          <div class="fd-detail-field">
            <div class="fd-field-label">Délai d'apparition</div>
            <div class="fd-field-value">{{ fiche.evenement?.delai_formate ?? '—' }}</div>
          </div>
          <div v-if="fiche.evenement?.description" class="fd-detail-field" style="grid-column: span 2">
            <div class="fd-field-label">Description</div>
            <div class="fd-field-value fd-field-multiline">{{ fiche.evenement.description }}</div>
          </div>
          <div v-if="fiche.evenement?.diagnostics_differentiels" class="fd-detail-field" style="grid-column: span 2">
            <div class="fd-field-label">Diagnostics différentiels</div>
            <div class="fd-field-value fd-field-multiline">{{ fiche.evenement.diagnostics_differentiels }}</div>
          </div>
        </div>
      </div>

      <!-- ─── Bloc C — Conduite ─── -->
      <div class="fd-section">
        <div class="fd-section-header">
          <span class="fd-section-icon fd-icon-teal">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" width="15" height="15">
              <polyline points="9 11 12 14 22 4" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
          </span>
          <span class="fd-section-title">Bloc C — Conduite adoptée</span>
        </div>
        <div class="fd-bool-chips">
          <span class="fi-detail-bool" :class="fiche.conduite?.arret_produit ? 'oui' : 'non'">
            Arrêt produit : {{ fiche.conduite?.arret_produit ? 'Oui' : 'Non' }}
          </span>
          <span class="fi-detail-bool" :class="fiche.conduite?.reduction_dose ? 'oui' : 'non'">
            Réduction dose : {{ fiche.conduite?.reduction_dose ? 'Oui' : 'Non' }}
          </span>
          <span class="fi-detail-bool" :class="fiche.conduite?.traitement_correcteur ? 'oui' : 'non'">
            Traitement correcteur : {{ fiche.conduite?.traitement_correcteur ? 'Oui' : 'Non' }}
          </span>
          <span class="fi-detail-bool" :class="fiche.conduite?.hospitalisation ? 'oui' : 'non'">
            Hospitalisation : {{ fiche.conduite?.hospitalisation ? 'Oui' : 'Non' }}
          </span>
          <span v-if="fiche.conduite?.hospitalisation" class="fi-detail-bool"
            :class="fiche.conduite?.prolongation_hospit ? 'oui' : 'non'">
            Prolongation hospit. : {{ fiche.conduite?.prolongation_hospit ? 'Oui' : 'Non' }}
          </span>
        </div>
        <div v-if="fiche.conduite?.traitement_detail" class="fd-field-note">
          <strong>Détail traitement :</strong> {{ fiche.conduite.traitement_detail }}
        </div>
      </div>

      <!-- ─── Bloc D — Évaluation ─── -->
      <div class="fd-section">
        <div class="fd-section-header">
          <span class="fd-section-icon fd-icon-red">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" width="15" height="15">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          </span>
          <span class="fd-section-title">Bloc D — Évaluation</span>
        </div>
        <div class="fd-detail-grid">
          <div class="fd-detail-field">
            <div class="fd-field-label">Outcome</div>
            <div class="fd-field-value fd-field-emphasis">
              {{ fiche.evaluation?.outcome_label ?? '—' }}
              <span v-if="fiche.evaluation?.est_grave" class="fi-badge fi-badge-grave" style="margin-left:6px">
                ⚠ Grave
              </span>
            </div>
          </div>
          <div v-if="fiche.evaluation?.date" class="fd-detail-field">
            <div class="fd-field-label">Date d'évaluation</div>
            <div class="fd-field-value">{{ formatDate(fiche.evaluation.date!) }}</div>
          </div>
        </div>
      </div>

      <!-- ─── Bloc E — Contexte ─── -->
      <div class="fd-section">
        <div class="fd-section-header">
          <span class="fd-section-icon fd-icon-indigo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" width="15" height="15">
              <circle cx="12" cy="12" r="10" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
          </span>
          <span class="fd-section-title">Bloc E — Contexte</span>
        </div>
        <div class="fd-detail-grid">
          <div class="fd-detail-field">
            <div class="fd-field-label">Type de prescription</div>
            <div class="fd-field-value">{{ fiche.contexte?.type_prescription_label ?? '—' }}</div>
          </div>
          <div class="fd-detail-field">
            <div class="fd-field-label">Type de centre</div>
            <div class="fd-field-value">{{ fiche.contexte?.type_centre_label ?? '—' }}</div>
          </div>
          <div v-if="fiche.contexte?.strategie_vaccinale" class="fd-detail-field">
            <div class="fd-field-label">Stratégie vaccinale</div>
            <div class="fd-field-value">
              {{ fiche.contexte.strategie_vaccinale_label }}
              <span v-if="fiche.contexte.strategie_vaccinale_detail"
                style="color:#64748b;font-size:0.78rem;margin-left:4px">
                — {{ fiche.contexte.strategie_vaccinale_detail }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- ─── Bloc F — Plante médicinale ─── -->
      <div v-if="fiche.plante?.impliquee" class="fd-section">
        <div class="fd-section-header">
          <span class="fd-section-icon fd-icon-green">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" width="15" height="15">
              <path d="M12 22V12" /><path d="M5 12H2a10 10 0 0 0 20 0h-3" />
              <path d="M12 12C12 7 7 4 2 4c0 4.4 3.6 8 8 8" />
              <path d="M12 12c0-5 5-8 10-8-0 4.4-3.6 8-8 8" />
            </svg>
          </span>
          <span class="fd-section-title">Bloc F — Plante médicinale</span>
        </div>
        <div class="fd-detail-grid">
          <div class="fd-detail-field">
            <div class="fd-field-label">Nom de la plante</div>
            <div class="fd-field-value fd-field-emphasis">{{ fiche.plante?.nom ?? '—' }}</div>
          </div>
          <div class="fd-detail-field">
            <div class="fd-field-label">Mode de préparation</div>
            <div class="fd-field-value">{{ fiche.plante?.mode_label ?? '—' }}</div>
          </div>
          <div v-if="fiche.plante?.partie_quantite" class="fd-detail-field">
            <div class="fd-field-label">Partie / Quantité</div>
            <div class="fd-field-value">{{ fiche.plante.partie_quantite }}</div>
          </div>
          <div v-if="fiche.plante?.description" class="fd-detail-field" style="grid-column: span 2">
            <div class="fd-field-label">Description</div>
            <div class="fd-field-value fd-field-multiline">{{ fiche.plante.description }}</div>
          </div>
        </div>
      </div>

      <!-- ─── Bloc G — Imputabilité ─── -->
      <div class="fd-section">
        <div class="fd-section-header">
          <span class="fd-section-icon fd-icon-violet">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" width="15" height="15">
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </svg>
          </span>
          <span class="fd-section-title">Bloc G — Imputabilité (OMS)</span>
        </div>
        <div class="fd-detail-grid">
          <div class="fd-detail-field">
            <div class="fd-field-label">Rechallenge</div>
            <div class="fd-field-value">
              <template v-if="fiche.imputabilite?.rechallenge_positif != null">
                <span class="fi-detail-bool" :class="fiche.imputabilite.rechallenge_positif ? 'oui' : 'non'">
                  {{ fiche.imputabilite.rechallenge_positif ? 'POSITIF' : 'NÉGATIF' }}
                </span>
              </template>
              <span v-else style="color:#94a3b8;font-size:0.82rem">Non évalué</span>
            </div>
          </div>
          <div class="fd-detail-field">
            <div class="fd-field-label">Dechallenge</div>
            <div class="fd-field-value">
              <template v-if="fiche.imputabilite?.dechallenge_positif != null">
                <span class="fi-detail-bool" :class="fiche.imputabilite.dechallenge_positif ? 'oui' : 'non'">
                  {{ fiche.imputabilite.dechallenge_positif ? 'POSITIF' : 'NÉGATIF' }}
                </span>
              </template>
              <span v-else style="color:#94a3b8;font-size:0.82rem">Non évalué</span>
            </div>
          </div>
          <div v-if="fiche.imputabilite?.description_imputabilite" class="fd-detail-field" style="grid-column: span 2">
            <div class="fd-field-label">Description de l'imputabilité</div>
            <div class="fd-field-value fd-field-multiline">{{ fiche.imputabilite.description_imputabilite }}</div>
          </div>
        </div>
      </div>

      <!-- ─── Produits administrés ─── -->
      <div v-if="fiche.produits_administres?.length" class="fd-section">
        <div class="fd-section-header">
          <span class="fd-section-icon fd-icon-blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" width="15" height="15">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
          </span>
          <span class="fd-section-title">
            Produits administrés
            <span class="fd-count-badge">{{ fiche.produits_administres.length }}</span>
          </span>
        </div>
        <div class="fd-produits-list">
          <div v-for="(p, idx) in fiche.produits_administres" :key="p.id"
            class="fd-produit-card" :style="{ animationDelay: idx * 40 + 'ms' }">
            <div class="fd-produit-head">
              <div class="fd-produit-name">{{ p.nom_produit }}</div>
              <div class="fd-produit-tags">
                <span v-if="!p.est_diluant" class="fd-produit-tag fd-tag-suspect">Suspect #{{ p.ordre_suspicion }}</span>
                <span v-else class="fd-produit-tag fd-tag-diluant">Diluant</span>
              </div>
            </div>
            <div class="fd-produit-meta-grid">
              <div v-if="p.presentation" class="fd-produit-meta-item">
                <span class="fd-meta-label">Présentation</span><span class="fd-meta-value">{{ p.presentation }}</span>
              </div>
              <div v-if="p.fabricant" class="fd-produit-meta-item">
                <span class="fd-meta-label">Fabricant</span><span class="fd-meta-value">{{ p.fabricant }}</span>
              </div>
              <div v-if="p.numero_lot" class="fd-produit-meta-item">
                <span class="fd-meta-label">N° lot</span><span class="fd-meta-value fd-meta-mono">{{ p.numero_lot }}</span>
              </div>
              <div v-if="p.dose" class="fd-produit-meta-item">
                <span class="fd-meta-label">Dose</span><span class="fd-meta-value">{{ p.dose }}</span>
              </div>
              <div v-if="p.voie_label" class="fd-produit-meta-item">
                <span class="fd-meta-label">Voie</span><span class="fd-meta-value">{{ p.voie_label }}</span>
              </div>
              <div v-if="p.date_debut" class="fd-produit-meta-item">
                <span class="fd-meta-label">Début</span><span class="fd-meta-value">{{ formatDate(p.date_debut) }}</span>
              </div>
              <div v-if="p.date_arret" class="fd-produit-meta-item">
                <span class="fd-meta-label">Arrêt</span><span class="fd-meta-value">{{ formatDate(p.date_arret) }}</span>
              </div>
              <div v-if="p.motif_administration" class="fd-produit-meta-item" style="grid-column: span 2">
                <span class="fd-meta-label">Motif</span><span class="fd-meta-value">{{ p.motif_administration }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ─── Métadonnées ─── -->
      <div class="fd-metadata-bar">
        <span>Fiche créée le {{ formatDate(fiche.created_at) }}</span>
        <span v-if="fiche.updated_at && fiche.updated_at !== fiche.created_at">
          · Mise à jour le {{ formatDate(fiche.updated_at) }}
        </span>
      </div>

    </div>

    <!-- ══════ BARRE D'ACTIONS WORKFLOW ══════ -->
    <Transition name="fd-actions-slide">
      <div v-if="fiche && hasAnyAction" class="fd-actions-bar">
        <button v-if="canSoumettre" class="fd-action-btn fd-btn-soumettre" :disabled="!!transitioning" @click="doTransition('soumettre')">
          <svg v-if="transitioning === 'soumettre'" class="fd-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
          Soumettre
        </button>
        <button v-if="canPrendreEnCharge" class="fd-action-btn fd-btn-en-cours" :disabled="!!transitioning" @click="doTransition('en_cours')">
          <svg v-if="transitioning === 'en_cours'" class="fd-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
          Prendre en charge
        </button>
        <button v-if="canValider" class="fd-action-btn fd-btn-valider" :disabled="!!transitioning" @click="doTransition('valider')">
          <svg v-if="transitioning === 'valider'" class="fd-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
          Valider
        </button>
        <button v-if="canRejeter" class="fd-action-btn fd-btn-rejeter" :disabled="!!transitioning" @click="doTransition('rejeter')">
          <svg v-if="transitioning === 'rejeter'" class="fd-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
          Rejeter
        </button>
        <button v-if="canRenvoyer" class="fd-action-btn fd-btn-brouillon" :disabled="!!transitioning" @click="doTransition('brouillon')">
          <svg v-if="transitioning === 'brouillon'" class="fd-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
          Renvoyer en brouillon
        </button>
        <button v-if="canArchiver" class="fd-action-btn fd-btn-archiver" :disabled="!!transitioning" @click="doTransition('archiver')">
          <svg v-if="transitioning === 'archiver'" class="fd-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
          Archiver
        </button>
      </div>
    </Transition>

  </div>
</template>

<script setup lang="ts">
import type { FicheDetail } from '~/composables/useFiches'

definePageMeta({})

const route = useRoute()
const toast = useToastStore()
const auth  = useAuthStore()
const { formatPhone } = usePhone()
const id    = Number(route.params.id)

const role         = computed(() => auth.user?.role ?? 'agent')
const isAgent      = computed(() => role.value === 'agent')
const isValidateur = computed(() => role.value === 'validateur')
const isSuperAdmin = computed(() => role.value === 'super_admin')

const { fetchOneFiche, soumettreF, prendreEnChargeF, validerFiche, rejeterFiche, archiverFiche, renvoyerBrouillonF } = useFiches()

const fiche        = ref<FicheDetail | null>(null)
const loading      = ref(true)
const error        = ref<string | null>(null)
const transitioning = ref<string | false>(false)

const canSoumettre       = computed(() => (isAgent.value || isSuperAdmin.value)      && fiche.value?.transitions_autorisees.includes('soumise')   === true)
const canPrendreEnCharge = computed(() => (isValidateur.value || isSuperAdmin.value) && fiche.value?.transitions_autorisees.includes('en_cours')  === true)
const canValider         = computed(() => (isValidateur.value || isSuperAdmin.value) && fiche.value?.transitions_autorisees.includes('validee')   === true)
const canRejeter         = computed(() => (isValidateur.value || isSuperAdmin.value) && fiche.value?.transitions_autorisees.includes('rejetee')   === true)
const canRenvoyer        = computed(() => (isAgent.value || isSuperAdmin.value)      && fiche.value?.transitions_autorisees.includes('brouillon') === true)
const canArchiver        = computed(() => (isValidateur.value || isSuperAdmin.value) && fiche.value?.transitions_autorisees.includes('archivee')  === true)
const hasAnyAction       = computed(() => canSoumettre.value || canPrendreEnCharge.value || canValider.value || canRejeter.value || canRenvoyer.value || canArchiver.value)

onMounted(async () => {
  const result = await fetchOneFiche(id)
  loading.value = false
  if (!result) { error.value = "Cette fiche est introuvable ou vous n'y avez pas accès."; return }
  fiche.value = result
})

async function doTransition(action: string) {
  if (!fiche.value) return
  transitioning.value = action
  const map: Record<string, (id: number) => Promise<any>> = {
    soumettre: soumettreF, en_cours: prendreEnChargeF, valider: validerFiche,
    rejeter: rejeterFiche, archiver: archiverFiche,    brouillon: renvoyerBrouillonF,
  }
  const fn = map[action]
  if (!fn) { transitioning.value = false; return }
  const result = await fn(fiche.value.id)
  transitioning.value = false
  if (result.ok) {
    toast.success(`Fiche ${fiche.value.code_fiche} mise à jour.`, 'Succès ✓')
    const refreshed = await fetchOneFiche(id)
    if (refreshed) fiche.value = refreshed
  } else {
    toast.error((result as any).message ?? 'Transition impossible.', 'Erreur')
  }
}

function formatDate(d: string | null): string {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })
}
</script>

<style>
@import "../../../assets/css/fiches.css";
</style>

<style scoped>
.fd-page { display: flex; flex-direction: column; min-height: 100%; }
.fd-header { position: sticky; top: 0; z-index: 50; background: #fff; border-bottom: 1px solid #e2e8f0; box-shadow: 0 2px 12px rgba(15,23,42,0.06); animation: fdFadeDown 0.3s ease both; }
.fd-header-inner { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 20px; }
.fd-header-left { display: flex; align-items: center; gap: 18px; flex: 1; min-width: 0; }
.fd-back-btn { display: inline-flex; align-items: center; gap: 5px; padding: 7px 13px; border: 1.5px solid #e2e8f0; border-radius: 10px; background: #f8fafc; color: #475569; font-size: 0.8rem; font-weight: 600; text-decoration: none; white-space: nowrap; transition: all 0.16s ease; flex-shrink: 0; }
.fd-back-btn:hover { background: #fff; border-color: #009a44; color: #009a44; box-shadow: 0 0 0 3px rgba(0,154,68,0.08); }
.fd-back-btn svg { width: 14px; height: 14px; }
.fd-header-title-block { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.fd-title { font-family: var(--font-login); font-size: 1.25rem; font-weight: 800; color: #0f172a; margin: 0; display: flex; align-items: center; gap: 9px; }
.fd-code-pill { font-family: 'Courier New', monospace; font-size: 0.82em; background: #f1f5f9; border-radius: 6px; padding: 2px 8px; color: #334155; font-weight: 700; }
.fd-header-badges { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fd-header-right { flex-shrink: 0; }
.fd-edit-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 15px; border: 1.5px solid #e2e8f0; border-radius: 10px; background: #fff; color: #475569; font-size: 0.82rem; font-weight: 600; text-decoration: none; transition: all 0.16s ease; }
.fd-edit-btn:hover { background: #eff6ff; border-color: #93c5fd; color: #1d4ed8; }
.fd-body { flex: 1; padding: 20px; display: flex; flex-direction: column; gap: 16px; animation: fdFadeUp 0.35s ease both; }
.fd-skeleton-wrap { display: flex; flex-direction: column; gap: 16px; }
.fd-section { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 18px 20px; transition: box-shadow 0.18s; }
.fd-section:hover { box-shadow: 0 4px 20px rgba(15,23,42,0.06); }
.fd-skel-section { opacity: 0.6; }
.fd-section-header { display: flex; align-items: center; gap: 9px; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid #f1f5f9; }
.fd-section-title { font-size: 0.82rem; font-weight: 700; color: #0f172a; text-transform: uppercase; letter-spacing: 0.05em; display: flex; align-items: center; gap: 8px; }
.fd-count-badge { display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; background: #e2e8f0; border-radius: 99px; font-size: 0.7rem; font-weight: 700; color: #475569; }
.fd-section-icon { width: 28px; height: 28px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.fd-icon-blue   { background: #dbeafe; color: #1d4ed8; }
.fd-icon-green  { background: #dcfce7; color: #166534; }
.fd-icon-amber  { background: #fef3c7; color: #b45309; }
.fd-icon-teal   { background: #ccfbf1; color: #0f766e; }
.fd-icon-red    { background: #fee2e2; color: #b91c1c; }
.fd-icon-indigo { background: #e0e7ff; color: #4338ca; }
.fd-icon-violet { background: #ede9fe; color: #6d28d9; }
.fd-icon-sky    { background: #e0f2fe; color: #0284c7; }
/* ── GPS ── */
.fd-gps-section { border-color: #bae6fd; background: #f0f9ff; }
.fd-gps-coords {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr auto;
  gap: 12px 16px;
  align-items: end;
}
.fd-gps-coord-item { display: flex; flex-direction: column; gap: 4px; }
.fd-gps-maps-btn {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 7px 14px;
  background: #0284c7; color: #fff;
  border-radius: 9px; font-size: 0.78rem; font-weight: 600;
  text-decoration: none; white-space: nowrap;
  transition: background 0.15s, transform 0.13s;
}
.fd-gps-maps-btn:hover { background: #0369a1; transform: translateY(-1px); }
.fd-detail-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 20px; }
.fd-detail-field { display: flex; flex-direction: column; gap: 4px; }
.fd-field-label { font-size: 0.7rem; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.06em; }
.fd-field-value { font-size: 0.85rem; color: #1e293b; font-weight: 500; }
.fd-field-mono      { font-family: 'Courier New', monospace; font-weight: 700; }
.fd-field-emphasis  { font-weight: 600; color: #0f172a; }
.fd-field-multiline { white-space: pre-wrap; font-size: 0.8rem; line-height: 1.5; color: #334155; }
.fd-bool-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.fd-field-note { margin-top: 10px; font-size: 0.8rem; color: #475569; background: #f8fafc; border-left: 3px solid #e2e8f0; padding: 8px 12px; border-radius: 0 6px 6px 0; }
.fd-produits-list { display: flex; flex-direction: column; gap: 10px; }
.fd-produit-card { border: 1px solid #e2e8f0; border-radius: 10px; padding: 13px 15px; background: #fafbff; animation: fdFadeUp 0.3s ease both; }
.fd-produit-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.fd-produit-name { font-size: 0.9rem; font-weight: 700; color: #0f172a; }
.fd-produit-tags { display: flex; gap: 5px; flex-shrink: 0; }
.fd-produit-tag { padding: 2px 8px; border-radius: 99px; font-size: 0.68rem; font-weight: 700; }
.fd-tag-suspect { background: #fee2e2; color: #b91c1c; }
.fd-tag-diluant { background: #e0f2fe; color: #0369a1; }
.fd-produit-meta-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px 14px; }
.fd-produit-meta-item { display: flex; flex-direction: column; gap: 2px; }
.fd-meta-label { font-size: 0.67rem; font-weight: 600; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; }
.fd-meta-value { font-size: 0.78rem; color: #334155; }
.fd-meta-mono { font-family: 'Courier New', monospace; font-weight: 700; }
.fd-metadata-bar { font-size: 0.75rem; color: #94a3b8; text-align: right; padding: 4px 4px 12px; }
.fd-actions-bar { position: sticky; bottom: 0; background: #fff; border-top: 1px solid #e2e8f0; padding: 12px 20px; display: flex; gap: 8px; flex-wrap: wrap; align-items: center; box-shadow: 0 -4px 16px rgba(15,23,42,0.08); z-index: 40; }
.fd-action-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 18px; border-radius: 9px; border: none; font-size: 0.82rem; font-weight: 700; cursor: pointer; transition: all 0.16s ease; }
.fd-action-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.fd-btn-soumettre { background: #dbeafe; color: #1d4ed8; }
.fd-btn-soumettre:hover:not(:disabled) { background: #bfdbfe; }
.fd-btn-en-cours  { background: #fef3c7; color: #92400e; }
.fd-btn-en-cours:hover:not(:disabled)  { background: #fde68a; }
.fd-btn-valider   { background: #dcfce7; color: #166534; }
.fd-btn-valider:hover:not(:disabled)   { background: #bbf7d0; }
.fd-btn-rejeter   { background: #fee2e2; color: #b91c1c; }
.fd-btn-rejeter:hover:not(:disabled)   { background: #fecaca; }
.fd-btn-brouillon { background: #f1f5f9; color: #475569; }
.fd-btn-brouillon:hover:not(:disabled) { background: #e2e8f0; }
.fd-btn-archiver  { background: #ede9fe; color: #6d28d9; }
.fd-btn-archiver:hover:not(:disabled)  { background: #ddd6fe; }
.fd-error-card { text-align: center; padding: 60px 20px; background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; max-width: 440px; margin: 0 auto; }
.fd-error-icon { width: 56px; height: 56px; border-radius: 50%; background: #fef2f2; color: #dc2626; display: flex; align-items: center; justify-content: center; margin: 0 auto 14px; }
.fd-error-title { font-size: 1.1rem; font-weight: 700; color: #0f172a; margin-bottom: 8px; }
.fd-error-sub { font-size: 0.83rem; color: #64748b; }
.fd-skel { background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%); background-size: 200% 100%; animation: fdShimmer 1.4s infinite; }
.fd-spin { animation: fdSpin 0.8s linear infinite; }
.fd-actions-slide-enter-active { transition: all 0.28s cubic-bezier(0.34, 1.56, 0.64, 1); }
.fd-actions-slide-leave-active { transition: all 0.18s ease; }
.fd-actions-slide-enter-from, .fd-actions-slide-leave-to { transform: translateY(100%); opacity: 0; }
@keyframes fdShimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
@keyframes fdSpin    { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes fdFadeUp  { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
@keyframes fdFadeDown{ from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
@media (max-width: 640px) {
  .fd-detail-grid { grid-template-columns: minmax(0, 1fr); }
  .fd-detail-field[style*="span 2"] { grid-column: span 1 !important; }
  .fd-produit-meta-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .fd-header-inner { flex-wrap: wrap; gap: 10px; }
}

/* ── Card notificateur avec photo ─────────────────────── */
.fd-notif-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 16px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
}
.fd-notif-avatar-wrap { flex-shrink: 0; }
.fd-notif-photo {
  width: 64px;
  height: 64px;
  object-fit: cover;
  border-radius: 10px;
  border: 1.5px solid #e2e8f0;
  display: block;
}
.fd-notif-avatar {
  width: 64px;
  height: 64px;
  border-radius: 10px;
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: #fff;
  font-size: 1.3rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  letter-spacing: 1px;
}
.fd-notif-info { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.fd-notif-name { font-size: 1rem; font-weight: 700; color: #0f172a; }
.fd-notif-profession { font-size: 0.82rem; color: #3b82f6; font-weight: 500; }
.fd-notif-centre {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 0.78rem;
  color: #475569;
  margin-top: 2px;
}
</style>
