<template>
  <div class="db-shell">
    <!-- ══════════════════════ SIDEBAR ══════════════════════ -->
    <aside class="db-sidebar" :class="{ collapsed: sidebarCollapsed }">
      <!-- Bouton toggle — EN HAUT, dans le flux normal -->
      <div class="db-sidebar-toggle-row">
        <button
          class="db-sidebar-toggle"
          @click="toggleSidebar"
          :title="sidebarCollapsed ? 'Afficher le menu' : 'Réduire le menu'"
        >
          <!-- Icône flèche gauche quand ouvert, droite quand fermé -->
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline v-if="!sidebarCollapsed" points="15 18 9 12 15 6" />
            <polyline v-else points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      <!-- Contenu sidebar avec overflow hidden pour le texte -->
      <div class="db-sidebar-inner">
        <!-- Brand -->
        <div class="db-brand">
          <div class="db-brand-logo">
            <img
              v-if="!logoErr"
              src="/images/logo/android-chrome-192x192.png"
              alt="MSP"
              @error="logoErr = true"
            />
            <span v-else class="db-brand-logo-fallback">MSP</span>
          </div>
          <div class="db-brand-text">
            <div class="db-brand-name">Les Vigilances</div>
            <div class="db-brand-sub">République du Congo</div>
          </div>
        </div>

        <!-- Drapeau -->
        <div class="db-flag">
          <div class="db-flag-stripe" style="background: #009a44" />
          <div class="db-flag-stripe" style="background: #f7d000" />
          <div class="db-flag-stripe" style="background: #ce1126" />
        </div>

        <!-- Navigation principale -->
        <nav class="db-nav">
          <div class="db-nav-group">Principal</div>

          <NuxtLink
            to="/dashboard"
            class="db-nav-link"
            :class="{ active: route.path === '/dashboard' }"
            data-label="Tableau de bord"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
            </svg>
            <span class="db-nav-link-text">Tableau de bord</span>
          </NuxtLink>

          <NuxtLink
            to="/cartographie"
            class="db-nav-link"
            :class="{ active: route.path === '/cartographie' }"
            data-label="Cartographie"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round">
              <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/>
              <line x1="9" y1="3" x2="9" y2="18"/>
              <line x1="15" y1="6" x2="15" y2="21"/>
            </svg>
            <span class="db-nav-link-text">Cartographie</span>
          </NuxtLink>

          <div class="db-nav-group">Fiches</div>

          <NuxtLink
            to="/fiches"
            class="db-nav-link"
            :class="{
              active: route.path.startsWith('/fiches'),
            }"
            data-label="Toutes les fiches"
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
                d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
              />
              <polyline points="14 2 14 8 20 8" />
              <line x1="9" y1="13" x2="15" y2="13" />
              <line x1="9" y1="17" x2="15" y2="17" />
            </svg>
            <span class="db-nav-link-text">Toutes les fiches</span>
            <span v-if="pendingCount > 0" class="db-nav-badge">{{
              pendingCount
            }}</span>
          </NuxtLink>

          <div class="db-nav-group">Référentiel</div>

          <NuxtLink
            to="/centres-sante"
            class="db-nav-link"
            :class="{ active: route.path.startsWith('/centres-sante') }"
            data-label="Centres de santé"
          >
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
            <span class="db-nav-link-text">Centres de santé</span>
          </NuxtLink>
        </nav>

        <!-- Liens bas -->
        <div class="db-nav-bottom">

          <!-- Administration — super_admin uniquement -->
          <template v-if="authStore.user?.role === 'super_admin'">
            <div class="db-nav-group">Administration</div>

            <NuxtLink
              to="/utilisateurs"
              class="db-nav-link"
              :class="{ active: route.path.startsWith('/utilisateurs') }"
              data-label="Utilisateurs"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="9" cy="7" r="4" />
                <path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                <path d="M21 21v-2a4 4 0 0 0-3-3.87" />
              </svg>
              <span class="db-nav-link-text">Utilisateurs</span>
            </NuxtLink>

            <NuxtLink
              to="/notificateurs"
              class="db-nav-link"
              :class="{ active: route.path.startsWith('/notificateurs') }"
              data-label="Notificateurs"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              <span class="db-nav-link-text">Notificateurs</span>
            </NuxtLink>
          </template>

          <!-- Paramètres — tous les rôles -->
          <button
            class="db-nav-link db-nav-btn"
            :class="{ active: settingsOpen }"
            data-label="Paramètres"
            @click="settingsOpen = true"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
            <span class="db-nav-link-text">Paramètres</span>
          </button>
        </div>

        <!-- Utilisateur + Déconnexion -->
        <div class="db-user">
          <div class="db-user-avatar">{{ userInitials }}</div>
          <div class="db-user-info">
            <div class="db-user-name">
              {{ authStore.user?.name ?? "Utilisateur" }}
            </div>
            <div class="db-user-role">
              {{
                authStore.user?.role_label ??
                authStore.user?.notificateur?.profession_label ??
                "Agent notificateur"
              }}
            </div>
          </div>
          <button
            class="db-logout-btn"
            @click="showLogoutModal = true"
            title="Se déconnecter"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
      </div>
      <!-- /db-sidebar-inner -->
    </aside>

    <!-- ══════════════════════ CONTENU PRINCIPAL ══════════════ -->
    <div class="db-main" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
      <header class="db-topbar">
        <div class="db-topbar-left">
          <h2>{{ pageTitle }}</h2>
          <p>{{ currentDate }}</p>
        </div>
        <div class="db-topbar-right">
          <div class="db-republic-badge">
            <div class="mini-flag">
              <span style="background: #009a44" />
              <span style="background: #f7d000" />
              <span style="background: #ce1126" />
            </div>
            <p>République du Congo</p>
          </div>
        </div>
      </header>

      <main class="db-page">
        <slot />
      </main>
    </div>

    <!-- ══════════════════════ DRAWER PARAMÈTRES ════════════ -->
    <Transition name="modal-fade">
      <div v-if="settingsOpen" class="sp-overlay" @click.self="closeSettings">
        <Transition name="sp-slide">
          <div v-if="settingsOpen" class="sp-drawer">

            <!-- En-tête -->
            <div class="sp-header">
              <div class="sp-header-title">Paramètres</div>
              <button class="sp-close" @click="closeSettings">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <!-- Onglets -->
            <div class="sp-tabs">
              <button v-for="t in settingsTabs" :key="t.id" class="sp-tab" :class="{ active: settingsTab === t.id, 'sp-tab-logs': t.id === 'logs' }" @click="settingsTab = t.id as 'profil' | 'general' | 'apropos' | 'logs'">
                {{ t.label }}
              </button>
            </div>

            <!-- ── PROFIL ── -->
            <div v-if="settingsTab === 'profil'" class="sp-body">

              <!-- Avatar circulaire -->
              <div class="sp-avatar-section">
                <div class="sp-avatar-wrap">
                  <img v-if="photoPreviewSettings || authStore.user?.notificateur?.photo_url"
                    :src="photoPreviewSettings || authStore.user?.notificateur?.photo_url || ''"
                    class="sp-avatar-img" alt="Photo de profil" />
                  <div v-else class="sp-avatar-initials">{{ userInitials }}</div>
                  <label class="sp-avatar-overlay" title="Changer la photo">
                    <input type="file" accept=".jpg,.jpeg,.png" class="sp-file-input" @change="onSettingsPhotoChange" />
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18">
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                      <circle cx="12" cy="13" r="4"/>
                    </svg>
                  </label>
                </div>
                <div class="sp-avatar-info">
                  <div class="sp-avatar-name">{{ authStore.user?.name }}</div>
                  <div class="sp-avatar-role">{{ authStore.user?.role_label }}</div>
                  <button v-if="photoPreviewSettings" class="sp-save-photo-btn" :disabled="savingPhoto" @click="saveSettingsPhoto">
                    <svg v-if="savingPhoto" class="sp-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="13" height="13"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                    {{ savingPhoto ? 'Enregistrement…' : 'Enregistrer la photo' }}
                  </button>
                </div>
              </div>

              <!-- Infos compte -->
              <div class="sp-section">
                <div class="sp-section-title">Compte</div>
                <div class="sp-info-grid">
                  <div class="sp-info-row">
                    <span class="sp-info-label">Nom</span>
                    <span class="sp-info-value">{{ authStore.user?.name ?? '—' }}</span>
                  </div>
                  <div class="sp-info-row">
                    <span class="sp-info-label">Email</span>
                    <span class="sp-info-value">{{ authStore.user?.email ?? '—' }}</span>
                  </div>
                  <div class="sp-info-row">
                    <span class="sp-info-label">Rôle</span>
                    <span class="sp-info-value">
                      <span class="sp-role-badge" :class="`sp-role-${authStore.user?.role}`">{{ authStore.user?.role_label }}</span>
                    </span>
                  </div>
                </div>
              </div>

              <!-- Notificateur associé -->
              <div v-if="authStore.user?.notificateur" class="sp-section">
                <div class="sp-section-title">Notificateur associé</div>
                <div class="sp-notif-card">
                  <div class="sp-notif-header">
                    <div class="sp-notif-avatar-sm">
                      <img v-if="authStore.user.notificateur.photo_url && !photoPreviewSettings"
                        :src="authStore.user.notificateur.photo_url"
                        class="sp-notif-photo-sm" alt="" />
                      <span v-else>{{ authStore.user.notificateur.nom_complet.split(' ').map((w:string)=>w[0]).slice(0,2).join('') }}</span>
                    </div>
                    <div>
                      <div class="sp-notif-name">{{ authStore.user.notificateur.nom_complet }}</div>
                      <div class="sp-notif-prof">{{ authStore.user.notificateur.profession_label }}</div>
                    </div>
                  </div>
                  <div class="sp-info-grid" style="margin-top:12px">
                    <div v-if="authStore.user.notificateur.telephone" class="sp-info-row">
                      <span class="sp-info-label">Téléphone</span>
                      <span class="sp-info-value">{{ formatPhone(authStore.user.notificateur.telephone) }}</span>
                    </div>
                    <div v-if="authStore.user.notificateur.email" class="sp-info-row">
                      <span class="sp-info-label">Email pro</span>
                      <span class="sp-info-value">{{ authStore.user.notificateur.email }}</span>
                    </div>
                    <div v-if="authStore.user.notificateur.lieu_exercice" class="sp-info-row">
                      <span class="sp-info-label">Lieu</span>
                      <span class="sp-info-value">{{ authStore.user.notificateur.lieu_exercice }}</span>
                    </div>
                    <div v-if="authStore.user.notificateur.centre_sante" class="sp-info-row">
                      <span class="sp-info-label">Centre</span>
                      <span class="sp-info-value">{{ authStore.user.notificateur.centre_sante.nom }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- ── GÉNÉRAL ── -->
            <div v-else-if="settingsTab === 'general'" class="sp-body">
              <div class="sp-section">
                <div class="sp-section-title">Interface</div>
                <div class="sp-pref-row">
                  <div class="sp-pref-info">
                    <div class="sp-pref-label">Barre latérale réduite</div>
                    <div class="sp-pref-sub">Compacter le menu de navigation</div>
                  </div>
                  <button class="sp-toggle" :class="{ on: sidebarCollapsed }" @click="toggleSidebar">
                    <span class="sp-toggle-knob" />
                  </button>
                </div>
              </div>
              <div class="sp-section">
                <div class="sp-section-title">Confidentialité</div>
                <div class="sp-privacy-card">
                  <div class="sp-privacy-header">
                    <div class="sp-privacy-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="20" height="20">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                      </svg>
                    </div>
                    <div>
                      <div class="sp-privacy-title">Politique de confidentialité</div>
                      <div class="sp-privacy-date">En vigueur depuis le 1er janvier 2025</div>
                    </div>
                  </div>

                  <div class="sp-privacy-body">
                    <div class="sp-privacy-section">
                      <div class="sp-privacy-section-title">1. Collecte des données</div>
                      <p>Dans le cadre de l'utilisation du système Les Vigilances du Congo, nous collectons uniquement les données strictement nécessaires à la pharmacovigilance nationale : identité du déclarant, informations du patient (sous forme anonymisée), données relatives aux produits de santé et aux événements indésirables signalés.</p>
                    </div>

                    <div class="sp-privacy-section">
                      <div class="sp-privacy-section-title">2. Finalité du traitement</div>
                      <p>Les données collectées sont utilisées exclusivement à des fins de pharmacovigilance nationale — surveillance de la sécurité des médicaments et des vaccins sur le territoire de la République du Congo — sous la responsabilité du Ministère de la Santé et de la Population (MSP), avec la participation de la Direction de la Pharmacie et du Médicament (DPM) dans son rôle de surveillance.</p>
                    </div>

                    <div class="sp-privacy-section">
                      <div class="sp-privacy-section-title">3. Confidentialité des patients</div>
                      <p>Aucune donnée permettant l'identification directe des patients n'est stockée. Les informations sont traitées de manière anonymisée conformément aux principes de la pharmacovigilance internationale (ICH E2A/E2B).</p>
                    </div>

                    <div class="sp-privacy-section">
                      <div class="sp-privacy-section-title">4. Accès et sécurité</div>
                      <p>L'accès à la plateforme est restreint aux professionnels de santé habilités. Les données sont hébergées sur des serveurs sécurisés situés en République du Congo et font l'objet de sauvegardes régulières. Les communications sont chiffrées via le protocole HTTPS.</p>
                    </div>

                    <div class="sp-privacy-section">
                      <div class="sp-privacy-section-title">5. Conservation</div>
                      <p>Les données de pharmacovigilance sont conservées pour une durée minimale de 10 ans conformément aux exigences réglementaires nationales et aux recommandations de l'Organisation Mondiale de la Santé.</p>
                    </div>

                    <div class="sp-privacy-section">
                      <div class="sp-privacy-section-title">6. Droits des utilisateurs</div>
                      <p>Tout utilisateur dispose d'un droit d'accès, de rectification et de suppression de ses données personnelles (nom, email, photo de profil). Pour exercer ces droits, contactez l'administrateur système via le Ministère de la Santé et de la Population.</p>
                    </div>

                    <div class="sp-privacy-section">
                      <div class="sp-privacy-section-title">7. Contact</div>
                      <p>Ministère de la Santé et de la Population (MSP) — République du Congo.<br/>Direction de la Pharmacie et du Médicament (DPM) — surveillance de la pharmacovigilance.<br/>Pour toute question relative à la protection des données : <span class="sp-privacy-email">dpm@sante.gouv.cg</span></p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- ── LOGS (super_admin) ── -->
            <div v-else-if="settingsTab === 'logs'" class="sp-body">
              <div class="sp-logs-hero">
                <div class="sp-logs-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="28" height="28">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                    <line x1="16" y1="13" x2="8" y2="13"/>
                    <line x1="16" y1="17" x2="8" y2="17"/>
                    <polyline points="10 9 9 9 8 9"/>
                  </svg>
                </div>
                <div class="sp-logs-hero-text">
                  <div class="sp-logs-hero-title">Tableau de bord des logs</div>
                  <div class="sp-logs-hero-sub">Monitoring, audit trail et surveillance système en temps réel</div>
                </div>
              </div>

              <div class="sp-section">
                <div class="sp-section-title">Sources surveillées</div>
                <div class="sp-logs-features">
                  <div class="sp-logs-feature">
                    <span class="sp-logs-dot" style="background:#ef4444"/>
                    <div>
                      <div class="sp-logs-feat-label">Logs texte</div>
                      <div class="sp-logs-feat-sub">Erreurs et warnings Laravel</div>
                    </div>
                  </div>
                  <div class="sp-logs-feature">
                    <span class="sp-logs-dot" style="background:#8b5cf6"/>
                    <div>
                      <div class="sp-logs-feat-label">Audit trail</div>
                      <div class="sp-logs-feat-sub">Traçabilité des modifications</div>
                    </div>
                  </div>
                  <div class="sp-logs-feature">
                    <span class="sp-logs-dot" style="background:#3b82f6"/>
                    <div>
                      <div class="sp-logs-feat-label">Sessions actives</div>
                      <div class="sp-logs-feat-sub">Connexions utilisateurs en cours</div>
                    </div>
                  </div>
                  <div class="sp-logs-feature">
                    <span class="sp-logs-dot" style="background:#f59e0b"/>
                    <div>
                      <div class="sp-logs-feat-label">Tokens API</div>
                      <div class="sp-logs-feat-sub">Jetons Sanctum émis</div>
                    </div>
                  </div>
                  <div class="sp-logs-feature">
                    <span class="sp-logs-dot" style="background:#64748b"/>
                    <div>
                      <div class="sp-logs-feat-label">Jobs échoués</div>
                      <div class="sp-logs-feat-sub">Tâches en arrière-plan en erreur</div>
                    </div>
                  </div>
                </div>
              </div>

              <button class="sp-logs-open-btn" @click="closeSettings(); navigateTo('/logs')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16">
                  <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
                  <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
                </svg>
                Ouvrir le tableau de bord des logs
              </button>
            </div>

            <!-- ── À PROPOS ── -->
            <div v-else-if="settingsTab === 'apropos'" class="sp-body">
              <div class="sp-about-logo">
                <div class="sp-about-icon">
                  <img src="/images/logo/android-chrome-512x512.png" alt="Logo MSP Congo" class="sp-about-img" />
                </div>
                <div class="sp-about-name">Les Vigilances du Congo</div>
                <div class="sp-about-sub">Ministère de la Santé et de la Population</div>
              </div>
              <div class="sp-section">
                <div class="sp-info-grid">
                  <div class="sp-info-row"><span class="sp-info-label">Version</span><span class="sp-info-value sp-badge-ver">1.0.0-beta</span></div>
                  <div class="sp-info-row"><span class="sp-info-label">Environnement</span><span class="sp-info-value">Production</span></div>
                  <div class="sp-info-row"><span class="sp-info-label">Pays</span><span class="sp-info-value">République du Congo</span></div>
                  <div class="sp-info-row"><span class="sp-info-label">Tutelle</span><span class="sp-info-value">Ministère de la Santé et de la Population</span></div>
                  <div class="sp-info-row"><span class="sp-info-label">Surveillance</span><span class="sp-info-value">Direction de la Pharmacie<br>et du Médicament (DPM)</span></div>
                </div>
              </div>
              <div class="sp-section">
                <div class="sp-section-title">À propos</div>
                <p class="sp-about-text">
                  Système national de pharmacovigilance géré par le Ministère de la Santé et de la Population (MSP), permettant la déclaration et le suivi des effets indésirables médicamenteux (EIM) et des manifestations adverses post-immunisation (MAPI) sur l'ensemble du territoire congolais. La Direction de la Pharmacie et du Médicament (DPM) assure la surveillance et le contrôle du système.
                </p>
              </div>
            </div>

          </div>
        </Transition>
      </div>
    </Transition>

    <!-- ══════════════════════ MODAL LOGOUT ══════════════════ -->
    <Transition name="modal-fade">
      <div
        v-if="showLogoutModal"
        class="db-modal-overlay"
        @click.self="showLogoutModal = false"
      >
        <Transition name="modal-slide">
          <div v-if="showLogoutModal" class="db-modal">
            <div class="db-modal-icon">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </div>
            <h3 class="db-modal-title">Confirmer la déconnexion</h3>
            <p class="db-modal-desc">
              Vous êtes sur le point de vous déconnecter. Toutes les données non
              sauvegardées seront perdues.
            </p>
            <div class="db-modal-actions">
              <button class="db-btn-cancel" @click="showLogoutModal = false">
                Annuler
              </button>
              <button
                class="db-btn-logout"
                :disabled="logoutLoading"
                @click="confirmLogout"
              >
                <svg
                  v-if="logoutLoading"
                  class="spin-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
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
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                {{ logoutLoading ? "Déconnexion…" : "Se déconnecter" }}
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: "DefaultLayout" });

