-- ============================================================
-- 🏭 ARTISANAT - Données de Test (Seed)
-- ============================================================
USE artisanat_db;
-- ============================================================
-- UTILISATEURS (mots de passe hashés avec bcrypt - seront insérés via l'API)
-- ============================================================
-- Les utilisateurs seront créés via le script de seed Node.js
-- ============================================================
-- EMBALLAGES
-- ============================================================
INSERT INTO emballage (COD_EMB, DES_EMB, QS_EMB, POID_EMB)
VALUES ('EMB001', 'Carton standard 30x30x30', 500, 0.50),
    ('EMB002', 'Carton renforcé 50x40x30', 350, 1.20),
    ('EMB003', 'Caisse bois petite', 200, 3.00),
    ('EMB004', 'Caisse bois grande', 150, 5.50),
    ('EMB005', 'Palette standard EUR', 100, 25.00),
    ('EMB006', 'Tube carton long', 300, 0.80),
    ('EMB007', 'Sac kraft résistant', 800, 0.15),
    ('EMB008', 'Boîte luxe cadeau', 400, 0.70);
-- ============================================================
-- ARTICLES
-- ============================================================
INSERT INTO article (
        REF_ART,
        DES_ART,
        POID_ART,
        PU_ART,
        COD_EMB,
        stock_qty,
        seuil_alerte
    )
VALUES (
        'ART001',
        'Margoum traditionnel de Kairouan 200x150',
        4.50,
        250.00,
        'EMB002',
        120,
        15
    ),
    (
        'ART002',
        'Poterie artisanale de Nabeul',
        2.30,
        85.00,
        'EMB001',
        200,
        20
    ),
    (
        'ART003',
        'Lanterne traditionnelle en cuivre',
        3.80,
        175.00,
        'EMB003',
        80,
        10
    ),
    (
        'ART004',
        'Plateau en bois d''olivier sculpté',
        1.50,
        120.00,
        'EMB001',
        150,
        15
    ),
    (
        'ART005',
        'Tajine en céramique de Nabeul',
        3.20,
        95.00,
        'EMB002',
        180,
        20
    ),
    (
        'ART006',
        'Pouf en cuir de Tunis',
        5.00,
        210.00,
        'EMB004',
        60,
        8
    ),
    (
        'ART007',
        'Coussin kilim de Kairouan',
        1.20,
        65.00,
        'EMB001',
        250,
        25
    ),
    (
        'ART008',
        'Miroir cadre bois ciselé',
        6.50,
        320.00,
        'EMB004',
        40,
        5
    ),
    (
        'ART009',
        'Service à thé tunisien complet',
        4.00,
        280.00,
        'EMB003',
        90,
        10
    ),
    (
        'ART010',
        'Coffret bijoux marqueterie',
        0.80,
        55.00,
        'EMB008',
        300,
        30
    ),
    (
        'ART011',
        'Lampe mosaïque de Carthage',
        2.50,
        195.00,
        'EMB002',
        70,
        10
    ),
    (
        'ART012',
        'Table basse en mosaïque d''El Jem',
        18.00,
        650.00,
        'EMB005',
        25,
        5
    ),
    (
        'ART013',
        'Fontaine murale en mosaïque',
        12.00,
        450.00,
        'EMB005',
        30,
        5
    ),
    (
        'ART014',
        'Set de bougies jasmin x6',
        1.50,
        45.00,
        'EMB008',
        350,
        35
    ),
    (
        'ART015',
        'Klim artisanal tissé main 180x120',
        3.80,
        380.00,
        'EMB002',
        55,
        8
    );
UPDATE article
SET IMAGE_URL = 'https://images.unsplash.com/photo-1600166898405-da9535204843?q=80&w=800&auto=format&fit=crop'
WHERE REF_ART = 'ART001';
UPDATE article
SET IMAGE_URL = 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?q=80&w=800&auto=format&fit=crop'
WHERE REF_ART = 'ART002';
UPDATE article
SET IMAGE_URL = '/uploads/articles/laterne.png'
WHERE REF_ART = 'ART003';
UPDATE article
SET IMAGE_URL = '/uploads/articles/plt.png'
WHERE REF_ART = 'ART004';
UPDATE article
SET IMAGE_URL = '/uploads/articles/tajine.png'
WHERE REF_ART = 'ART005';
UPDATE article
SET IMAGE_URL = '/uploads/articles/pouf.png'
WHERE REF_ART = 'ART006';
UPDATE article
SET IMAGE_URL = '/uploads/articles/coussin.png'
WHERE REF_ART = 'ART007';
UPDATE article
SET IMAGE_URL = '/uploads/articles/miroir.png'
WHERE REF_ART = 'ART008';
UPDATE article
SET IMAGE_URL = '/uploads/articles/the.png'
WHERE REF_ART = 'ART009';
UPDATE article
SET IMAGE_URL = '/uploads/articles/coffret.png'
WHERE REF_ART = 'ART010';
UPDATE article
SET IMAGE_URL = '/uploads/articles/lampe.png'
WHERE REF_ART = 'ART011';
UPDATE article
SET IMAGE_URL = '/uploads/articles/table.png'
WHERE REF_ART = 'ART012';
UPDATE article
SET IMAGE_URL = 'https://i.pinimg.com/originals/21/9d/62/219d624148f2b01db5bfcbdc28c1a4a0.jpg'
WHERE REF_ART = 'ART013';
UPDATE article
SET IMAGE_URL = 'https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?q=80&w=800&auto=format&fit=crop'
WHERE REF_ART = 'ART014';
UPDATE article
SET IMAGE_URL = '/uploads/articles/klim.png'
WHERE REF_ART = 'ART015';
-- ============================================================
-- CLIENTS INTERNATIONAUX
-- ============================================================
INSERT INTO client (
        NOM_CLIENT,
        ADR_CLI,
        VILLE_CLI,
        PAYS_CLIENT,
        EMAIL,
        TELEPHONE,
        code_postal,
        contact_nom
    )
VALUES (
        'Maison du Monde SA',
        '23 Rue de Rivoli',
        'Paris',
        'France',
        'import@maisondumonde.fr',
        '+33145678901',
        '75001',
        'Jean Dupont'
    ),
    (
        'Artisan Gallery LLC',
        '456 5th Avenue',
        'New York',
        'États-Unis',
        'orders@artisangallery.com',
        '+12125551234',
        '10018',
        'Sarah Johnson'
    ),
    (
        'Mediterranean Crafts GmbH',
        'Berliner Str. 45',
        'Munich',
        'Allemagne',
        'einkauf@medcrafts.de',
        '+498912345678',
        '80331',
        'Hans Mueller'
    ),
    (
        'Oriental House Ltd',
        '12 Baker Street',
        'London',
        'Royaume-Uni',
        'buying@orientalhouse.co.uk',
        '+442071234567',
        'W1U 3BW',
        'James Wilson'
    ),
    (
        'Casa Artesanal SL',
        'Calle Mayor 78',
        'Madrid',
        'Espagne',
        'compras@casartesanal.es',
        '+34915678901',
        '28013',
        'María García'
    ),
    (
        'Design Nomad BV',
        'Keizersgracht 123',
        'Amsterdam',
        'Pays-Bas',
        'info@designnomad.nl',
        '+31201234567',
        '1015 CJ',
        'Pieter van Berg'
    ),
    (
        'Exotic Home AB',
        'Drottninggatan 50',
        'Stockholm',
        'Suède',
        'order@exotichome.se',
        '+46812345678',
        '111 21',
        'Erik Johansson'
    ),
    (
        'Dubai Artisanat Trading',
        'Sheikh Zayed Road',
        'Dubai',
        'Émirats Arabes Unis',
        'purchase@dubaiart.ae',
        '+97142345678',
        '00000',
        'Ahmed Al Rashid'
    ),
    (
        'Sakura Imports Co.',
        '3-5-1 Ginza, Chuo-ku',
        'Tokyo',
        'Japon',
        'import@sakuraco.jp',
        '+81345678901',
        '104-0061',
        'Yuki Tanaka'
    ),
    (
        'Maple Decor Inc.',
        '789 Queen Street West',
        'Toronto',
        'Canada',
        'orders@mapledecor.ca',
        '+14165551234',
        'M5V 2A4',
        'Michael Brown'
    ),
    (
        'Artesanato Global Ltda',
        'Rua Augusta 1200',
        'São Paulo',
        'Brésil',
        'compras@artglobal.com.br',
        '+551123456789',
        '01304-001',
        'Carlos Silva'
    ),
    (
        'Décor Afrique SARL',
        'Avenue Mohammed V',
        'Dakar',
        'Sénégal',
        'import@decorafrique.sn',
        '+221338901234',
        '10000',
        'Mamadou Diop'
    );
-- ============================================================
-- COMMANDES
-- ============================================================
INSERT INTO commande (
        DAT_COM,
        COD_PAYS_LIV,
        ID_CLIENT,
        STATUT,
        TOTAL_HT,
        TOTAL_POIDS,
        notes
    )
VALUES (
        '2025-11-15',
        'France',
        1,
        'Expédiée',
        2850.00,
        45.50,
        'Commande urgente salon Paris'
    ),
    (
        '2025-11-20',
        'États-Unis',
        2,
        'Expédiée',
        5200.00,
        68.00,
        'Black Friday special'
    ),
    (
        '2025-12-01',
        'Allemagne',
        3,
        'Validée',
        1750.00,
        28.30,
        'Commande Noël'
    ),
    (
        '2025-12-10',
        'Royaume-Uni',
        4,
        'Validée',
        3400.00,
        52.00,
        NULL
    ),
    (
        '2025-12-15',
        'Espagne',
        5,
        'En attente',
        890.00,
        14.20,
        'Nouvelle collection'
    ),
    (
        '2025-12-20',
        'France',
        1,
        'En attente',
        4500.00,
        72.00,
        'Réassort'
    ),
    (
        '2026-01-05',
        'Japon',
        9,
        'Expédiée',
        7800.00,
        95.00,
        'Collection sakura'
    ),
    (
        '2026-01-10',
        'Canada',
        10,
        'Validée',
        2100.00,
        33.50,
        NULL
    ),
    (
        '2026-01-15',
        'Brésil',
        11,
        'En attente',
        1600.00,
        25.00,
        'Premier ordre'
    ),
    (
        '2026-01-20',
        'Émirats Arabes Unis',
        8,
        'Expédiée',
        12500.00,
        180.00,
        'Commande hôtel luxe'
    ),
    (
        '2026-02-01',
        'Pays-Bas',
        6,
        'Validée',
        950.00,
        15.50,
        NULL
    ),
    (
        '2026-02-05',
        'Suède',
        7,
        'En attente',
        1350.00,
        22.00,
        'Commande printemps'
    ),
    (
        '2026-02-10',
        'Sénégal',
        12,
        'En attente',
        750.00,
        12.00,
        NULL
    ),
    (
        '2026-02-15',
        'France',
        1,
        'En attente',
        3200.00,
        48.00,
        'Salon maison & objet'
    );
-- ============================================================
-- LIGNES DE COMMANDE
-- ============================================================
INSERT INTO ligne_commande (NUM_COM, REF_ART, QTE_COM, PU_COM)
VALUES -- Commande 1
    (1, 'ART001', 5, 250.00),
    (1, 'ART002', 10, 85.00),
    (1, 'ART005', 8, 95.00),
    -- Commande 2
    (2, 'ART003', 10, 175.00),
    (2, 'ART006', 8, 210.00),
    (2, 'ART009', 5, 280.00),
    -- Commande 3
    (3, 'ART004', 5, 120.00),
    (3, 'ART007', 15, 65.00),
    -- Commande 4
    (4, 'ART008', 3, 320.00),
    (4, 'ART011', 5, 195.00),
    (4, 'ART015', 4, 380.00),
    -- Commande 5
    (5, 'ART010', 10, 55.00),
    (5, 'ART014', 8, 45.00),
    -- Commande 6
    (6, 'ART001', 8, 250.00),
    (6, 'ART012', 2, 650.00),
    (6, 'ART013', 2, 450.00),
    -- Commande 7
    (7, 'ART009', 10, 280.00),
    (7, 'ART003', 15, 175.00),
    (7, 'ART015', 5, 380.00),
    -- Commande 8
    (8, 'ART002', 10, 85.00),
    (8, 'ART004', 8, 120.00),
    -- Commande 9
    (9, 'ART005', 10, 95.00),
    (9, 'ART007', 10, 65.00),
    -- Commande 10
    (10, 'ART012', 5, 650.00),
    (10, 'ART008', 8, 320.00),
    (10, 'ART006', 15, 210.00),
    (10, 'ART015', 5, 380.00),
    -- Commande 11
    (11, 'ART010', 8, 55.00),
    (11, 'ART014', 10, 45.00),
    -- Commande 12
    (12, 'ART001', 3, 250.00),
    (12, 'ART011', 2, 195.00),
    -- Commande 13
    (13, 'ART002', 5, 85.00),
    (13, 'ART005', 3, 95.00),
    -- Commande 14
    (14, 'ART001', 6, 250.00),
    (14, 'ART003', 5, 175.00),
    (14, 'ART009', 3, 280.00);
-- ============================================================
-- CODES PROMO
-- ============================================================
INSERT INTO code_promo (
        code,
        type_reduction,
        valeur,
        montant_min,
        date_debut,
        date_fin,
        nb_utilisations_max,
        actif
    )
VALUES (
        'WELCOME10',
        'pourcentage',
        10.00,
        0.00,
        '2024-01-01',
        '2027-12-31',
        100,
        TRUE
    ),
    (
        'PROMO20',
        'pourcentage',
        20.00,
        500.00,
        '2024-01-01',
        '2027-12-31',
        50,
        TRUE
    ),
    (
        'NOEL50',
        'fixe',
        50.00,
        1000.00,
        '2025-12-01',
        '2027-12-31',
        200,
        TRUE
    );