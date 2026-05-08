-- ============================================================
-- 🏭 ARTISANAT - Procédures Stockées MySQL
-- ============================================================
USE artisanat_db;
-- ============================================================
-- PROCÉDURE 1: Créer une commande complète avec lignes
-- ============================================================
DROP PROCEDURE IF EXISTS sp_creer_commande;
CREATE PROCEDURE sp_creer_commande(
    IN p_id_client INT,
    IN p_cod_pays_liv VARCHAR(100),
    IN p_created_by INT,
    IN p_notes TEXT,
    OUT p_num_com INT
) BEGIN
DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK;
RESIGNAL;
END;
START TRANSACTION;
INSERT INTO commande (
        DAT_COM,
        COD_PAYS_LIV,
        ID_CLIENT,
        STATUT,
        notes,
        created_by
    )
VALUES (
        CURRENT_DATE,
        p_cod_pays_liv,
        p_id_client,
        'En attente',
        p_notes,
        p_created_by
    );
SET p_num_com = LAST_INSERT_ID();
COMMIT;
END;
-- ============================================================
-- PROCÉDURE 2: Ajouter une ligne à une commande
-- ============================================================
DROP PROCEDURE IF EXISTS sp_ajouter_ligne_commande;
CREATE PROCEDURE sp_ajouter_ligne_commande(
    IN p_num_com INT,
    IN p_ref_art VARCHAR(20),
    IN p_qte INT
) BEGIN
DECLARE v_pu DECIMAL(12, 2);
DECLARE v_stock INT;
DECLARE v_statut VARCHAR(20);
SELECT STATUT INTO v_statut
FROM commande
WHERE NUM_COM = p_num_com;
IF v_statut != 'En attente' THEN SIGNAL SQLSTATE '45000'
SET MESSAGE_TEXT = 'Impossible de modifier une commande qui n''est pas en attente';
END IF;
SELECT PU_ART,
    stock_qty INTO v_pu,
    v_stock
FROM article
WHERE REF_ART = p_ref_art;
IF v_stock < p_qte THEN SIGNAL SQLSTATE '45000'
SET MESSAGE_TEXT = 'Stock insuffisant pour cet article';
END IF;
INSERT INTO ligne_commande (NUM_COM, REF_ART, QTE_COM, PU_COM)
VALUES (p_num_com, p_ref_art, p_qte, v_pu) ON DUPLICATE KEY
UPDATE QTE_COM = QTE_COM + p_qte;
END;
-- ============================================================
-- PROCÉDURE 3: Valider une commande
-- ============================================================
DROP PROCEDURE IF EXISTS sp_valider_commande;
CREATE PROCEDURE sp_valider_commande(IN p_num_com INT) BEGIN
DECLARE v_statut VARCHAR(20);
SELECT STATUT INTO v_statut
FROM commande
WHERE NUM_COM = p_num_com;
IF v_statut != 'En attente' THEN SIGNAL SQLSTATE '45000'
SET MESSAGE_TEXT = 'Seules les commandes en attente peuvent être validées';
END IF;
UPDATE commande
SET STATUT = 'Validée',
    date_validation = NOW()
WHERE NUM_COM = p_num_com;
END;
-- ============================================================
-- PROCÉDURE 4: Expédier une commande
-- ============================================================
DROP PROCEDURE IF EXISTS sp_expedier_commande;
CREATE PROCEDURE sp_expedier_commande(IN p_num_com INT) BEGIN
DECLARE v_statut VARCHAR(20);
SELECT STATUT INTO v_statut
FROM commande
WHERE NUM_COM = p_num_com;
IF v_statut != 'Validée' THEN SIGNAL SQLSTATE '45000'
SET MESSAGE_TEXT = 'Seules les commandes validées peuvent être expédiées';
END IF;
UPDATE commande
SET STATUT = 'Expédiée',
    date_expedition = NOW()
WHERE NUM_COM = p_num_com;
END;
-- ============================================================
-- PROCÉDURE 5: Annuler une commande
-- ============================================================
DROP PROCEDURE IF EXISTS sp_annuler_commande;
CREATE PROCEDURE sp_annuler_commande(IN p_num_com INT, IN p_motif TEXT) BEGIN
DECLARE v_statut VARCHAR(20);
SELECT STATUT INTO v_statut
FROM commande
WHERE NUM_COM = p_num_com;
IF v_statut = 'Expédiée' THEN SIGNAL SQLSTATE '45000'
SET MESSAGE_TEXT = 'Impossible annuler une commande déjà expédiée';
END IF;
IF v_statut = 'Annulée' THEN SIGNAL SQLSTATE '45000'
SET MESSAGE_TEXT = 'Cette commande est déjà annulée';
END IF;
UPDATE commande
SET STATUT = 'Annulée',
    date_annulation = NOW(),
    notes = CONCAT(COALESCE(notes, ''), '\nAnnulation: ', p_motif)
WHERE NUM_COM = p_num_com;
END;
-- ============================================================
-- PROCÉDURE 6: Rapport ventes par pays
-- ============================================================
DROP PROCEDURE IF EXISTS sp_rapport_ventes_pays;
CREATE PROCEDURE sp_rapport_ventes_pays(
    IN p_date_debut DATE,
    IN p_date_fin DATE
) BEGIN
SELECT c.COD_PAYS_LIV AS pays,
    COUNT(DISTINCT c.NUM_COM) AS nb_commandes,
    SUM(c.TOTAL_HT) AS total_ventes,
    SUM(c.TOTAL_POIDS) AS total_poids,
    AVG(c.TOTAL_HT) AS moyenne_commande
FROM commande c
WHERE c.DAT_COM BETWEEN p_date_debut AND p_date_fin
    AND c.STATUT IN ('Validée', 'Expédiée')
GROUP BY c.COD_PAYS_LIV
ORDER BY total_ventes DESC;
END;
-- ============================================================
-- PROCÉDURE 7: Rapport articles les plus vendus
-- ============================================================
DROP PROCEDURE IF EXISTS sp_top_articles;
CREATE PROCEDURE sp_top_articles(IN p_limit INT) BEGIN
SELECT a.REF_ART,
    a.DES_ART,
    SUM(lc.QTE_COM) AS total_vendu,
    SUM(lc.montant_ligne) AS chiffre_affaires,
    COUNT(DISTINCT lc.NUM_COM) AS nb_commandes
FROM ligne_commande lc
    INNER JOIN article a ON lc.REF_ART = a.REF_ART
    INNER JOIN commande c ON lc.NUM_COM = c.NUM_COM
WHERE c.STATUT IN ('Validée', 'Expédiée')
GROUP BY a.REF_ART,
    a.DES_ART
ORDER BY total_vendu DESC
LIMIT p_limit;
END;
-- ============================================================
-- PROCÉDURE 8: Alerte stock bas
-- ============================================================
DROP PROCEDURE IF EXISTS sp_alerte_stock;
CREATE PROCEDURE sp_alerte_stock() BEGIN
SELECT a.REF_ART,
    a.DES_ART,
    a.stock_qty,
    a.seuil_alerte,
    e.COD_EMB,
    e.DES_EMB,
    e.QS_EMB
FROM article a
    INNER JOIN emballage e ON a.COD_EMB = e.COD_EMB
WHERE a.stock_qty <= a.seuil_alerte
    OR e.QS_EMB <= 10
ORDER BY a.stock_qty ASC;
END;