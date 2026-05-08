-- ============================================================
-- 🏭 ARTISANAT - Système d'Information Complet
-- Base de Données PostgreSQL - Backup Intégral
-- ============================================================

-- Types ENUM
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'role_enum') THEN
        CREATE TYPE role_enum AS ENUM ('admin', 'gestionnaire', 'agent', 'client');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'statut_enum') THEN
        CREATE TYPE statut_enum AS ENUM ('En attente', 'Validée', 'Expédiée', 'Annulée');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'type_reduction_enum') THEN
        CREATE TYPE type_reduction_enum AS ENUM ('pourcentage', 'fixe');
    END IF;
END$$;

-- ============================================================
-- 1. SCHÉMA DES TABLES
-- ============================================================

CREATE TABLE IF NOT EXISTS utilisateurs (
    id_user SERIAL PRIMARY KEY,
    nom_user VARCHAR(100) NOT NULL,
    prenom_user VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    mot_de_passe VARCHAR(255) NOT NULL,
    role role_enum NOT NULL DEFAULT 'client',
    actif BOOLEAN DEFAULT TRUE,
    derniere_connexion TIMESTAMP NULL,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_modification TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_user_email ON utilisateurs (email);
CREATE INDEX IF NOT EXISTS idx_user_role ON utilisateurs (role);

CREATE TABLE IF NOT EXISTS emballage (
    COD_EMB VARCHAR(20) PRIMARY KEY,
    DES_EMB VARCHAR(200) NOT NULL,
    QS_EMB INT NOT NULL DEFAULT 0,
    POID_EMB DECIMAL(10, 2) NOT NULL,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_modification TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_qs_emb CHECK (QS_EMB >= 0),
    CONSTRAINT chk_poid_emb CHECK (POID_EMB > 0)
);

CREATE TABLE IF NOT EXISTS article (
    REF_ART VARCHAR(20) PRIMARY KEY,
    DES_ART VARCHAR(200) NOT NULL,
    IMAGE_URL VARCHAR(500) NULL,
    POID_ART DECIMAL(10, 2) NOT NULL,
    PU_ART DECIMAL(12, 2) NOT NULL,
    COD_EMB VARCHAR(20) NOT NULL,
    stock_qty INT NOT NULL DEFAULT 0,
    seuil_alerte INT DEFAULT 10,
    actif BOOLEAN DEFAULT TRUE,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_modification TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_art_emb FOREIGN KEY (COD_EMB) REFERENCES emballage(COD_EMB) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_poid_art CHECK (POID_ART > 0),
    CONSTRAINT chk_pu_art CHECK (PU_ART > 0),
    CONSTRAINT chk_stock CHECK (stock_qty >= 0)
);

CREATE TABLE IF NOT EXISTS client (
    ID_CLIENT SERIAL PRIMARY KEY,
    NOM_CLIENT VARCHAR(200) NOT NULL,
    ADR_CLI VARCHAR(300),
    VILLE_CLI VARCHAR(100),
    PAYS_CLIENT VARCHAR(100) NOT NULL,
    EMAIL VARCHAR(150) UNIQUE,
    TELEPHONE VARCHAR(30),
    code_postal VARCHAR(20),
    contact_nom VARCHAR(150),
    actif BOOLEAN DEFAULT TRUE,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_modification TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS commande (
    NUM_COM SERIAL PRIMARY KEY,
    DAT_COM DATE NOT NULL DEFAULT CURRENT_DATE,
    COD_PAYS_LIV VARCHAR(100) NOT NULL,
    ID_CLIENT INT NOT NULL,
    STATUT statut_enum NOT NULL DEFAULT 'En attente',
    TOTAL_HT DECIMAL(15, 2) DEFAULT 0.00,
    TOTAL_POIDS DECIMAL(12, 2) DEFAULT 0.00,
    date_validation TIMESTAMP NULL,
    date_expedition TIMESTAMP NULL,
    date_annulation TIMESTAMP NULL,
    notes TEXT,
    code_promo_applique VARCHAR(30) NULL,
    montant_reduction DECIMAL(12, 2) DEFAULT 0.00,
    created_by INT NULL,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_modification TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_com_cli FOREIGN KEY (ID_CLIENT) REFERENCES client(ID_CLIENT) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_com_user FOREIGN KEY (created_by) REFERENCES utilisateurs(id_user) ON UPDATE CASCADE ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS ligne_commande (
    ID_LIGNE SERIAL PRIMARY KEY,
    NUM_COM INT NOT NULL,
    REF_ART VARCHAR(20) NOT NULL,
    QTE_COM INT NOT NULL DEFAULT 1,
    PU_COM DECIMAL(12, 2) NOT NULL,
    montant_ligne DECIMAL(15, 2) GENERATED ALWAYS AS (QTE_COM * PU_COM) STORED,
    poids_ligne DECIMAL(12, 2) DEFAULT 0.00,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_lc_com FOREIGN KEY (NUM_COM) REFERENCES commande(NUM_COM) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_lc_art FOREIGN KEY (REF_ART) REFERENCES article(REF_ART) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_qte CHECK (QTE_COM > 0),
    CONSTRAINT chk_pu_com CHECK (PU_COM > 0),
    UNIQUE (NUM_COM, REF_ART)
);

CREATE TABLE IF NOT EXISTS panier (
    id_panier SERIAL PRIMARY KEY,
    id_user INT NOT NULL,
    REF_ART VARCHAR(20) NOT NULL,
    quantite INT NOT NULL DEFAULT 1,
    date_ajout TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_modification TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_panier_user FOREIGN KEY (id_user) REFERENCES utilisateurs(id_user) ON DELETE CASCADE,
    CONSTRAINT fk_panier_art FOREIGN KEY (REF_ART) REFERENCES article(REF_ART) ON DELETE CASCADE,
    CONSTRAINT chk_panier_qty CHECK (quantite > 0),
    UNIQUE (id_user, REF_ART)
);

CREATE TABLE IF NOT EXISTS code_promo (
    id_promo SERIAL PRIMARY KEY,
    code VARCHAR(30) NOT NULL UNIQUE,
    type_reduction type_reduction_enum NOT NULL,
    valeur DECIMAL(10, 2) NOT NULL,
    montant_min DECIMAL(12, 2) DEFAULT 0.00,
    date_debut DATE NOT NULL,
    date_fin DATE NOT NULL,
    nb_utilisations_max INT DEFAULT NULL,
    nb_utilisations INT DEFAULT 0,
    actif BOOLEAN DEFAULT TRUE,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_promo_valeur CHECK (valeur > 0)
);

-- ============================================================
-- 2. DONNÉES DE TEST (SEEDS)
-- ============================================================

INSERT INTO utilisateurs (nom_user, prenom_user, email, mot_de_passe, role) VALUES 
('Admin', 'System', 'admin@artisanat.com', '$2a$12$WdK9VgErlfarSb11PgXii.iVaO8z0Jb16vVfycLJyXrdS8BqkfFbO', 'admin'),
('Gestionnaire', 'Principal', 'gestionnaire@artisanat.com', '$2a$12$C7lWU0E0i0UjN66b887mdu/yy.64H9i.UMe35G5Se0zccrPObCLom', 'gestionnaire'),
('Agent', 'Commercial', 'agent@artisanat.com', '$2a$12$LjFHkQ2bcNq2N1VuoxOxxunAq5fFTYRn8zmSddDGli2G5bho2jCpS', 'agent'),
('Client', 'Test', 'client@artisanat.com', '$2a$12$HB3GGJhB9roPKiCXC7c/s./5nBvvx6Mi4WBaLSb59SeaZKvKIobca', 'client')
ON CONFLICT (email) DO NOTHING;

INSERT INTO emballage (COD_EMB, DES_EMB, QS_EMB, POID_EMB) VALUES 
('EMB001', 'Carton standard 30x30x30', 500, 0.50),
('EMB002', 'Carton renforcé 50x40x30', 350, 1.20),
('EMB003', 'Caisse bois petite', 200, 3.00),
('EMB004', 'Caisse bois grande', 150, 5.50),
('EMB005', 'Palette standard EUR', 100, 25.00),
('EMB006', 'Tube carton long', 300, 0.80),
('EMB007', 'Sac kraft résistant', 800, 0.15),
('EMB008', 'Boîte luxe cadeau', 400, 0.70)
ON CONFLICT (COD_EMB) DO NOTHING;

INSERT INTO article (REF_ART, DES_ART, POID_ART, PU_ART, COD_EMB, stock_qty, seuil_alerte) VALUES 
('ART001', 'Margoum traditionnel de Kairouan 200x150', 4.50, 250.00, 'EMB002', 120, 15),
('ART002', 'Poterie artisanale de Nabeul', 2.30, 85.00, 'EMB001', 200, 20),
('ART003', 'Lanterne traditionnelle en cuivre', 3.80, 175.00, 'EMB003', 80, 10),
('ART004', 'Plateau en bois d''olivier sculpté', 1.50, 120.00, 'EMB001', 150, 15),
('ART005', 'Tajine en céramique de Nabeul', 3.20, 95.00, 'EMB002', 180, 20),
('ART006', 'Pouf en cuir de Tunis', 5.00, 82.00, 'EMB004', 60, 8),
('ART007', 'Coussin kilim de Kairouan', 1.20, 65.00, 'EMB001', 250, 25),
('ART008', 'Miroir cadre bois ciselé', 6.50, 320.00, 'EMB004', 40, 5),
('ART009', 'Service à thé tunisien complet', 4.00, 280.00, 'EMB003', 90, 10),
('ART010', 'Coffret bijoux marqueterie', 0.80, 55.00, 'EMB008', 300, 30),
('ART011', 'Lampe mosaïque de Carthage', 2.50, 195.00, 'EMB002', 70, 10),
('ART012', 'Table basse en mosaïque d''El Jem', 18.00, 650.00, 'EMB005', 25, 5),
('ART013', 'Fontaine murale en mosaïque', 12.00, 450.00, 'EMB005', 30, 5),
('ART014', 'Set de bougies jasmin x6', 1.50, 45.00, 'EMB008', 350, 35),
('ART015', 'Klim artisanal tissé main 180x120', 3.80, 380.00, 'EMB002', 55, 8)
ON CONFLICT (REF_ART) DO NOTHING;

UPDATE article SET IMAGE_URL = 'https://images.unsplash.com/photo-1600166898405-da9535204843?q=80&w=800&auto=format&fit=crop' WHERE REF_ART = 'ART001';
UPDATE article SET IMAGE_URL = 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?q=80&w=800&auto=format&fit=crop' WHERE REF_ART = 'ART002';
UPDATE article SET IMAGE_URL = '/uploads/articles/laterne.png' WHERE REF_ART = 'ART003';
UPDATE article SET IMAGE_URL = '/uploads/articles/plt.png' WHERE REF_ART = 'ART004';
UPDATE article SET IMAGE_URL = '/uploads/articles/tajine.png' WHERE REF_ART = 'ART005';
UPDATE article SET IMAGE_URL = '/uploads/articles/pouf.png' WHERE REF_ART = 'ART006';
UPDATE article SET IMAGE_URL = '/uploads/articles/coussin.png' WHERE REF_ART = 'ART007';
UPDATE article SET IMAGE_URL = '/uploads/articles/miroir.png' WHERE REF_ART = 'ART008';
UPDATE article SET IMAGE_URL = '/uploads/articles/the.png' WHERE REF_ART = 'ART009';
UPDATE article SET IMAGE_URL = '/uploads/articles/coffret.png' WHERE REF_ART = 'ART010';
UPDATE article SET IMAGE_URL = '/uploads/articles/lampe.png' WHERE REF_ART = 'ART011';
UPDATE article SET IMAGE_URL = '/uploads/articles/table.png' WHERE REF_ART = 'ART012';
UPDATE article SET IMAGE_URL = 'https://i.pinimg.com/originals/21/9d/62/219d624148f2b01db5bfcbdc28c1a4a0.jpg' WHERE REF_ART = 'ART013';
UPDATE article SET IMAGE_URL = 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?q=80&w=800&auto=format&fit=crop' WHERE REF_ART = 'ART014';
UPDATE article SET IMAGE_URL = '/uploads/articles/klim.png' WHERE REF_ART = 'ART015';

INSERT INTO client (NOM_CLIENT, ADR_CLI, VILLE_CLI, PAYS_CLIENT, EMAIL, TELEPHONE, code_postal, contact_nom) VALUES 
('Maison du Monde SA', '23 Rue de Rivoli', 'Paris', 'France', 'import@maisondumonde.fr', '+33145678901', '75001', 'Jean Dupont'),
('Artisan Gallery LLC', '456 5th Avenue', 'New York', 'États-Unis', 'orders@artisangallery.com', '+12125551234', '10018', 'Sarah Johnson'),
('Mediterranean Crafts GmbH', 'Berliner Str. 45', 'Munich', 'Allemagne', 'einkauf@medcrafts.de', '+498912345678', '80331', 'Hans Mueller'),
('Oriental House Ltd', '12 Baker Street', 'London', 'Royaume-Uni', 'buying@orientalhouse.co.uk', '+442071234567', 'W1U 3BW', 'James Wilson'),
('Casa Artesanal SL', 'Calle Mayor 78', 'Madrid', 'Espagne', 'compras@casartesanal.es', '+34915678901', '28013', 'María García'),
('Design Nomad BV', 'Keizersgracht 123', 'Amsterdam', 'Pays-Bas', 'info@designnomad.nl', '+31201234567', '1015 CJ', 'Pieter van Berg'),
('Exotic Home AB', 'Drottninggatan 50', 'Stockholm', 'Suède', 'order@exotichome.se', '+46812345678', '111 21', 'Erik Johansson'),
('Dubai Artisanat Trading', 'Sheikh Zayed Road', 'Dubai', 'Émirats Arabes Unis', 'purchase@dubaiart.ae', '+97142345678', '00000', 'Ahmed Al Rashid'),
('Sakura Imports Co.', '3-5-1 Ginza, Chuo-ku', 'Tokyo', 'Japon', 'import@sakuraco.jp', '+81345678901', '104-0061', 'Yuki Tanaka'),
('Maple Decor Inc.', '789 Queen Street West', 'Toronto', 'Canada', 'orders@mapledecor.ca', '+14165551234', 'M5V 2A4', 'Michael Brown'),
('Artesanato Global Ltda', 'Rua Augusta 1200', 'São Paulo', 'Brésil', 'compras@artglobal.com.br', '+551123456789', '01304-001', 'Carlos Silva'),
('Décor Afrique SARL', 'Avenue Mohammed V', 'Dakar', 'Sénégal', 'import@decorafrique.sn', '+221338901234', '10000', 'Mamadou Diop')
ON CONFLICT (EMAIL) DO NOTHING;

INSERT INTO commande (DAT_COM, COD_PAYS_LIV, ID_CLIENT, STATUT, TOTAL_HT, TOTAL_POIDS, notes) VALUES 
('2025-11-15', 'France', 1, 'Expédiée', 2850.00, 45.50, 'Commande urgente salon Paris'),
('2025-11-20', 'États-Unis', 2, 'Expédiée', 5200.00, 68.00, 'Black Friday special'),
('2025-12-01', 'Allemagne', 3, 'Validée', 1750.00, 28.30, 'Commande Noël'),
('2025-12-10', 'Royaume-Uni', 4, 'Validée', 3400.00, 52.00, NULL),
('2025-12-15', 'Espagne', 5, 'En attente', 890.00, 14.20, 'Nouvelle collection'),
('2025-12-20', 'France', 1, 'En attente', 4500.00, 72.00, 'Réassort'),
('2026-01-05', 'Japon', 9, 'Expédiée', 7800.00, 95.00, 'Collection sakura'),
('2026-01-10', 'Canada', 10, 'Validée', 2100.00, 33.50, NULL)
ON CONFLICT DO NOTHING;

INSERT INTO ligne_commande (NUM_COM, REF_ART, QTE_COM, PU_COM) VALUES 
(1, 'ART001', 5, 250.00), (1, 'ART002', 10, 85.00), (1, 'ART005', 8, 95.00),
(2, 'ART003', 10, 175.00), (2, 'ART006', 8, 210.00), (2, 'ART009', 5, 280.00),
(3, 'ART004', 5, 120.00), (3, 'ART007', 15, 65.00),
(4, 'ART008', 3, 320.00), (4, 'ART011', 5, 195.00), (4, 'ART015', 4, 380.00),
(5, 'ART010', 10, 55.00), (5, 'ART014', 8, 45.00),
(6, 'ART001', 8, 250.00), (6, 'ART012', 2, 650.00), (6, 'ART013', 2, 450.00)
ON CONFLICT DO NOTHING;

INSERT INTO code_promo (code, type_reduction, valeur, montant_min, date_debut, date_fin, nb_utilisations_max, actif) VALUES 
('WELCOME10', 'pourcentage', 10.00, 0.00, '2024-01-01', '2027-12-31', 100, TRUE),
('PROMO20', 'pourcentage', 20.00, 500.00, '2024-01-01', '2027-12-31', 50, TRUE),
('NOEL50', 'fixe', 50.00, 1000.00, '2025-12-01', '2027-12-31', 200, TRUE)
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 3. VUES
-- ============================================================

CREATE OR REPLACE VIEW v_commandes_detail AS
SELECT c.NUM_COM, c.DAT_COM, c.STATUT, c.COD_PAYS_LIV, c.TOTAL_HT, c.TOTAL_POIDS, c.date_validation, c.date_expedition, c.notes,
    cl.ID_CLIENT, cl.NOM_CLIENT, cl.PAYS_CLIENT, cl.EMAIL AS client_email, cl.TELEPHONE AS client_tel,
    u.nom_user AS createur_nom, u.prenom_user AS createur_prenom,
    (SELECT COUNT(*) FROM ligne_commande lc WHERE lc.NUM_COM = c.NUM_COM) AS nb_lignes
FROM commande c
INNER JOIN client cl ON c.ID_CLIENT = cl.ID_CLIENT
LEFT JOIN utilisateurs u ON c.created_by = u.id_user;

CREATE OR REPLACE VIEW v_lignes_commande_detail AS
SELECT lc.ID_LIGNE, lc.NUM_COM, lc.REF_ART, a.DES_ART, lc.QTE_COM, lc.PU_COM, lc.montant_ligne, lc.poids_ligne, a.POID_ART, e.COD_EMB, e.DES_EMB
FROM ligne_commande lc
INNER JOIN article a ON lc.REF_ART = a.REF_ART
INNER JOIN emballage e ON a.COD_EMB = e.COD_EMB;

CREATE OR REPLACE VIEW v_dashboard_kpis AS
SELECT 
    (SELECT COUNT(*) FROM commande WHERE STATUT = 'En attente') AS commandes_en_attente,
    (SELECT COUNT(*) FROM commande WHERE STATUT = 'Validée') AS commandes_validees,
    (SELECT COUNT(*) FROM commande WHERE STATUT = 'Expédiée') AS commandes_expediees,
    (SELECT COUNT(*) FROM commande WHERE STATUT = 'Annulée') AS commandes_annulees,
    (SELECT COUNT(*) FROM commande) AS total_commandes,
    (SELECT COALESCE(SUM(TOTAL_HT), 0) FROM commande WHERE STATUT IN ('Validée', 'Expédiée')) AS chiffre_affaires_total,
    (SELECT COUNT(*) FROM client WHERE actif = TRUE) AS total_clients_actifs,
    (SELECT COUNT(*) FROM article WHERE actif = TRUE) AS total_articles_actifs,
    (SELECT COUNT(*) FROM article WHERE stock_qty <= seuil_alerte) AS articles_stock_bas;

-- ============================================================
-- 4. TRIGGERS
-- ============================================================

CREATE OR REPLACE FUNCTION set_poids_ligne() RETURNS TRIGGER AS $$
DECLARE
    v_poid_art DECIMAL(10, 2);
BEGIN
    SELECT POID_ART INTO v_poid_art FROM article WHERE REF_ART = NEW.REF_ART;
    NEW.poids_ligne := NEW.QTE_COM * v_poid_art;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_before_insert_ligne_commande ON ligne_commande;
CREATE TRIGGER trg_before_insert_ligne_commande BEFORE INSERT ON ligne_commande FOR EACH ROW EXECUTE FUNCTION set_poids_ligne();

CREATE OR REPLACE FUNCTION update_commande_totals() RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        UPDATE commande SET 
            TOTAL_HT = (SELECT COALESCE(SUM(montant_ligne), 0) FROM ligne_commande WHERE NUM_COM = OLD.NUM_COM),
            TOTAL_POIDS = (SELECT COALESCE(SUM(poids_ligne), 0) FROM ligne_commande WHERE NUM_COM = OLD.NUM_COM)
        WHERE NUM_COM = OLD.NUM_COM;
        RETURN OLD;
    ELSE
        UPDATE commande SET 
            TOTAL_HT = (SELECT COALESCE(SUM(montant_ligne), 0) FROM ligne_commande WHERE NUM_COM = NEW.NUM_COM),
            TOTAL_POIDS = (SELECT COALESCE(SUM(poids_ligne), 0) FROM ligne_commande WHERE NUM_COM = NEW.NUM_COM)
        WHERE NUM_COM = NEW.NUM_COM;
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_after_insert_ligne_commande ON ligne_commande;
CREATE TRIGGER trg_after_insert_ligne_commande AFTER INSERT ON ligne_commande FOR EACH ROW EXECUTE FUNCTION update_commande_totals();

DROP TRIGGER IF EXISTS trg_after_update_ligne_commande ON ligne_commande;
CREATE TRIGGER trg_after_update_ligne_commande AFTER UPDATE ON ligne_commande FOR EACH ROW EXECUTE FUNCTION update_commande_totals();

DROP TRIGGER IF EXISTS trg_after_delete_ligne_commande ON ligne_commande;
CREATE TRIGGER trg_after_delete_ligne_commande AFTER DELETE ON ligne_commande FOR EACH ROW EXECUTE FUNCTION update_commande_totals();

CREATE OR REPLACE FUNCTION update_stock_on_statut() RETURNS TRIGGER AS $$
BEGIN 
    IF OLD.STATUT != 'Validée' AND NEW.STATUT = 'Validée' THEN
        UPDATE article a SET stock_qty = stock_qty - lc.QTE_COM FROM ligne_commande lc WHERE a.REF_ART = lc.REF_ART AND lc.NUM_COM = NEW.NUM_COM;
        UPDATE emballage e SET QS_EMB = QS_EMB - lc.QTE_COM FROM article a, ligne_commande lc WHERE e.COD_EMB = a.COD_EMB AND a.REF_ART = lc.REF_ART AND lc.NUM_COM = NEW.NUM_COM;
    END IF;
    IF OLD.STATUT = 'Validée' AND NEW.STATUT = 'Annulée' THEN
        UPDATE article a SET stock_qty = stock_qty + lc.QTE_COM FROM ligne_commande lc WHERE a.REF_ART = lc.REF_ART AND lc.NUM_COM = NEW.NUM_COM;
        UPDATE emballage e SET QS_EMB = QS_EMB + lc.QTE_COM FROM article a, ligne_commande lc WHERE e.COD_EMB = a.COD_EMB AND a.REF_ART = lc.REF_ART AND lc.NUM_COM = NEW.NUM_COM;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_after_update_commande_statut ON commande;
CREATE TRIGGER trg_after_update_commande_statut AFTER UPDATE ON commande FOR EACH ROW EXECUTE FUNCTION update_stock_on_statut();