const route = useRoute();
const authStore = useAuthStore();
const toast = useToastStore();
const { update: updateNotificateur } = useNotificateurs();
const { formatPhone } = usePhone();

const sidebarCollapsed = ref(false);
const showLogoutModal = ref(false);
const logoutLoading = ref(false);
const logoErr = ref(false);
const pendingCount = ref(0);

// ── Paramètres drawer ─────────────────────────────────────
const settingsOpen = ref(false);
const settingsTab = ref<'profil' | 'general' | 'apropos' | 'logs'>('profil');
const settingsTabs = computed(() => {
  const tabs: { id: string; label: string }[] = [
    { id: 'profil',  label: 'Profil' },
    { id: 'general', label: 'Général' },
    { id: 'apropos', label: 'À propos' },
  ];
  if (authStore.user?.role === 'super_admin') {
    tabs.push({ id: 'logs', label: 'Logs' });
  }
  return tabs;
});

const photoPreviewSettings = ref<string | null>(null);
const photoFileSettings = ref<File | null>(null);
const savingPhoto = ref(false);

function closeSettings() {
  settingsOpen.value = false;
  photoPreviewSettings.value = null;
  photoFileSettings.value = null;
}

function onSettingsPhotoChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  photoFileSettings.value = file;
  const reader = new FileReader();
  reader.onload = (ev) => { photoPreviewSettings.value = ev.target?.result as string; };
  reader.readAsDataURL(file);
}

