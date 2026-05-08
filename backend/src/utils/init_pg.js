const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const executePGScript = async () => {
    console.log('🏭 ARTISANAT - Initialisation PostgreSQL\n');

    const pgPool = new Pool({
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT) || 5432,
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'artisanat_db',
    });

    try {
        const client = await pgPool.connect();
        console.log('✅ Connecté à PostgreSQL.');

        const scriptPath = path.join(__dirname, '../../../database/schema_pg.sql');
        console.log(`📄 Lecture de ${scriptPath}...`);
        
        const sql = fs.readFileSync(scriptPath, 'utf8');

        console.log('⚙️ Exécution du script complet (Tables, Données, Vues, Triggers)...');
        await client.query(sql);

        console.log('✅ Script PostgreSQL exécuté avec succès dans artisanat_db !');
        client.release();
    } catch (error) {
        console.error("❌ Erreur lors de l'exécution :");
        console.error(error.message);
        if (error.message.includes('password authentication failed')) {
            console.error('\n⚠️ LE MOT DE PASSE POSTGRES EST INCORRECT DANS LE FICHIER backend/.env ⚠️');
            console.error('Veuillez le modifier (DB_PASSWORD) et relancer cette commande :');
            console.error('node backend/src/utils/init_pg.js');
        }
    } finally {
        await pgPool.end();
    }
};

executePGScript();
