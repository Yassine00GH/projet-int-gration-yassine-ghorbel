-- ============================================================
-- 🏭 ARTISANAT - Vues MySQL pour Reporting
-- ============================================================
USE artisanat_db;
-- ============================================================
-- VUE 1: Vue détaillée des commandes
-- ============================================================
CREATE OR REPLACE VIEW v_commandes_detail AS
SELECT c.NUM_COM,
    c.DAT_COM,
    c.STATUT,
    c.COD_PAYS_LIV,
    c.TOTAL_HT,
    c.TOTAL_POIDS,
    c.date_validation,
    c.date_expedition,
    c.notes,
    cl.ID_CLIENT,
    cl.NOM_CLIENT,
    cl.PAYS_CLIENT,
    cl.EMAIL AS client_email,
    cl.TELEPHONE AS client_tel,
    u.nom_user AS createur_nom,
    u.prenom_user AS createur_prenom,
    (
        SELECT COUNT(*)
        FROM ligne_commande lc
        WHERE lc.NUM_COM = c.NUM_COM
    ) AS nb_lignes
FROM commande c
    INNER JOIN client cl ON c.ID_CLIENT = cl.ID_CLIENT
    LEFT JOIN utilisateurs u ON c.created_by = u.id_user;
-- ============================================================
-- VUE 2: Vue lignes de commande avec détails article
-- ============================================================
CREATE OR REPLACE VIEW v_lignes_commande_detail AS
SELECT lc.ID_LIGNE,
    lc.NUM_COM,
    lc.REF_ART,
    a.DES_ART,
    lc.QTE_COM,
    lc.PU_COM,
    lc.montant_ligne,
    lc.poids_ligne,
    a.POID_ART,
    e.COD_EMB,
    e.DES_EMB
FROM ligne_commande lc
    INNER JOIN article a ON lc.REF_ART = a.REF_ART
    INNER JOIN emballage e ON a.COD_EMB = e.COD_EMB;
-- ============================================================
-- VUE 3: Dashboard KPIs
-- ============================================================
CREATE OR REPLACE VIEW v_dashboard_kpis AS
SELECT (
        SELECT COUNT(*)
        FROM commande
        WHERE STATUT = 'En attente'
    ) AS commandes_en_attente,
    (
        SELECT COUNT(*)
        FROM commande
        WHERE STATUT = 'Validée'
    ) AS commandes_validees,
    (
        SELECT COUNT(*)
        FROM commande
        WHERE STATUT = 'Expédiée'
    ) AS commandes_expediees,
    (
        SELECT COUNT(*)
        FROM commande
        WHERE STATUT = 'Annulée'
    ) AS commandes_annulees,
    (
        SELECT COUNT(*)
        FROM commande
    ) AS total_commandes,
    (
        SELECT COALESCE(SUM(TOTAL_HT), 0)
        FROM commande
        WHERE STATUT IN ('Validée', 'Expédiée')
    ) AS chiffre_affaires_total,
    (
        SELECT COUNT(*)
        FROM client
        WHERE actif = TRUE
    ) AS total_clients_actifs,
    (
        SELECT COUNT(*)
        FROM article
        WHERE actif = TRUE
    ) AS total_articles_actifs,
    (
        SELECT COUNT(*)
        FROM article
        WHERE stock_qty <= seuil_alerte
    ) AS articles_stock_bas,
    (
        SELECT COUNT(DISTINCT PAYS_CLIENT)
        FROM client
    ) AS nb_pays_clients;
-- ============================================================
-- VUE 4: Ventes par pays
-- ============================================================
CREATE OR REPLACE VIEW v_ventes_par_pays AS
SELECT c.COD_PAYS_LIV AS pays,
    COUNT(DISTINCT c.NUM_COM) AS nb_commandes,
    COALESCE(SUM(c.TOTAL_HT), 0) AS total_ventes,
    COALESCE(SUM(c.TOTAL_POIDS), 0) AS total_poids,
    COALESCE(AVG(c.TOTAL_HT), 0) AS moyenne_commande
FROM commande c
WHERE c.STATUT IN ('Validée', 'Expédiée')
GROUP BY c.COD_PAYS_LIV
ORDER BY total_ventes DESC;
-- ============================================================
-- VUE 5: Ventes par mois
-- ============================================================
CREATE OR REPLACE VIEW v_ventes_par_mois AS
SELECT YEAR(c.DAT_COM) AS annee,
    MONTH(c.DAT_COM) AS mois,
    DATE_FORMAT(c.DAT_COM, '%Y-%m') AS periode,
    COUNT(DISTINCT c.NUM_COM) AS nb_commandes,
    COALESCE(SUM(c.TOTAL_HT), 0) AS total_ventes,
    COALESCE(AVG(c.TOTAL_HT), 0) AS moyenne_commande
FROM commande c
WHERE c.STATUT IN ('Validée', 'Expédiée')
GROUP BY YEAR(c.DAT_COM),
    MONTH(c.DAT_COM),
    DATE_FORMAT(c.DAT_COM, '%Y-%m')
ORDER BY annee DESC,
    mois DESC;
-- ============================================================
-- VUE 6: État des stocks
-- ============================================================
CREATE OR REPLACE VIEW v_etat_stocks AS
SELECT a.REF_ART,
    a.DES_ART,
    a.stock_qty,
    a.seuil_alerte,
    a.PU_ART,
    (a.stock_qty * a.PU_ART) AS valeur_stock,
    e.COD_EMB,
    e.DES_EMB,
    e.QS_EMB AS stock_emballage,
    CASE
        WHEN a.stock_qty = 0 THEN 'RUPTURE'
        WHEN a.stock_qty <= a.seuil_alerte THEN 'ALERTE'
        ELSE 'OK'
    END AS statut_stock
FROM article a
    INNER JOIN emballage e ON a.COD_EMB = e.COD_EMB
WHERE a.actif = TRUE
ORDER BY a.stock_qty ASC;
-- ============================================================
-- VUE 7: Top clients
-- ============================================================
CREATE OR REPLACE VIEW v_top_clients AS
SELECT cl.ID_CLIENT,
    cl.NOM_CLIENT,
    cl.PAYS_CLIENT,
    COUNT(DISTINCT c.NUM_COM) AS nb_commandes,
    COALESCE(SUM(c.TOTAL_HT), 0) AS total_achats,
    MAX(c.DAT_COM) AS derniere_commande
FROM client cl
    LEFT JOIN commande c ON cl.ID_CLIENT = c.ID_CLIENT
    AND c.STATUT IN ('Validée', 'Expédiée')
WHERE cl.actif = TRUE
GROUP BY cl.ID_CLIENT,
    cl.NOM_CLIENT,
    cl.PAYS_CLIENT
ORDER BY total_achats DESC;