async function saveSettingsPhoto() {
  const notifId = authStore.user?.notificateur?.id;
  if (!notifId || !photoFileSettings.value) return;
  savingPhoto.value = true;
  const result = await updateNotificateur(notifId, { photo: photoFileSettings.value });
  savingPhoto.value = false;
  if (result.ok) {
    await authStore.refreshUser();
    photoPreviewSettings.value = null;
    photoFileSettings.value = null;
    toast.success('Photo de profil mise à jour.', 'Profil mis à jour ✓');
  } else {
    toast.error('Impossible de mettre à jour la photo.', 'Erreur');
  }
}

function toggleSidebar() {
  sidebarCollapsed.value = !sidebarCollapsed.value;
  if (import.meta.client) {
    localStorage.setItem("sidebar-collapsed", String(sidebarCollapsed.value));
  }
}

onMounted(() => {
  const saved = localStorage.getItem("sidebar-collapsed");
  if (saved === "true") sidebarCollapsed.value = true;
});

const userInitials = computed(() => {
  const name = authStore.user?.name ?? "";
  return (
    name
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U"
  );
});

const pageTitle = computed(() => {
  const map: Record<string, string> = {
    "/dashboard": "Tableau de bord",
    "/fiches": "Fiches de notification",
    "/fiches/nouvelle": "Nouvelle fiche de notification",
    "/notificateurs": "Notificateurs",
    "/centres-sante": "Centres de santé",
    "/parametres": "Paramètres",
    "/utilisateurs": "Gestion des utilisateurs",
    "/cartographie": "Cartographie des signalements",
    "/logs": "Monitoring des logs",
  };
  if (/^\/fiches\/\d+\/modifier$/.test(route.path)) return "Modifier la fiche";
  if (/^\/fiches\/\d+$/.test(route.path)) return "Détail de la fiche";
  return map[route.path] ?? "Les Vigilances du Congo";
});

