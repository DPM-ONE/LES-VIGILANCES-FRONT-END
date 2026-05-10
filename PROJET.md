# Pharmacovigilance DPM Congo — Frontend

> Tableau de bord web pour le système national de pharmacovigilance de la République du Congo, géré par la Direction de la Pharmacie et du Médicament (DPM). Ce projet est l'**interface utilisateur** qui consomme l'API backend Laravel.

---

## Table des matières

1. [Présentation](#1-présentation)
2. [Stack technique](#2-stack-technique)
3. [Structure du projet](#3-structure-du-projet)
4. [Pages & Routing](#4-pages--routing)
5. [Layouts](#5-layouts)
6. [State management (Pinia)](#6-state-management-pinia)
7. [Composables — logique métier](#7-composables--logique-métier)
8. [Composants réutilisables](#8-composants-réutilisables)
9. [Intégration API](#9-intégration-api)
10. [Middleware & sécurité des routes](#10-middleware--sécurité-des-routes)
11. [Styles & design](#11-styles--design)
12. [Configuration](#12-configuration)
13. [Lancer le projet](#13-lancer-le-projet)
14. [Dépendances](#14-dépendances)

---

## 1. Présentation

Application de surveillance médicale permettant aux professionnels de santé de :

- **Déclarer** des effets indésirables médicamenteux (EIM) et des manifestations post-vaccinales (MAPI)
- **Gérer** les établissements de santé et les notificateurs
- **Suivre** l'état des fiches tout au long du workflow de validation
- **Analyser** les données épidémiologiques via un dashboard KPI

Le frontend se connecte à l'API REST Laravel disponible sur `http://localhost:8000/api/v1`.

---

## 2. Stack technique

| Composant | Technologie | Version |
|-----------|-------------|---------|
| Meta-framework | **Nuxt** | ^4.1.3 |
| Framework UI | **Vue** | ^3.5.30 |
| Routeur | **Vue Router** | ^5.0.3 |
| State management | **Pinia** | ^3.0.4 |
| Bibliothèque UI | **@nuxt/ui** | ^4.6.1 |
| CSS | **Tailwind CSS** | ^4.2.2 |
| HTTP Client | **$fetch** (ofetch natif Nuxt) | — |
| Langage | **TypeScript** | — |
| Dev local | **Laragon** + Node.js | — |

---

## 3. Structure du projet

```
vigilances-frontend/
├── app/
│   ├── app.vue                   # Composant racine
│   ├── pages/                    # Routing automatique Nuxt
│   │   ├── index.vue            # Splash screen (layout auth)
│   │   ├── login.vue            # Page de connexion
│   │   ├── dashboard.vue        # Tableau de bord principal
│   │   ├── notificateurs.vue    # Gestion des notificateurs
│   │   └── centres-sante.vue    # Gestion des centres de santé
│   ├── layouts/
│   │   ├── default.vue          # Layout principal (sidebar + topbar)
│   │   └── auth.vue             # Layout pages d'authentification
│   ├── components/
│   │   ├── AnimatedNumber.vue   # Compteur animé
│   │   └── AppToast.vue         # Système de notifications toast
│   ├── stores/
│   │   ├── auth.ts              # Store d'authentification
│   │   └── toast.ts             # Store des notifications
│   ├── composables/
│   │   ├── useDashboard.ts      # Statistiques du dashboard
│   │   ├── useFiches.ts         # Gestion des fiches (CRUD + workflow)
│   │   ├── useNotificateurs.ts  # CRUD notificateurs
│   │   └── useCentresSante.ts   # CRUD centres de santé
│   ├── middleware/
│   │   └── auth.ts              # Garde de route (authentification)
│   └── assets/css/
│       ├── main.css             # Styles globaux + palette de couleurs
│       ├── dashboard.css        # Dashboard, cartes KPI, pipeline
│       ├── login.css            # Page de connexion + animations
│       ├── notificateurs.css    # Tableau, filtres, graphiques
│       ├── centres-sante.css    # Cartes centres, filtres, layout
│       └── transition.css       # Transitions de pages
├── public/
│   ├── images/logo/             # Logos de l'application (PNG)
│   └── favicon.ico
├── nuxt.config.ts               # Configuration Nuxt
├── tsconfig.json                # Configuration TypeScript
└── package.json                 # Dépendances
```

---

## 4. Pages & Routing

Le routing est **basé sur les fichiers** (dossier `pages/` → routes automatiques).

| Route | Fichier | Layout | Middleware | Description |
|-------|---------|--------|-----------|-------------|
| `/` | `index.vue` | `auth` | — | Splash screen avec animation de chargement futuriste |
| `/login` | `login.vue` | `auth` | redirection si connecté | Page de connexion avec branding |
| `/dashboard` | `dashboard.vue` | `default` | `auth` | KPIs, pipeline, statistiques, graphiques |
| `/notificateurs` | `notificateurs.vue` | `default` | `auth` | CRUD professionnels de santé déclarants (super_admin) |
| `/centres-sante` | `centres-sante.vue` | `default` | `auth` | CRUD établissements, filtrage géographique |
| `/fiches` | `fiches/index.vue` | `default` | `auth` | Liste avec filtres, boutons workflow, suppression |
| `/fiches/nouvelle` | `fiches/nouvelle.vue` | `default` | `auth` | Formulaire création fiche (6 étapes) |
| `/fiches/:id/modifier` | `fiches/[id]/modifier.vue` | `default` | `auth` | Formulaire modification fiche (6 étapes) |
| `/utilisateurs` | `utilisateurs.vue` | `default` | `auth` | Gestion utilisateurs (super_admin uniquement) |

---

## 5. Layouts

### `default.vue` — Layout principal

Layout complet utilisé pour toutes les pages protégées.

**Structure :**
- **Sidebar** (rétractable, état persisté en localStorage)
  - Logo + nom de l'application
  - Drapeau de la République du Congo
  - Navigation groupée :
    - **Principal** → Tableau de bord
    - **Fiches** → Toutes les fiches (avec badge fiches en attente)
    - **Référentiel** → Centres de santé
    - **Administration** *(super_admin uniquement, en bas)* → Utilisateurs, Notificateurs
    - **Paramètres** *(tous les rôles, tout en bas)* → Ouvre un tiroir (profil, général, à propos)
  - Profil utilisateur + bouton de déconnexion
- **Top bar** — Titre de la page + date du jour
- **Contenu principal** — slot `<slot />`
- **Tiroir Paramètres** — 3 onglets : Profil (photo, infos compte, notificateur associé), Général (sidebar collapse, politique confidentialité), À propos
- **Modal de déconnexion** — confirmation avec animation spring

### `auth.vue` — Layout authentification

Wrapper minimaliste pour les pages de connexion et splash. Inclut le composant `AppToast`.

---

## 6. State management (Pinia)

### `stores/auth.ts` — Authentification

**État :**
```typescript
user: User | null        // Utilisateur connecté
token: string | null     // Token Bearer
loading: boolean         // En cours de chargement
error: string | null     // Message d'erreur
isAuthenticated: boolean // Propriété calculée
```

**Actions :**
| Action | Description |
|--------|-------------|
| `init()` | Restaure l'état depuis les cookies au démarrage |
| `login(email, password)` | POST `/auth/login`, stocke token + user dans les cookies |
| `logout()` | POST `/auth/logout`, vide les cookies, redirige vers `/login` |

**Cookies utilisés :**
- `dpm_token` — Token Bearer (expiration 7 jours)
- `dpm_user` — Données utilisateur JSON (expiration 7 jours)

### `stores/toast.ts` — Notifications

**Types de toast :** `success`, `error`, `warning`, `info`

**Actions :**
- `add(options)` — Ajoute un toast avec auto-suppression après la durée
- `remove(id)` — Supprime un toast par son ID
- Raccourcis : `success()`, `error()`, `warning()`, `info()`

---

## 7. Composables — logique métier

### `useDashboard.ts`

Récupère les statistiques complètes pour le tableau de bord.

**Interface `DashboardStats` (sections) :**

| Section | Contenu |
|---------|---------|
| `vue_ensemble` | Total fiches, EIM, MAPI, graves, répartition outcomes |
| `pipeline` | Distribution par statut, taux de validation/rejet |
| `produits` | Produits distincts, lots suspects, voies d'admin, top 5 produits |
| `geographie` | Départements actifs, centres, top 5 localisations |
| `notificateurs` | Actifs, inactifs (>90j), répartition par profession |
| `temporalite` | Fiches ce mois, 7 derniers jours, délai moyen |

**Méthode :** `fetchDashboard(periode = 'all')` — paramètre : `week | month | year | all`

### `useFiches.ts`

Gestion complète du cycle de vie des fiches de notification.

**Types principaux :**
- `Fiche` — vue liste (données condensées)
- `FicheDetail` — vue détail avec les 7 blocs complets + produits administrés
- `FicheFormData` — données du formulaire de création (champs plats correspondant à la DB)
- `NotificateurOption` — option pour le sélecteur de notificateur dans le formulaire

**Méthodes :**
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `fetchFiches(filters)` | GET `/fiches` | Liste paginée avec filtres multiples |
| `fetchOneFiche(id)` | GET `/fiches/{id}` | Chargement du détail complet (7 blocs) |
| `createFiche(data)` | POST `/fiches` | Création d'une nouvelle fiche |
| `updateFiche(id, data)` | PUT `/fiches/{id}` | Mise à jour d'une fiche |
| `deleteFiche(id)` | DELETE `/fiches/{id}` | Suppression (brouillon uniquement) |
| `addProduit(ficheId, data)` | POST `/fiches/{id}/produits` | Ajout d'un produit |
| `updateProduit(ficheId, id, data)` | PUT `/fiches/{id}/produits/{id}` | Mise à jour produit |
| `deleteProduit(ficheId, id)` | DELETE `/fiches/{id}/produits/{id}` | Suppression produit |
| `soumettreF(id)` | PATCH `/fiches/{id}/soumettre` | Transition brouillon → soumise |
| `validerFiche(id)` | PATCH `/fiches/{id}/valider` | Transition en_cours → validee |
| `rejeterFiche(id)` | PATCH `/fiches/{id}/rejeter` | Rejet |

**Composable `useFichesStats` :** Lance 4 requêtes en parallèle (total, EIM, MAPI, graves).

### `useNotificateurs.ts`

CRUD complet pour les professionnels de santé.

**Méthodes :**
| Méthode | Description |
|---------|-------------|
| `loadEnums()` | Charge les professions et centres disponibles |
| `fetchAll(params)` | Liste avec filtres et pagination |
| `fetchOne(id)` | Lecture d'un notificateur |
| `create(form)` | Création |
| `update(id, form)` | Mise à jour |
| `remove(id)` | Suppression |
| `fetchFiches(id)` | Fiches du notificateur |

### `useCentresSante.ts`

CRUD complet pour les établissements de santé.

**Méthodes :**
| Méthode | Description |
|---------|-------------|
| `loadEnums()` | Charge les données géographiques (départements, districts, communes, arrondissements) |
| `fetchAll(params)` | Liste avec filtres |
| `fetchOne(id)` | Lecture |
| `create(form)` | Création |
| `update(id, form)` | Mise à jour |
| `remove(id)` | Suppression |

---

## 8. Composants réutilisables

### `AnimatedNumber.vue`

Compteur animé basé sur `requestAnimationFrame`.

**Props :**
| Prop | Type | Défaut | Description |
|------|------|--------|-------------|
| `target` | number | — | Valeur finale |
| `duration` | number | 1200 | Durée en ms |
| `delay` | number | 0 | Délai avant démarrage |
| `decimals` | number | 0 | Décimales affichées |

Utilise un easing `easeOutQuart` et formate les nombres en `fr-FR`.

### `AppToast.vue`

Système de notifications toast.

- Teleportation vers `<body>`
- 4 types avec icônes distinctes (success / error / warning / info)
- Barre de progression pour l'auto-dismiss
- Clic pour fermer
- Animation `TransitionGroup` sur la liste

---

## 9. Intégration API

**URL de base :** `http://localhost:8000/api/v1` (configurable via `nuxt.config.ts`)

**En-têtes systématiques :**
```
Authorization: Bearer {token}
Content-Type: application/json
Accept: application/json
```

**Format de réponse paginée :**
```json
{
  "data": [...],
  "meta": { "current_page": 1, "total": 42, ... },
  "links": { "first": "...", "next": "...", ... }
}
```

**Format d'erreur :**
```json
{ "message": "...", "errors": { "champ": ["..."] } }
// ou
{ "erreurs": { "champ": ["..."] } }
```

**Endpoints consommés :**

| Endpoint | Composable |
|----------|-----------|
| POST `/auth/login` | `auth store` |
| POST `/auth/logout` | `auth store` |
| GET `/stats/dashboard` | `useDashboard` |
| GET/POST/PUT/DELETE `/fiches/*` | `useFiches` |
| GET `/fiches/check-code?code=` | `useFiches` |
| GET/POST/PUT/DELETE `/fiches/{id}/produits/*` | `useFiches` |
| GET `/medicaments-essentiels?q=` | inline dans `nouvelle.vue` / `modifier.vue` |
| GET/POST/PUT/DELETE `/notificateurs/*` | `useNotificateurs` |
| GET/POST/PUT/DELETE `/centres-sante/*` | `useCentresSante` |
| GET/POST/PUT/DELETE `/users/*` | `useUsers` |

---

## 10. Middleware & sécurité des routes

**Fichier :** `app/middleware/auth.ts`

**Logique :**
1. Initialise le store auth à chaque navigation
2. Si pas de token → redirige vers `/login` (sauf si déjà sur `/login`)
3. Si token présent et sur `/login` → redirige vers `/dashboard`

**Pages protégées :** `dashboard`, `notificateurs`, `centres-sante`

---

## 11. Styles & design

### Palette de couleurs (drapeau congolais)

| Variable CSS | Valeur | Usage |
|---|---|---|
| `--color-green` | `#009a44` | Couleur principale |
| `--color-yellow` | `#f7d000` | Accents |
| `--color-red` | `#ce1126` | Alertes / danger |

### Typographies

| Usage | Police |
|-------|--------|
| Titres / display | **Syne** |
| Dashboard | **Baloo Bhaina 2** |
| Login | **Barlow Condensed** |
| Corps de texte | **DM Sans** |

### Fichiers CSS par page

| Fichier | Taille | Contenu |
|---------|--------|---------|
| `main.css` | ~24 Ko | Reset, variables, utilitaires globaux |
| `dashboard.css` | ~33 Ko | Cartes KPI, pipeline, grilles, graphiques |
| `login.css` | ~15 Ko | Formulaire, animation de chargement |
| `notificateurs.css` | ~25 Ko | Tableau, filtres, chart camembert |
| `centres-sante.css` | ~21 Ko | Cartes centres, filtres géographiques |
| `fiches.css` | ~22 Ko | Page fiches : stats strip, table, actions workflow, drawer détail |
| `fiche-form.css` | — | Formulaire fiche 6 étapes (partagé entre `nouvelle.vue` et `modifier.vue`) |
| `transition.css` | ~5.6 Ko | Transitions de navigation entre pages |

### Fonctionnalités visuelles notables

- Animations CSS (spinners SVG, loaders futuristes sur la splash page)
- Transitions de navigation fluides (`transition.css`)
- Animations spring sur les modales (déconnexion)
- Sidebar rétractable avec persistance localStorage
- Compteurs animés (`AnimatedNumber`) sur les KPIs
- Rendu de graphiques canvas (répartition professions sur la page notificateurs)

---

## 12. Configuration

### `nuxt.config.ts`

```typescript
modules: ['@nuxt/ui', '@pinia/nuxt']

css: [
  '~/assets/css/main.css',
  '~/assets/css/dashboard.css',
  '~/assets/css/login.css',
  '~/assets/css/notificateurs.css',
  '~/assets/css/centres-sante.css',
  '~/assets/css/transition.css',
]

runtimeConfig: {
  public: {
    apiBase: 'http://localhost:8000/api/v1'
  }
}

app.head: {
  // Google Fonts (Syne, Baloo Bhaina 2, Barlow Condensed, DM Sans)
  // Meta tags (lang, charset, viewport)
}

compatibilityDate: '2024-11-01'
```

### `package.json` — Scripts

```bash
npm run dev       # Serveur de développement (port 3000)
npm run build     # Build de production
npm run generate  # Génération statique
npm run preview   # Prévisualisation du build
```

---

## 13. Lancer le projet

```bash
# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev
# → http://localhost:3000

# Build de production
npm run build
npm run preview
```

**Pré-requis :** Node.js 18+, l'API backend doit tourner sur `http://localhost:8000`

---

## 14. Dépendances

| Package | Version | Rôle |
|---------|---------|------|
| `nuxt` | ^4.1.3 | Meta-framework Vue full-stack |
| `vue` | ^3.5.30 | Framework réactif |
| `vue-router` | ^5.0.3 | Routing côté client |
| `@nuxt/ui` | ^4.6.1 | Bibliothèque de composants UI |
| `pinia` | ^3.0.4 | Gestion d'état |
| `@pinia/nuxt` | ^0.11.3 | Intégration Pinia pour Nuxt |
| `tailwindcss` | ^4.2.2 | Framework CSS utilitaire |

---

*Projet lié :* **vigilances-dpm** (`c:/laragon/www/vigilances-dpm`) — API REST Laravel que ce frontend consomme.
