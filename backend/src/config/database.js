/**
 * Configuration de la connexion PostgreSQL avec pool de connexions
 * Wrapper pour simuler le comportement de mysql2/promise
 */
const { Pool } = require('pg');
require('dotenv').config();

const pgPool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'artisanat_db',
  max: 50,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

// Wrapper query methods
const wrapQuery = async (client, sql, params = []) => {
    let pgSql = sql;
    
    // Remplacer ? par $1, $2, etc.
    let paramIndex = 1;
    pgSql = pgSql.replace(/\?/g, () => `$${paramIndex++}`);

    // S'assurer que params est un tableau
    if (params && !Array.isArray(params)) {
        params = [params];
    }
    
    // Si c'est un INSERT sans RETURNING, ajouter RETURNING * pour simuler insertId
    const isInsert = pgSql.trim().toUpperCase().startsWith('INSERT');
    if (isInsert && !pgSql.toUpperCase().includes('RETURNING')) {
        pgSql += ' RETURNING *';
    }

    try {
        const result = await client.query(pgSql, params || []);
        
        // Simuler le retour de mysql2: [rows, fields]
        // mysql2 retourne parfois un tableau directement avec des champs cachés, on donne rows
        // Convertir les clés en majuscules pour les colonnes qui étaient en majuscules dans MySQL
        const uppercaseKeys = ['COD_EMB', 'DES_EMB', 'QS_EMB', 'POID_EMB', 'REF_ART', 'DES_ART', 'IMAGE_URL', 'POID_ART', 'PU_ART', 'ID_CLIENT', 'NOM_CLIENT', 'ADR_CLI', 'VILLE_CLI', 'PAYS_CLIENT', 'EMAIL', 'TELEPHONE', 'NUM_COM', 'DAT_COM', 'COD_PAYS_LIV', 'STATUT', 'TOTAL_HT', 'TOTAL_POIDS', 'ID_LIGNE', 'QTE_COM', 'PU_COM'];
        
        let rows = result.rows || [];
        rows = rows.map(row => {
            const newRow = {};
            for (const [key, value] of Object.entries(row)) {
                const upperKey = key.toUpperCase();
                if (uppercaseKeys.includes(upperKey)) {
                    newRow[upperKey] = value;
                } else {
                    newRow[key] = value;
                }
            }
            return newRow;
        });
        
        // Simuler l'insertId si c'était un insert
        if (isInsert && rows.length > 0) {
            // Postgres retourne la ligne complète. On suppose que la première colonne est l'ID.
            // On l'ajoute comme propriété 'insertId' au résultat pour la compatibilité mysql2.
            const firstKey = Object.keys(rows[0])[0];
            rows.insertId = rows[0][firstKey];
        }
        
        // Pour les UPDATE/DELETE, ajouter la propriété affectedRows
        if (!isInsert && result.command !== 'SELECT') {
            rows.affectedRows = result.rowCount;
        }

        return [rows, result.fields];
    } catch (err) {
        console.error('SQL Error:', pgSql, params);
        throw err;
    }
};

const pool = {
    query: (sql, params) => wrapQuery(pgPool, sql, params),
    getConnection: async () => {
        const client = await pgPool.connect();
        return {
            query: (sql, params) => wrapQuery(client, sql, params),
            release: () => client.release(),
            beginTransaction: () => client.query('BEGIN'),
            commit: () => client.query('COMMIT'),
            rollback: () => client.query('ROLLBACK')
        };
    }
};

// Test de connexion rapide
const testConnection = async () => {
  try {
    const client = await pgPool.connect();
    client.release();
    console.log('✅ Connexion PostgreSQL établie avec succès');
    return true;
  } catch (error) {
    console.error('❌ Erreur de connexion PostgreSQL:', error.message);
    console.error('   Vérifiez que PostgreSQL est démarré et que le fichier .env est correct');
    return false;
  }
};

module.exports = { pool, testConnection };
