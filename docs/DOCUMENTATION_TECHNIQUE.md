# 📋 PROJET INT - Documentation Technique Complète

## Système d'Information Distribué, Sécurisé et Scalable

---

## 📌 TABLE DES MATIÈRES

1. [Analyse Métier Avancée](#1-analyse-métier-avancée)
2. [Modélisation UML Complète](#2-modélisation-uml-complète)
3. [Architecture Logicielle](#3-architecture-logicielle)
4. [Base de Données MySQL](#4-base-de-données-mysql)
5. [Sécurité](#5-sécurité)
6. [DevOps & Déploiement](#6-devops--déploiement)
7. [Frontend](#7-frontend)
8. [Optimisation & Performance](#8-optimisation--performance)

---

## 1. ANALYSE MÉTIER AVANCÉE

### 1.1 Identification des Acteurs

| Acteur                 | Rôle                        | Droits                                                   |
| ---------------------- | --------------------------- | -------------------------------------------------------- |
| **Administrateur**     | Gestion complète du système | CRUD total + configuration + gestion utilisateurs        |
| **Gestionnaire**       | Gestion opérationnelle      | CRUD articles/clients/commandes + validation + reporting |
| **Agent Commercial**   | Saisie opérationnelle       | Consultation + création commandes                        |
| **Client**             | Acteur externe              | Passe des commandes (via agent)                          |
| **Système Logistique** | Interface externe           | Reçoit les ordres d'expédition                           |

### 1.2 Cas d'Utilisation Détaillés

#### CU1 - Gestion des Articles

- **Acteur principal** : Gestionnaire
- **Précondition** : Authentifié avec rôle gestionnaire/admin
- **Scénario principal** :
  1. L'utilisateur accède au catalogue
  2. Il peut créer, modifier, consulter ou désactiver un article
  3. Chaque article est associé à un emballage
  4. Le système met à jour les index et recalcule les stocks
- **Postcondition** : Article enregistré avec traçabilité

#### CU2 - Gestion des Commandes (Cycle de Vie)

- **Acteur principal** : Agent / Gestionnaire
- **Précondition** : Client et articles existants
- **Scénario principal** :
  1. Création commande → Statut "En attente"
  2. Vérification stock → Validation → Statut "Validée" (décrémentation stock)
  3. Préparation export → Statut "Expédiée"
- **Scénario alternatif** :
  - Annulation → Restauration du stock si déjà validée
  - Stock insuffisant → Erreur avec détail

#### CU3 - Dashboard & Reporting

- **Acteur principal** : Admin / Gestionnaire
- **Scénario** : Consultation KPIs temps réel, graphiques ventes par pays/mois, top articles/clients

### 1.3 Règles de Gestion

| ID   | Règle                                                              |
| ---- | ------------------------------------------------------------------ |
| RG01 | Un article doit obligatoirement être associé à un emballage        |
| RG02 | Le prix unitaire et le poids doivent être strictement positifs     |
| RG03 | Une commande suit le cycle : En attente → Validée → Expédiée       |
| RG04 | La validation d'une commande décrémente automatiquement les stocks |
| RG05 | L'annulation d'une commande validée restaure les stocks            |
| RG06 | On ne peut pas supprimer un emballage utilisé par des articles     |
| RG07 | Le total HT et le poids sont calculés automatiquement              |
| RG08 | Chaque action utilisateur est journalisée (audit trail)            |
| RG09 | Les mots de passe sont hashés avec bcrypt (12 rounds)              |
| RG10 | Les tokens JWT expirent après 24 heures                            |

### 1.4 Exigences Fonctionnelles

- **EF01** : CRUD complet Articles, Emballages, Clients, Commandes
- **EF02** : Gestion du cycle de vie des commandes avec transitions validées
- **EF03** : Dashboard avec KPIs en temps réel
- **EF04** : Reporting avec graphiques (ventes par pays, par mois)
- **EF05** : Gestion des stocks avec alertes seuil
- **EF06** : Recherche et filtrage avec pagination
- **EF07** : Gestion des rôles (RBAC) : Admin, Gestionnaire, Agent
- **EF08** : Export des données pour analyse

### 1.5 Exigences Non Fonctionnelles

- **ENF01** : Temps de réponse < 500ms pour les opérations courantes
- **ENF02** : Support de 100 utilisateurs simultanés
- **ENF03** : Disponibilité 99.9%
- **ENF04** : Sécurité OWASP Top 10
- **ENF05** : Interface responsive (desktop, tablette, mobile)
- **ENF06** : Scalabilité horizontale via conteneurs Docker
- **ENF07** : Traçabilité complète (journal d'activités)

### 1.6 Analyse des Risques

| Risque             | Impact   | Probabilité | Mitigation                        |
| ------------------ | -------- | ----------- | --------------------------------- |
| Injection SQL      | Critique | Faible      | Requêtes paramétrées (mysql2)     |
| Perte de données   | Critique | Faible      | Sauvegardes automatiques + InnoDB |
| Surcharge serveur  | Élevé    | Moyen       | Rate limiting + pagination        |
| Accès non autorisé | Critique | Moyen       | JWT + RBAC + helmet               |
| Incohérence stock  | Élevé    | Moyen       | Transactions ACID + triggers      |

---

## 2. MODÉLISATION UML COMPLÈTE

### 2.1 Diagramme de Cas d'Utilisation

```
┌─────────────────────────────────────────────────────────────────┐
│                    Système PROJET INT                            │
│                                                                 │
│  ┌──────────────────┐     ┌──────────────────┐                 │
│  │ S'authentifier    │     │ Gérer Profil     │                 │
│  └────────┬─────────┘     └────────┬─────────┘                 │
│           │                        │                            │
│  ┌────────▼─────────┐     ┌───────▼──────────┐                 │
│  │ Gérer Articles   │     │ Gérer Emballages │                 │
│  │ (CRUD)           │     │ (CRUD)           │                 │
│  └────────┬─────────┘     └──────────────────┘                 │
│           │                                                     │
│  ┌────────▼─────────┐     ┌──────────────────┐                 │
│  │ Gérer Clients    │     │ Gérer Commandes  │                 │
│  │ (CRUD)           │     │ (CRUD + Cycle)   │                 │
│  └──────────────────┘     └────────┬─────────┘                 │
│                                    │                            │
│                           ┌────────▼─────────┐                 │
│  ┌──────────────────┐     │ Valider/Expédier │                 │
│  │ Consulter        │     │ /Annuler         │                 │
│  │ Dashboard        │     └──────────────────┘                 │
│  └──────────────────┘                                          │
│                           ┌──────────────────┐                 │
│  ┌──────────────────┐     │ Gérer            │                 │
│  │ Consulter        │     │ Utilisateurs     │                 │
│  │ Reporting        │     │ (Admin only)     │                 │
│  └──────────────────┘     └──────────────────┘                 │
│                                                                 │
│  ┌──────────────────┐                                          │
│  │ Suivi Stocks     │                                          │
│  └──────────────────┘                                          │
└─────────────────────────────────────────────────────────────────┘

Acteurs:
  👤 Admin ───────── Accès total
  👤 Gestionnaire ── CRUD + Validation + Reporting
  👤 Agent ────────── Consultation + Création commandes
```

**Explication** : Ce diagramme montre les interactions entre les 3 acteurs principaux et les fonctionnalités du système. L'Admin a accès à tous les cas d'utilisation. Le Gestionnaire peut gérer les données et valider les commandes. L'Agent peut consulter et créer des commandes.

### 2.2 Diagramme de Classes Détaillé

```
┌─────────────────────────────┐
│       <<entity>>            │
│        Emballage            │
├─────────────────────────────┤
│ + COD_EMB: VARCHAR(20) [PK] │
│ + DES_EMB: VARCHAR(200)     │
│ + QS_EMB: INT               │
│ + POID_EMB: DECIMAL(10,2)   │
├─────────────────────────────┤
│ + getStockDisponible(): INT  │
│ + decrementerStock(qty): void│
│ + isAlerte(): BOOLEAN        │
└──────────┬──────────────────┘
           │ 1
           │
           │ contient ▼
           │ *
┌──────────┴──────────────────┐         ┌─────────────────────────────┐
│       <<entity>>            │         │       <<entity>>            │
│        Article              │         │        Client               │
├─────────────────────────────┤         ├─────────────────────────────┤
│ + REF_ART: VARCHAR(20) [PK] │         │ + ID_CLIENT: INT [PK]       │
│ + DES_ART: VARCHAR(200)     │         │ + NOM_CLIENT: VARCHAR(200)  │
│ + POID_ART: DECIMAL(10,2)   │         │ + ADR_CLI: VARCHAR(300)     │
│ + PU_ART: DECIMAL(12,2)     │         │ + VILLE_CLI: VARCHAR(100)   │
│ + COD_EMB: VARCHAR(20) [FK] │         │ + PAYS_CLIENT: VARCHAR(100) │
│ + stock_qty: INT             │         │ + EMAIL: VARCHAR(150)       │
│ + seuil_alerte: INT          │         │ + TELEPHONE: VARCHAR(30)    │
│ + actif: BOOLEAN             │         │ + actif: BOOLEAN            │
├─────────────────────────────┤         ├─────────────────────────────┤
│ + calculerMontant(qty): DEC  │         │ + getNbCommandes(): INT     │
│ + isStockBas(): BOOLEAN      │         │ + getTotalAchats(): DECIMAL │
│ + desactiver(): void         │         │ + isInternational(): BOOL   │
└──────────┬──────────────────┘         └──────────┬──────────────────┘
           │ *                                      │ 1
           │                                        │
           │ concerne ▲                    passe ▼  │
           │ *                                      │ *
┌──────────┴──────────────────┐         ┌──────────┴──────────────────┐
│       <<entity>>            │         │       <<entity>>            │
│     LigneCommande           │◄────────│        Commande             │
├─────────────────────────────┤ 1    *  ├─────────────────────────────┤
│ + ID_LIGNE: INT [PK]        │         │ + NUM_COM: INT [PK]         │
│ + NUM_COM: INT [FK]          │         │ + DAT_COM: DATE             │
│ + REF_ART: VARCHAR(20) [FK] │         │ + COD_PAYS_LIV: VARCHAR     │
│ + QTE_COM: INT               │         │ + ID_CLIENT: INT [FK]       │
│ + PU_COM: DECIMAL(12,2)     │         │ + STATUT: ENUM              │
│ + montant_ligne: DECIMAL     │         │ + TOTAL_HT: DECIMAL(15,2)  │
│ + poids_ligne: DECIMAL       │         │ + TOTAL_POIDS: DECIMAL      │
├─────────────────────────────┤         ├─────────────────────────────┤
│ + getMontant(): DECIMAL      │         │ + valider(): void           │
│ + getPoids(): DECIMAL        │         │ + expedier(): void          │
└──────────────────────────────┘         │ + annuler(motif): void      │
                                         │ + getTotal(): DECIMAL       │
                                         │ + canTransition(s): BOOL    │
┌─────────────────────────────┐         └─────────────────────────────┘
│       <<entity>>            │
│      Utilisateur            │
├─────────────────────────────┤
│ + id_user: INT [PK]         │
│ + nom_user: VARCHAR(100)    │
│ + prenom_user: VARCHAR(100) │
│ + email: VARCHAR(150) [UQ]  │
│ + mot_de_passe: VARCHAR(255)│
│ + role: ENUM                │
│ + actif: BOOLEAN            │
├─────────────────────────────┤
│ + authenticate(pwd): TOKEN  │
│ + hasRole(role): BOOLEAN    │
│ + changePassword(): void    │
└─────────────────────────────┘

Cardinalités:
  Emballage 1 ──── * Article       (Un emballage contient plusieurs articles)
  Client    1 ──── * Commande      (Un client passe plusieurs commandes)
  Commande  1 ──── * LigneCommande (Une commande a plusieurs lignes)
  Article   1 ──── * LigneCommande (Un article apparaît dans plusieurs lignes)
```

**Explication** : Ce diagramme de classes modélise les 6 entités principales du système avec leurs attributs, méthodes métier et relations. Les cardinalités sont clairement définies : un emballage peut contenir plusieurs articles (1.._), un client passe plusieurs commandes (1.._), et chaque commande contient plusieurs lignes (1..\*).

### 2.3 Diagramme de Séquence - Passation et Validation de Commande

```
Agent          Frontend       API Backend      Base de Données
  │                │               │                  │
  │ Créer commande │               │                  │
  ├───────────────►│               │                  │
  │                │ POST /api/    │                  │
  │                │ commandes     │                  │
  │                ├──────────────►│                  │
  │                │               │ Vérifier JWT     │
  │                │               ├──┐               │
  │                │               │  │ Token valide  │
  │                │               │◄─┘               │
  │                │               │ BEGIN TRANSACTION│
  │                │               ├─────────────────►│
  │                │               │                  │
  │                │               │ Vérifier Client  │
  │                │               ├─────────────────►│
  │                │               │◄─────────────────┤
  │                │               │                  │
  │                │               │ Vérifier Stock   │
  │                │               │ pour chaque art. │
  │                │               ├─────────────────►│
  │                │               │◄─────────────────┤
  │                │               │                  │
  │                │               │ INSERT commande  │
  │                │               ├─────────────────►│
  │                │               │◄─────────────────┤
  │                │               │                  │
  │                │               │ INSERT lignes    │
  │                │               ├─────────────────►│
  │                │               │◄─────────────────┤
  │                │               │                  │
  │                │               │ COMMIT           │
  │                │               ├─────────────────►│
  │                │               │                  │
  │                │ 201 Created   │                  │
  │                │◄──────────────┤                  │
  │ Commande créée │               │                  │
  │◄───────────────┤               │                  │
  │                │               │                  │
  ═══════════════════ VALIDATION ════════════════════
  │                │               │                  │
  │ Valider        │               │                  │
  ├───────────────►│               │                  │
  │                │ PATCH /api/   │                  │
  │                │ commandes/:id │                  │
  │                │ /statut       │                  │
  │                ├──────────────►│                  │
  │                │               │ Vérifier rôle    │
  │                │               │ (admin/gest.)    │
  │                │               ├──┐               │
  │                │               │◄─┘               │
  │                │               │                  │
  │                │               │ Vérifier stocks  │
  │                │               ├─────────────────►│
  │                │               │◄─────────────────┤
  │                │               │                  │
  │                │               │ UPDATE statut    │
  │                │               │ → 'Validée'      │
  │                │               ├─────────────────►│
  │                │               │                  │
  │                │               │ Décrémenter      │
  │                │               │ stocks articles  │
  │                │               ├─────────────────►│
  │                │               │◄─────────────────┤
  │                │               │                  │
  │                │ 200 OK        │                  │
  │                │◄──────────────┤                  │
  │ Validée ✓      │               │                  │
  │◄───────────────┤               │                  │
```

**Explication** : Ce diagramme de séquence illustre les deux processus clés : la création d'une commande (avec vérification transactionnelle du stock) et sa validation (avec décrémentation automatique des stocks). Les transactions ACID garantissent la cohérence des données.

### 2.4 Diagramme d'Activités - Processus de Commande Export

```
         ┌─────────┐
         │ Début   │
         └────┬────┘
              ▼
    ┌─────────────────────┐
    │ Agent sélectionne   │
    │ le client            │
    └─────────┬───────────┘
              ▼
    ┌─────────────────────┐
    │ Agent ajoute des    │
    │ articles + quantités │
    └─────────┬───────────┘
              ▼
    ◆ Stock disponible ?
   / \
  Oui  Non
  │     │
  │     ▼
  │  ┌─────────────────┐
  │  │ Afficher erreur │
  │  │ stock insuffisant│
  │  └────────┬────────┘
  │           ▼
  │     ┌──────────┐
  │     │   Fin    │
  │     └──────────┘
  ▼
┌─────────────────────┐
│ Créer commande      │
│ (Statut: En attente)│
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│ Gestionnaire examine│
│ la commande          │
└─────────┬───────────┘
          ▼
    ◆ Décision ?
   / \
 Valider  Annuler
  │        │
  │        ▼
  │  ┌─────────────────┐
  │  │ Annuler commande│
  │  │ (Statut: Annulée)│
  │  └────────┬────────┘
  │           ▼
  │     ┌──────────┐
  │     │   Fin    │
  │     └──────────┘
  ▼
┌─────────────────────┐
│ Valider commande    │
│ + Décrémenter stocks│
│ (Statut: Validée)   │
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│ Préparer l'export   │
│ + Documentation     │
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│ Expédier commande   │
│ (Statut: Expédiée)  │
└─────────┬───────────┘
          ▼
    ┌──────────┐
    │   Fin    │
    └──────────┘
```

**Explication** : Ce diagramme d'activités décrit le flux complet du processus de commande export, depuis la sélection du client jusqu'à l'expédition, en passant par les points de décision (vérification stock, validation/annulation).

### 2.5 Diagramme d'États - Cycle de Vie de la Commande

```
                    ┌──────────────┐
                    │   Créée      │
                    └──────┬───────┘
                           │ [création]
                           ▼
                ┌──────────────────────┐
                │     EN ATTENTE       │
                │                      │
                │ entry/ notifier      │
                │ do/ calculer totaux  │
                └────────┬──────┬──────┘
          [validation]   │      │   [annulation]
          [stock OK]     │      │
                         ▼      ▼
          ┌──────────────────┐  ┌──────────────────┐
          │     VALIDÉE      │  │     ANNULÉE       │
          │                  │  │                    │
          │ entry/ décrém.   │  │ entry/ restaurer   │
          │ stocks           │  │ stocks (si validée)│
          │ do/ préparer     │  │ do/ notifier       │
          │ export           │  │ motif              │
          └────────┬──┬──────┘  └──────────────────┘
    [expédition]   │  │ [annulation]        ▲
                   │  └─────────────────────┘
                   ▼
          ┌──────────────────┐
          │     EXPÉDIÉE     │
          │                  │ [état final]
          │ entry/ date exp. │
          │ do/ suivi        │
          └──────────────────┘

Transitions autorisées:
  En attente → Validée     (si stock suffisant)
  En attente → Annulée     (sans restauration stock)
  Validée    → Expédiée    (après préparation)
  Validée    → Annulée     (avec restauration stock)
  Expédiée   → (état final, aucune transition)
  Annulée    → (état final, aucune transition)
```

**Explication** : Ce diagramme d'états montre le cycle de vie complet d'une commande avec ses 4 états et les transitions autorisées. Le pattern State Machine est implémenté dans le backend avec validation stricte des transitions.

### 2.6 Diagramme de Composants

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React.js)                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐          │
│  │   Auth   │ │  Pages   │ │ Charts   │ │  Layout  │          │
│  │ Context  │ │Components│ │(Recharts)│ │Components│          │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘          │
│       └─────────────┴────────────┴─────────────┘                │
│                           │                                      │
│                    ┌──────┴──────┐                               │
│                    │  API Service│ (Axios + JWT Interceptor)     │
│                    └──────┬──────┘                               │
└───────────────────────────┼─────────────────────────────────────┘
                            │ HTTP/REST + JWT
                            ▼
┌───────────────────────────────────────────────────────────────────┐
│                      BACKEND (Node.js / Express)                  │
│  ┌─────────┐ ┌─────────┐ ┌──────────┐ ┌─────────┐              │
│  │  Helmet  │ │  CORS   │ │Rate Limit│ │ Morgan  │ Middleware  │
│  └─────────┘ └─────────┘ └──────────┘ └─────────┘              │
│                                                                   │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│  │   Auth   │ │ Articles │ │ Clients  │ │Commandes │ Routes    │
│  │  Routes  │ │  Routes  │ │  Routes  │ │  Routes  │           │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘           │
│       │             │            │             │                  │
│  ┌────▼─────┐ ┌────▼─────┐ ┌───▼──────┐ ┌───▼──────┐          │
│  │   Auth   │ │ Articles │ │ Clients  │ │Commandes │Controllers│
│  │Controller│ │Controller│ │Controller│ │Controller│           │
│  └────┬─────┘ └────┬─────┘ └───┬──────┘ └───┬──────┘          │
│       └─────────────┴───────────┴─────────────┘                  │
│                           │                                       │
│                    ┌──────┴──────┐                                │
│                    │  MySQL Pool │ (mysql2/promise)               │
│                    └──────┬──────┘                                │
└───────────────────────────┼───────────────────────────────────────┘
                            │
                            ▼
┌───────────────────────────────────────────────────────────────────┐
│                      DATABASE (MySQL 8.0)                         │
│  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌──────────┐        │
│  │  Tables   │ │  Triggers │ │ Procédures│ │   Vues   │        │
│  │ (6 tables)│ │(6 triggers)│ │ stockées  │ │(7 vues)  │        │
│  └───────────┘ └───────────┘ └───────────┘ └──────────┘         │
└───────────────────────────────────────────────────────────────────┘
```

**Explication** : Ce diagramme de composants montre l'architecture 3-tiers du système : Frontend React (SPA avec routing côté client), Backend Express (API REST avec middleware de sécurité), et Base de données MySQL (avec triggers et procédures stockées).

### 2.7 Diagramme de Déploiement (Cloud)

```
┌────────────────────────────────────────────────────────────┐
│                    Cloud Provider (AWS/Azure)               │
│                                                             │
│  ┌────────────────────────────────────────────────────┐    │
│  │              Load Balancer (nginx)                  │    │
│  └───────────────────┬───────────────┬────────────────┘    │
│                      │               │                      │
│  ┌───────────────────▼───┐ ┌────────▼──────────────┐      │
│  │   Container: Frontend  │ │  Container: Backend   │      │
│  │   ┌─────────────────┐ │ │  ┌─────────────────┐  │      │
│  │   │ nginx            │ │ │  │ Node.js 18      │  │      │
│  │   │ React SPA (dist) │ │ │  │ Express API     │  │      │
│  │   │ Port: 80          │ │ │  │ Port: 3000      │  │      │
│  │   └─────────────────┘ │ │  └────────┬────────┘  │      │
│  └────────────────────────┘ └───────────┼───────────┘      │
│                                         │                   │
│                              ┌──────────▼──────────┐       │
│                              │  Container: MySQL   │       │
│                              │  ┌────────────────┐ │       │
│                              │  │ MySQL 8.0      │ │       │
│                              │  │ Port: 3306     │ │       │
│                              │  │ Volume: /data  │ │       │
│                              │  └────────────────┘ │       │
│                              └─────────────────────┘       │
│                                                             │
│  ┌──────────────────┐  ┌──────────────────┐                │
│  │  Monitoring       │  │  Logs (ELK)      │                │
│  │  (Prometheus)     │  │  Elasticsearch   │                │
│  │  Grafana          │  │  Logstash        │                │
│  └──────────────────┘  │  Kibana          │                │
│                         └──────────────────┘                │
└────────────────────────────────────────────────────────────┘
```

**Explication** : Ce diagramme de déploiement montre l'infrastructure cloud avec conteneurisation Docker. Le Load Balancer distribue le trafic, les conteneurs sont orchestrés via Docker Compose, et les outils de monitoring (Prometheus/Grafana) et logging (ELK) assurent l'observabilité.

---

## 3. ARCHITECTURE LOGICIELLE

### 3.1 Clean Architecture

```
┌─────────────────────────────────────────────┐
│              Couche Présentation            │
│         (Routes + Middleware Express)        │
│  • Authentification JWT                      │
│  • Validation des entrées                    │
│  • Formatage des réponses                    │
├─────────────────────────────────────────────┤
│              Couche Métier                   │
│           (Controllers/Services)             │
│  • Logique métier                           │
│  • Règles de gestion                        │
│  • Calculs (totaux, poids)                  │
│  • Machine à états (commandes)              │
├─────────────────────────────────────────────┤
│           Couche Données                     │
│         (MySQL + mysql2/promise)             │
│  • Requêtes SQL paramétrées                 │
│  • Pool de connexions                       │
│  • Triggers & Procédures stockées           │
│  • Transactions ACID                        │
└─────────────────────────────────────────────┘
```

### 3.2 Justification des Choix Techniques

| Technologie         | Justification                                                            |
| ------------------- | ------------------------------------------------------------------------ |
| **Node.js/Express** | Performance I/O non-bloquante, écosystème npm riche, adapté aux API REST |
| **MySQL 8.0**       | SGBD relationnel mature, support ACID, triggers, procédures stockées     |
| **React.js**        | Composants réutilisables, Virtual DOM performant, écosystème vaste       |
| **Vite**            | Build tool ultra-rapide, HMR instantané, configuration minimale          |
| **JWT**             | Stateless, scalable horizontalement, standard industriel                 |
| **bcryptjs**        | Hachage adaptatif, résistant aux attaques par force brute                |
| **Docker**          | Portabilité, reproductibilité, isolation des services                    |
| **Recharts**        | Bibliothèque React native pour graphiques, performante                   |
| **helmet**          | Protection automatique des headers HTTP                                  |
| **Winston**         | Logging structuré avec rotation des fichiers                             |

---

## 4. BASE DE DONNÉES MYSQL

### 4.1 Modèle Relationnel (3NF)

Le schéma est en **3ème Forme Normale** :

- **1NF** : Tous les attributs sont atomiques
- **2NF** : Pas de dépendance partielle (toutes les clés sont simples)
- **3NF** : Pas de dépendance transitive

### 4.2 Index Optimisés

| Table          | Index          | Colonnes         | Justification               |
| -------------- | -------------- | ---------------- | --------------------------- |
| utilisateurs   | idx_user_email | email            | Recherche login rapide      |
| article        | idx_art_emb    | COD_EMB          | Jointures article-emballage |
| article        | idx_art_prix   | PU_ART           | Filtrage par prix           |
| client         | idx_cli_pays   | PAYS_CLIENT      | Filtrage géographique       |
| commande       | idx_com_statut | STATUT           | Filtrage par statut         |
| commande       | idx_com_date   | DAT_COM          | Requêtes temporelles        |
| ligne_commande | uk_com_art     | NUM_COM, REF_ART | Unicité par commande        |

### 4.3 Triggers (6 triggers)

- Calcul automatique poids ligne (BEFORE INSERT/UPDATE)
- Mise à jour totaux commande (AFTER INSERT/UPDATE/DELETE)
- Gestion stock lors changement statut (AFTER UPDATE commande)

### 4.4 Procédures Stockées (8 procédures)

- Création/validation/expédition/annulation commande
- Rapport ventes par pays, top articles, alertes stock

### 4.5 Vues (7 vues)

- Dashboard KPIs, détail commandes, ventes par pays/mois, état stocks, top clients

---

## 5. SÉCURITÉ

| Menace                | Protection                 | Implémentation                     |
| --------------------- | -------------------------- | ---------------------------------- |
| **SQL Injection**     | Requêtes paramétrées       | mysql2 avec placeholders `?`       |
| **XSS**               | Content Security Policy    | helmet middleware                  |
| **CSRF**              | Token JWT (pas de cookies) | Bearer token dans headers          |
| **Brute Force**       | Rate Limiting              | express-rate-limit (100 req/15min) |
| **Man-in-the-middle** | HTTPS                      | Configuration production           |
| **Password Cracking** | Hachage fort               | bcrypt avec 12 salt rounds         |
| **HPP**               | Protection params          | hpp middleware                     |
| **Header Injection**  | Headers sécurisés          | helmet (X-Frame-Options, etc.)     |

---

## 6. DEVOPS & DÉPLOIEMENT

### 6.1 Docker Compose

- **3 services** : MySQL, Backend (Node.js), Frontend (nginx)
- **Health checks** : MySQL vérifié avant démarrage du backend
- **Volumes** : Persistance données MySQL
- **Réseau** : Bridge network isolé

### 6.2 CI/CD Pipeline Recommandé

```
Code Push → GitHub Actions → Build → Tests → Docker Build → Deploy
```

---

## 7. FRONTEND

### 7.1 Technologies

- **React 18** avec hooks et context API
- **React Router v6** pour navigation SPA
- **Recharts** pour graphiques analytiques
- **Axios** avec intercepteurs JWT
- **react-hot-toast** pour notifications

### 7.2 Pages

1. **Login** - Authentification JWT
2. **Dashboard** - 8 KPIs + 4 graphiques + tables
3. **Articles** - CRUD avec modal, recherche, pagination
4. **Emballages** - CRUD avec modal
5. **Clients** - CRUD avec filtrage pays
6. **Commandes** - CRUD + cycle de vie + détail
7. **Reporting** - Graphiques avancés + analyses export
8. **Stocks** - Monitoring temps réel
9. **Utilisateurs** - Gestion comptes (Admin)

---

## 8. OPTIMISATION & PERFORMANCE

| Stratégie              | Implémentation                                      |
| ---------------------- | --------------------------------------------------- |
| **Pagination**         | LIMIT/OFFSET côté SQL avec métadonnées              |
| **Index SQL**          | Index composites sur colonnes fréquemment requêtées |
| **Pool Connexions**    | 10 connexions MySQL réutilisées                     |
| **Lazy Loading**       | React.lazy() pour code splitting                    |
| **Transactions ACID**  | InnoDB avec isolation READ COMMITTED                |
| **Colonnes calculées** | montant_ligne GENERATED ALWAYS AS                   |
| **Soft Delete**        | Champ actif au lieu de suppression physique         |
| **Compression**        | gzip via nginx en production                        |

---

_Document généré pour soutenance Master - Février 2026_
_© PROJET INT - Système d'Information Distribué v1.0_