const currentDate = computed(() =>
  new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }),
);

async function confirmLogout() {
  logoutLoading.value = true;
  await authStore.logout();
  logoutLoading.value = false;
  showLogoutModal.value = false;
}
</script>

<style>
@import "../assets/css/dashboard.css";
</style>

<style scoped>
/* ── Bouton nav Paramètres ──────────────────────────────── */
.db-nav-btn {
  width: 100%;
  text-align: left;
  background: none;
  border: none;
  cursor: pointer;
  font: inherit;
}

/* ── Drawer Paramètres ──────────────────────────────────── */
.sp-overlay {
  position: fixed;
  inset: 0;
  z-index: 600;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(2px);
}
.sp-drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: 400px;
  max-width: 100vw;
  background: #fff;
  display: flex;
  flex-direction: column;
  box-shadow: -8px 0 40px rgba(15, 23, 42, 0.18);
  z-index: 601;
}
.sp-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px 16px;
  border-bottom: 1px solid #f1f5f9;
}
.sp-header-title {
  font-size: 1.05rem;
  font-weight: 700;
  color: #0f172a;
}
.sp-close {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1.5px solid #e2e8f0;
  background: #fff;
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.18s ease;
}
.sp-close:hover {
  background: #fef2f2;
  color: #dc2626;
  border-color: #fca5a5;
  box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1);
}
.sp-close svg { width: 14px; height: 14px; }

