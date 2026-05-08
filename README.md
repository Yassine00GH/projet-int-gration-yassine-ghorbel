# 🏭 ARTISANAT - Système d'Information Distribué (v2.0)

> **Plateforme Enterprise-Grade** pour la gestion, l'exportation et l'analyse prédictive d'articles artisanaux. 
> Une architecture distribuée, sécurisée et scalable basée sur le stack **PERN** (PostgreSQL, Express, React, Node).

![Node.js](https://img.shields.io/badge/Node.js-18-green) ![React](https://img.shields.io/badge/React-18-blue) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue) ![Docker](https://img.shields.io/badge/Docker-Ready-blue) ![JWT](https://img.shields.io/badge/Auth-JWT-orange)

---

## 🏗 Architecture du Système

Le système repose sur une architecture **N-Tier** conteneurisée, garantissant une isolation totale des services et une scalabilité horizontale.

```mermaid
graph TD
    A[Frontend React/Vite] -- HTTPS --> B[API Gateway / Express]
    B -- SQL --> C[(PostgreSQL 15)]
    B -- FS --> D[Stockage Media]
    B -- Logic --> E[Moteur de Prédiction IA]
    B -- Logic --> F[Simulateur de Charge]
```

| Service | Technologie | Rôle | Port |
| :--- | :--- | :--- | :--- |
| **Frontend** | React 18 + Vite | Interface Client & Admin réactive | `5173` |
| **Backend** | Node.js + Express | API RESTful & Logique métier | `3000` |
| **Database** | PostgreSQL 15 | Persistance des données (ACID) | `5432` |
| **Storage** | Multer Local | Gestion des médias et photos articles | - |

---

## 🛠 Stack Technique & Dépendances

### Frontend
- **Framework**: React 18 (Vite)
- **Data Vis**: Recharts (Graphiques dynamiques)
- **Icons**: React Icons (Fi, Md, Bi)
- **Feedback**: React Hot Toast
- **State**: Context API (Auth)
- **Design**: CSS Custom (Glassmorphism & Responsive)

### Backend
- **Runtime**: Node.js 18+
- **Database**: PostgreSQL (pg driver)
- **Sécurité**: JWT, BcryptJS, Helmet, CORS
- **Validation**: Express-validator
- **Documentation**: Swagger/OpenAPI 3.0
- **Logging**: Winston & Morgan

---

## 🚀 Installation & Déploiement

### Option 1 : Docker (Recommandé)
Le moyen le plus rapide de lancer tout l'écosystème :
```bash
docker-compose up --build -d
```
- **App**: `http://localhost:5173`
- **API**: `http://localhost:3000`
- **Swagger**: `http://localhost:3000/api-docs`

### Option 2 : Installation Manuelle

#### 1. Configuration Database (PostgreSQL)
Créez une base nommée `artisanat_db` et exécutez les scripts dans l'ordre :
1. `database/schema.sql` (Structure)
2. `database/seed.sql` (Données de base)

#### 2. Backend
```bash
cd backend
npm install
# Configurez le fichier .env (DB_USER, DB_PASSWORD, etc.)
npm run init-db  # Initialisation spécifique PG
npm run dev
```

#### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 🔐 Gestion des Accès (RBAC)

Le système implémente un contrôle d'accès basé sur les rôles (Role-Based Access Control) :

| Rôle | Accès Principal | Fonctionnalités Clés |
| :--- | :--- | :--- |
| **Admin** | 👑 Total | Gestion utilisateurs, Stress Test, Stats globales |
| **Gestionnaire** | 📦 Stocks/Commandes | CRUD Articles, Validation commandes, Reporting |
| **Agent** | 📝 Opérationnel | Création commandes, Consultation stocks |
| **Client** | 👤 Portail Client | Historique personnel, Suivi de commandes, Panier |

**Identifiants par défaut :**
- `admin@artisanat.com` / `Admin@123`
- `gestionnaire@artisanat.com` / `Gest@123`
- `client@artisanat.com` / `Client@123`

---

## ✨ Fonctionnalités Avancées

### 🛍️ Portail E-Commerce & Expérience Client
Le système inclut une interface client complète (B2C/B2B) offrant une expérience d'achat fluide :
- **Catalogue Immersif**: Affichage en grille avec images haute résolution et badges d'état en temps réel.
- **Panier Intelligent (Multi-step)**:
    - Gestion dynamique des quantités.
    - Calcul automatique du poids total pour la logistique.
    - Système de codes promotionnels (réductions fixes ou en pourcentage).
- **Checkout Sécurisé**: Tunnel de commande en 3 étapes (Panier ➔ Livraison ➔ Paiement & Résumé).
- **Suivi en Temps Réel**: Espace "Mes Commandes" permettant de suivre l'évolution du statut (En attente, Validée, Expédiée).
- **Facturation Automatique**: Génération de factures pro-forma envoyées par email (simulation).

### 📊 Business Intelligence & Analytics
- **Dashboard Centralisé**: 8 indicateurs clés (CA, Panier moyen, Poids total exporté, etc.).
- **Visualisations**: Répartition géographique des ventes, tendances mensuelles via Recharts.
- **Reporting Export**: Analyse des top articles et top clients par volume.

### 🧠 Intelligence Artificielle & Prédictions
- **Prévisions IA**: Algorithme de régression linéaire pour anticiper les ventes futures basées sur l'historique.
- **Stress Test**: Module de simulation de charge permettant de générer des centaines de transactions pour tester la robustesse du système.

### 📦 Gestion Intelligente du Stock
- **Packaging Dynamique**: Association forcée entre articles et types d'emballages.
- **Alertes Critiques**: Système de notification visuelle pour les ruptures de stock imminentes.
- **Suivi de Valeur**: Calcul en temps réel de la valeur marchande du stock immobilisé.

### 🖼️ Media Center (Galerie)
- **Gestionnaire d'Images**: Upload centralisé des photos d'articles via Multer.
- **Lien Dynamique**: Copie rapide des URLs pour l'intégration immédiate dans les fiches produits.

### 🛒 Cycle de Vie des Commandes
- **Workflow**: En attente ➔ Validée ➔ Expédiée ➔ Archivée.
- **Annulation Intelligente**: Restauration automatique des stocks en cas d'annulation.

---

## 📁 Structure du Projet

```text
PROJET INTEGR/
├── 📂 backend/           # API Express & Logique IA
│   ├── 📂 src/
│   │   ├── 📂 config/    # Connexion PG & Swagger
│   │   ├── 📂 controllers/# Logique métier (10+ contrôleurs)
│   │   ├── 📂 routes/     # Endpoints REST
│   │   └── 📂 utils/      # Seeders & Helpers
│   └── 🐳 Dockerfile
├── 📂 frontend/          # UI React & Tableaux de bord
│   ├── 📂 src/
│   │   ├── 📂 pages/     # 17 pages (Admin & Client)
│   │   ├── 📂 components/# Composants réutilisables
│   │   └── 📂 services/  # Appels API (Axios)
│   └── 🐳 Dockerfile
├── 📂 database/          # Scripts SQL & Schémas
└── 🐳 docker-compose.yml # Orchestration Multi-services
```

---

## 🛡️ Mesures de Sécurité
- **Auth JWT**: Tokens sécurisés avec refresh-token logic.
- **Protection HTTP**: Helmet.js pour prévenir les attaques XSS et Clickjacking.
- **Anti-Brute Force**: Rate-limiting sur les routes d'authentification.
- **Intégrité**: Transactions PostgreSQL pour garantir la cohérence des stocks/commandes.

---
_© 2026 ARTISANAT - Projet de Fin d'Études - Système d'Information Distribué_
