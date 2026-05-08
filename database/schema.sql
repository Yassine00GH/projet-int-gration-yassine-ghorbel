-- ============================================================
-- 🏭 ARTISANAT - Système d'Information Distribué
-- Base de Données MySQL - Schéma Complet (3NF)
-- ============================================================
-- Auteur: Architecte SI ARTISANAT
-- Version: 1.0.0
-- Description: Schéma relationnel normalisé en 3ème forme normale
-- ============================================================
-- Création de la base de données
CREATE DATABASE IF NOT EXISTS artisanat_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE artisanat_db;
-- Désactivation des clés étrangères pour le nettoyage
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS panier;
DROP TABLE IF EXISTS code_promo;
DROP TABLE IF EXISTS ligne_commande;
DROP TABLE IF EXISTS commande;
DROP TABLE IF EXISTS client;
DROP TABLE IF EXISTS article;
DROP TABLE IF EXISTS emballage;
DROP TABLE IF EXISTS utilisateurs;
SET FOREIGN_KEY_CHECKS = 1;
-- ============================================================
-- TABLE: UTILISATEURS (Authentification & RBAC)
-- ============================================================
CREATE TABLE IF NOT EXISTS utilisateurs (
    id_user INT AUTO_INCREMENT PRIMARY KEY,
    nom_user VARCHAR(100) NOT NULL,
    prenom_user VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    mot_de_passe VARCHAR(255) NOT NULL,
    role ENUM('admin', 'gestionnaire', 'agent', 'client') NOT NULL DEFAULT 'client',
    actif BOOLEAN DEFAULT TRUE,
    derniere_connexion DATETIME NULL,
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
    date_modification DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_email (email),
    INDEX idx_user_role (role)
) ENGINE = InnoDB;
-- ============================================================
-- TABLE: EMBALLAGE
-- Règle: Un emballage peut contenir plusieurs articles
-- ============================================================
CREATE TABLE IF NOT EXISTS emballage (
    COD_EMB VARCHAR(20) PRIMARY KEY,
    DES_EMB VARCHAR(200) NOT NULL,
    QS_EMB INT NOT NULL DEFAULT 0 COMMENT 'Quantité en stock',
    POID_EMB DECIMAL(10, 2) NOT NULL COMMENT 'Poids en kg',
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
    date_modification DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT chk_qs_emb CHECK (QS_EMB >= 0),
    CONSTRAINT chk_poid_emb CHECK (POID_EMB > 0)
) ENGINE = InnoDB;
-- ============================================================
-- TABLE: ARTICLE
-- Règle: Chaque article est associé à un type d'emballage
-- ============================================================
CREATE TABLE IF NOT EXISTS article (
    REF_ART VARCHAR(20) PRIMARY KEY,
    DES_ART VARCHAR(200) NOT NULL,
    IMAGE_URL VARCHAR(500) NULL,
    POID_ART DECIMAL(10, 2) NOT NULL COMMENT 'Poids unitaire en kg',
    PU_ART DECIMAL(12, 2) NOT NULL COMMENT 'Prix unitaire HT',
    COD_EMB VARCHAR(20) NOT NULL,
    stock_qty INT NOT NULL DEFAULT 0 COMMENT 'Quantité en stock',
    seuil_alerte INT DEFAULT 10 COMMENT 'Seuil alerte stock',
    actif BOOLEAN DEFAULT TRUE,
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
    date_modification DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_art_emb FOREIGN KEY (COD_EMB) REFERENCES emballage(COD_EMB) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_poid_art CHECK (POID_ART > 0),
    CONSTRAINT chk_pu_art CHECK (PU_ART > 0),
    CONSTRAINT chk_stock CHECK (stock_qty >= 0),
    INDEX idx_art_emb (COD_EMB),
    INDEX idx_art_prix (PU_ART),
    INDEX idx_art_actif (actif)
) ENGINE = InnoDB;
-- ============================================================
-- TABLE: CLIENT
-- Règle: Clients internationaux avec informations de contact
-- ============================================================
CREATE TABLE IF NOT EXISTS client (
    ID_CLIENT INT AUTO_INCREMENT PRIMARY KEY,
    NOM_CLIENT VARCHAR(200) NOT NULL,
    ADR_CLI VARCHAR(300),
    VILLE_CLI VARCHAR(100),
    PAYS_CLIENT VARCHAR(100) NOT NULL,
    EMAIL VARCHAR(150) UNIQUE,
    TELEPHONE VARCHAR(30),
    code_postal VARCHAR(20),
    contact_nom VARCHAR(150),
    actif BOOLEAN DEFAULT TRUE,
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
    date_modification DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_cli_pays (PAYS_CLIENT),
    INDEX idx_cli_nom (NOM_CLIENT),
    INDEX idx_cli_email (EMAIL)
) ENGINE = InnoDB;
-- ============================================================
-- TABLE: COMMANDE
-- Règle: Une commande est passée par un client
-- Cycle de vie: En attente → Validée → Expédiée / Annulée
-- ============================================================
CREATE TABLE IF NOT EXISTS commande (
    NUM_COM INT AUTO_INCREMENT PRIMARY KEY,
    DAT_COM DATE NOT NULL DEFAULT (CURRENT_DATE),
    COD_PAYS_LIV VARCHAR(100) NOT NULL,
    ID_CLIENT INT NOT NULL,
    STATUT ENUM('En attente', 'Validée', 'Expédiée', 'Annulée') NOT NULL DEFAULT 'En attente',
    TOTAL_HT DECIMAL(15, 2) DEFAULT 0.00,
    TOTAL_POIDS DECIMAL(12, 2) DEFAULT 0.00,
    date_validation DATETIME NULL,
    date_expedition DATETIME NULL,
    date_annulation DATETIME NULL,
    notes TEXT,
    code_promo_applique VARCHAR(30) NULL,
    montant_reduction DECIMAL(12, 2) DEFAULT 0.00,
    created_by INT NULL,
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
    date_modification DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_com_cli FOREIGN KEY (ID_CLIENT) REFERENCES client(ID_CLIENT) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_com_user FOREIGN KEY (created_by) REFERENCES utilisateurs(id_user) ON UPDATE CASCADE ON DELETE
    SET NULL,
        INDEX idx_com_client (ID_CLIENT),
        INDEX idx_com_statut (STATUT),
        INDEX idx_com_date (DAT_COM),
        INDEX idx_com_pays (COD_PAYS_LIV)
) ENGINE = InnoDB;
-- ============================================================
-- TABLE: LIGNE_COMMANDE
-- Règle: Détail des articles commandés
-- ============================================================
CREATE TABLE IF NOT EXISTS ligne_commande (
    ID_LIGNE INT AUTO_INCREMENT PRIMARY KEY,
    NUM_COM INT NOT NULL,
    REF_ART VARCHAR(20) NOT NULL,
    QTE_COM INT NOT NULL DEFAULT 1,
    PU_COM DECIMAL(12, 2) NOT NULL COMMENT 'Prix unitaire au moment de la commande',
    montant_ligne DECIMAL(15, 2) GENERATED ALWAYS AS (QTE_COM * PU_COM) STORED,
    poids_ligne DECIMAL(12, 2) DEFAULT 0.00,
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_lc_com FOREIGN KEY (NUM_COM) REFERENCES commande(NUM_COM) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_lc_art FOREIGN KEY (REF_ART) REFERENCES article(REF_ART) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_qte CHECK (QTE_COM > 0),
    CONSTRAINT chk_pu_com CHECK (PU_COM > 0),
    UNIQUE KEY uk_com_art (NUM_COM, REF_ART),
    INDEX idx_lc_com (NUM_COM),
    INDEX idx_lc_art (REF_ART)
) ENGINE = InnoDB;
-- ============================================================
-- TABLE: PANIER (Persistance panier pour utilisateurs connectés)
-- Règle: Un utilisateur connecté peut sauvegarder son panier
-- Synchronisation cross-device via la base de données
-- ============================================================
CREATE TABLE IF NOT EXISTS panier (
    id_panier INT AUTO_INCREMENT PRIMARY KEY,
    id_user INT NOT NULL,
    REF_ART VARCHAR(20) NOT NULL,
    quantite INT NOT NULL DEFAULT 1,
    date_ajout DATETIME DEFAULT CURRENT_TIMESTAMP,
    date_modification DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_panier_user FOREIGN KEY (id_user) REFERENCES utilisateurs(id_user) ON DELETE CASCADE,
    CONSTRAINT fk_panier_art FOREIGN KEY (REF_ART) REFERENCES article(REF_ART) ON DELETE CASCADE,
    CONSTRAINT chk_panier_qty CHECK (quantite > 0),
    UNIQUE KEY uk_panier_user_art (id_user, REF_ART),
    INDEX idx_panier_user (id_user)
) ENGINE = InnoDB;
-- ============================================================
-- TABLE: CODE_PROMO (Codes promotionnels)
-- Règle: Codes de réduction applicables aux commandes
-- Types: pourcentage (ex: -10%) ou fixe (ex: -50€)
-- ============================================================
CREATE TABLE IF NOT EXISTS code_promo (
    id_promo INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(30) NOT NULL UNIQUE,
    type_reduction ENUM('pourcentage', 'fixe') NOT NULL,
    valeur DECIMAL(10, 2) NOT NULL COMMENT 'Valeur de la réduction',
    montant_min DECIMAL(12, 2) DEFAULT 0.00 COMMENT 'Montant minimum requis',
    date_debut DATE NOT NULL,
    date_fin DATE NOT NULL,
    nb_utilisations_max INT DEFAULT NULL,
    nb_utilisations INT DEFAULT 0,
    actif BOOLEAN DEFAULT TRUE,
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_promo_valeur CHECK (valeur > 0),
    INDEX idx_promo_code (code),
    INDEX idx_promo_dates (date_debut, date_fin)
) ENGINE = InnoDB;