/* Onglets */
.sp-tabs {
  display: flex;
  gap: 4px;
  padding: 12px 24px;
  border-bottom: 1px solid #f1f5f9;
  background: #fafbfc;
}
.sp-tab {
  padding: 7px 16px;
  border-radius: 8px;
  border: none;
  background: none;
  font-size: 0.82rem;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  transition: all 0.15s;
}
.sp-tab:hover { background: #f1f5f9; color: #334155; }
.sp-tab.active { background: #0f172a; color: #fff; }

/* Corps */
.sp-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Avatar circulaire */
.sp-avatar-section {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 20px;
  background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%);
  border-radius: 16px;
}
.sp-avatar-wrap {
  position: relative;
  flex-shrink: 0;
  width: 88px;
  height: 88px;
}
.sp-avatar-img {
  width: 88px;
  height: 88px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid rgba(255,255,255,0.25);
  display: block;
}
.sp-avatar-initials {
  width: 88px;
  height: 88px;
  border-radius: 50%;
  background: linear-gradient(135deg, #009a44, #00c853);
  border: 3px solid rgba(255,255,255,0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
  font-weight: 800;
  color: #fff;
  letter-spacing: 1px;
}
.sp-avatar-overlay {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: rgba(0,0,0,0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  opacity: 0;
  cursor: pointer;
  transition: opacity 0.18s;
}
.sp-avatar-wrap:hover .sp-avatar-overlay { opacity: 1; }
.sp-file-input { display: none; }
.sp-avatar-info { min-width: 0; }
.sp-avatar-name {
  font-size: 1.05rem;
  font-weight: 700;
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.sp-avatar-role {
  font-size: 0.78rem;
  color: rgba(255,255,255,0.65);
  margin-top: 3px;
  margin-bottom: 12px;
}
.sp-save-photo-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  background: #009a44;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}
.sp-save-photo-btn:hover:not(:disabled) { background: #007a35; }
.sp-save-photo-btn:disabled { opacity: 0.6; cursor: not-allowed; }
.sp-spin { animation: spin 0.8s linear infinite; }

/* Sections */
.sp-section { display: flex; flex-direction: column; gap: 10px; }
.sp-section-title {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #94a3b8;
  margin-bottom: 2px;
}
.sp-info-grid { display: flex; flex-direction: column; gap: 0; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; }
.sp-info-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 11px 14px;
  border-bottom: 1px solid #f1f5f9;
  gap: 12px;
}
.sp-info-row:last-child { border-bottom: none; }
.sp-info-label { font-size: 0.8rem; color: #64748b; flex-shrink: 0; }
.sp-info-value { font-size: 0.82rem; font-weight: 600; color: #0f172a; text-align: right; word-break: break-all; }

/* Badge rôle */
.sp-role-badge { padding: 3px 10px; border-radius: 99px; font-size: 0.72rem; font-weight: 700; }
.sp-role-super_admin { background: #fef3c7; color: #92400e; }
.sp-role-validateur  { background: #dbeafe; color: #1e40af; }
.sp-role-agent       { background: #dcfce7; color: #166534; }
.sp-badge-ver { background: #f0fdf4; color: #166534; padding: 3px 10px; border-radius: 99px; font-size: 0.72rem; font-weight: 700; }

/* Notificateur card */
.sp-notif-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; }
.sp-notif-header { display: flex; align-items: center; gap: 12px; margin-bottom: 0; }
.sp-notif-avatar-sm {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: #fff;
  font-size: 0.9rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
}
.sp-notif-photo-sm { width: 44px; height: 44px; object-fit: cover; border-radius: 50%; display: block; }
.sp-notif-name { font-size: 0.9rem; font-weight: 700; color: #0f172a; }
.sp-notif-prof { font-size: 0.78rem; color: #3b82f6; font-weight: 500; }

/* Général — toggle switch */
.sp-pref-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 0;
  border-bottom: 1px solid #f1f5f9;
}
.sp-pref-row:last-child { border-bottom: none; }
.sp-pref-label { font-size: 0.85rem; font-weight: 600; color: #0f172a; }
.sp-pref-sub { font-size: 0.75rem; color: #94a3b8; margin-top: 2px; }
.sp-toggle {
  width: 44px;
  height: 24px;
  border-radius: 99px;
  border: none;
  background: #e2e8f0;
  position: relative;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.2s;
}
.sp-toggle.on { background: #009a44; }
.sp-toggle-knob {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0,0,0,0.18);
  transition: left 0.2s;
}
.sp-toggle.on .sp-toggle-knob { left: 23px; }
.sp-coming-soon { font-size: 0.7rem; font-weight: 700; color: #94a3b8; background: #f1f5f9; padding: 3px 9px; border-radius: 99px; flex-shrink: 0; }

/* À propos */
.sp-about-logo { text-align: center; padding: 20px 0 8px; }
.sp-about-icon { display: flex; justify-content: center; margin-bottom: 14px; }
.sp-about-img { width: 72px; height: 72px; object-fit: contain; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.12); background: #01051e; padding: 6px; }
.sp-about-name { font-size: 1.1rem; font-weight: 800; color: #0f172a; margin-bottom: 4px; }
.sp-about-sub { font-size: 0.78rem; color: #64748b; }
.sp-about-text { font-size: 0.82rem; color: #475569; line-height: 1.65; margin: 0; }

/* Confidentialité */
.sp-privacy-card {
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  overflow: hidden;
}
.sp-privacy-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: linear-gradient(135deg, #0f172a, #1e3a5f);
  color: #fff;
}
.sp-privacy-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: rgba(255,255,255,0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.sp-privacy-title { font-size: 0.9rem; font-weight: 700; }
.sp-privacy-date { font-size: 0.72rem; color: rgba(255,255,255,0.55); margin-top: 2px; }
.sp-privacy-body { padding: 16px; display: flex; flex-direction: column; gap: 14px; max-height: 420px; overflow-y: auto; }
.sp-privacy-section { display: flex; flex-direction: column; gap: 5px; padding-bottom: 14px; border-bottom: 1px solid #f1f5f9; }
.sp-privacy-section:last-child { border-bottom: none; padding-bottom: 0; }
.sp-privacy-section-title { font-size: 0.78rem; font-weight: 700; color: #0f172a; }
.sp-privacy-section p { font-size: 0.78rem; color: #475569; line-height: 1.6; margin: 0; }
.sp-privacy-email { color: #009a44; font-weight: 600; }

/* Onglet Logs — accent rouge */
.sp-tab-logs { color: #dc2626; }
.sp-tab-logs.active { background: #dc2626; color: #fff; }
.sp-tab-logs:hover:not(.active) { background: #fef2f2; color: #b91c1c; }

/* Logs hero card */
.sp-logs-hero {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px;
  background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%);
  border-radius: 14px;
}
.sp-logs-icon {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  background: rgba(255,255,255,0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  flex-shrink: 0;
}
.sp-logs-hero-title { font-size: 0.95rem; font-weight: 700; color: #fff; }
.sp-logs-hero-sub { font-size: 0.75rem; color: rgba(255,255,255,0.6); margin-top: 3px; }

/* Features list */
.sp-logs-features { display: flex; flex-direction: column; gap: 0; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; }
.sp-logs-feature {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 14px;
  border-bottom: 1px solid #f1f5f9;
}
.sp-logs-feature:last-child { border-bottom: none; }
.sp-logs-dot { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }
.sp-logs-feat-label { font-size: 0.82rem; font-weight: 600; color: #0f172a; }
.sp-logs-feat-sub { font-size: 0.73rem; color: #94a3b8; margin-top: 1px; }

/* Open button */
.sp-logs-open-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 13px 20px;
  background: #dc2626;
  color: #fff;
  border: none;
  border-radius: 12px;
  font-size: 0.88rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.18s, transform 0.15s, box-shadow 0.15s;
  margin-top: 4px;
}
.sp-logs-open-btn:hover {
  background: #b91c1c;
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(220,38,38,0.3);
}

/* Transitions drawer */
.sp-slide-enter-active { transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
.sp-slide-leave-active { transition: transform 0.22s ease; }
.sp-slide-enter-from, .sp-slide-leave-to { transform: translateX(100%); }

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.22s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-slide-enter-active {
  transition: all 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.modal-slide-leave-active {
  transition: all 0.18s ease;
}
.modal-slide-enter-from {
  opacity: 0;
  transform: scale(0.88) translateY(16px);
}
.modal-slide-leave-to {
  opacity: 0;
  transform: scale(0.95) translateY(6px);
}

.spin-icon {
  width: 15px;
  height: 15px;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
