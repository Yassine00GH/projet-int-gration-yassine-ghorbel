-- ============================================================
-- 🏭 ARTISANAT - Triggers MySQL
-- ============================================================
USE artisanat_db;
-- ============================================================
-- TRIGGER 1: Calcul automatique du poids ligne lors de l'insertion
-- ============================================================
DROP TRIGGER IF EXISTS trg_before_insert_ligne_commande;
CREATE TRIGGER trg_before_insert_ligne_commande BEFORE
INSERT ON ligne_commande FOR EACH ROW BEGIN
DECLARE v_poid_art DECIMAL(10, 2);
SELECT POID_ART INTO v_poid_art
FROM article
WHERE REF_ART = NEW.REF_ART;
SET NEW.poids_ligne = NEW.QTE_COM * v_poid_art;
END;
-- ============================================================
-- TRIGGER 2: Mise à jour totaux commande après insertion ligne
-- ============================================================
DROP TRIGGER IF EXISTS trg_after_insert_ligne_commande;
CREATE TRIGGER trg_after_insert_ligne_commande
AFTER
INSERT ON ligne_commande FOR EACH ROW BEGIN
UPDATE commande
SET TOTAL_HT = (
        SELECT COALESCE(SUM(montant_ligne), 0)
        FROM ligne_commande
        WHERE NUM_COM = NEW.NUM_COM
    ),
    TOTAL_POIDS = (
        SELECT COALESCE(SUM(poids_ligne), 0)
        FROM ligne_commande
        WHERE NUM_COM = NEW.NUM_COM
    )
WHERE NUM_COM = NEW.NUM_COM;
END;
-- ============================================================
-- TRIGGER 3: Mise à jour totaux commande après modification ligne
-- ============================================================
DROP TRIGGER IF EXISTS trg_after_update_ligne_commande;
CREATE TRIGGER trg_after_update_ligne_commande
AFTER
UPDATE ON ligne_commande FOR EACH ROW BEGIN
UPDATE commande
SET TOTAL_HT = (
        SELECT COALESCE(SUM(montant_ligne), 0)
        FROM ligne_commande
        WHERE NUM_COM = NEW.NUM_COM
    ),
    TOTAL_POIDS = (
        SELECT COALESCE(SUM(poids_ligne), 0)
        FROM ligne_commande
        WHERE NUM_COM = NEW.NUM_COM
    )
WHERE NUM_COM = NEW.NUM_COM;
END;
-- ============================================================
-- TRIGGER 4: Mise à jour totaux commande après suppression ligne
-- ============================================================
DROP TRIGGER IF EXISTS trg_after_delete_ligne_commande;
CREATE TRIGGER trg_after_delete_ligne_commande
AFTER DELETE ON ligne_commande FOR EACH ROW BEGIN
UPDATE commande
SET TOTAL_HT = (
        SELECT COALESCE(SUM(montant_ligne), 0)
        FROM ligne_commande
        WHERE NUM_COM = OLD.NUM_COM
    ),
    TOTAL_POIDS = (
        SELECT COALESCE(SUM(poids_ligne), 0)
        FROM ligne_commande
        WHERE NUM_COM = OLD.NUM_COM
    )
WHERE NUM_COM = OLD.NUM_COM;
END;
-- ============================================================
-- TRIGGER 5: Décrémentation stock emballage lors validation commande
-- ============================================================
DROP TRIGGER IF EXISTS trg_after_update_commande_statut;
CREATE TRIGGER trg_after_update_commande_statut
AFTER
UPDATE ON commande FOR EACH ROW BEGIN IF OLD.STATUT != 'Validée'
    AND NEW.STATUT = 'Validée' THEN
UPDATE article a
    INNER JOIN ligne_commande lc ON a.REF_ART = lc.REF_ART
SET a.stock_qty = a.stock_qty - lc.QTE_COM
WHERE lc.NUM_COM = NEW.NUM_COM;
UPDATE emballage e
    INNER JOIN article a ON e.COD_EMB = a.COD_EMB
    INNER JOIN ligne_commande lc ON a.REF_ART = lc.REF_ART
SET e.QS_EMB = e.QS_EMB - lc.QTE_COM
WHERE lc.NUM_COM = NEW.NUM_COM;
END IF;
IF OLD.STATUT = 'Validée'
AND NEW.STATUT = 'Annulée' THEN
UPDATE article a
    INNER JOIN ligne_commande lc ON a.REF_ART = lc.REF_ART
SET a.stock_qty = a.stock_qty + lc.QTE_COM
WHERE lc.NUM_COM = NEW.NUM_COM;
UPDATE emballage e
    INNER JOIN article a ON e.COD_EMB = a.COD_EMB
    INNER JOIN ligne_commande lc ON a.REF_ART = lc.REF_ART
SET e.QS_EMB = e.QS_EMB + lc.QTE_COM
WHERE lc.NUM_COM = NEW.NUM_COM;
END IF;
END;
-- ============================================================
-- TRIGGER 6: Calcul poids ligne avant mise à jour
-- ============================================================
DROP TRIGGER IF EXISTS trg_before_update_ligne_commande;
CREATE TRIGGER trg_before_update_ligne_commande BEFORE
UPDATE ON ligne_commande FOR EACH ROW BEGIN
DECLARE v_poid_art DECIMAL(10, 2);
SELECT POID_ART INTO v_poid_art
FROM article
WHERE REF_ART = NEW.REF_ART;
SET NEW.poids_ligne = NEW.QTE_COM * v_poid_art;
END;