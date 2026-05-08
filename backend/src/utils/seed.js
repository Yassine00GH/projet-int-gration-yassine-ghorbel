/**
 * Script de seed - Initialise la base de données avec les données de test
 * Usage: node src/utils/seed.js
 */
const bcrypt = require('bcryptjs');
const { pool, testConnection } = require('../config/database');
const fs = require('fs');
const path = require('path');

const seedUsers = async () => {
    console.log('👤 Création des utilisateurs...');
    
    const users = [
        { nom: 'Admin', prenom: 'System', email: 'admin@artisanat.com', password: 'Admin@123', role: 'admin' },
        { nom: 'Gestionnaire', prenom: 'Principal', email: 'gestionnaire@artisanat.com', password: 'Gest@123', role: 'gestionnaire' },
        { nom: 'Agent', prenom: 'Commercial', email: 'agent@artisanat.com', password: 'Agent@123', role: 'agent' },
        { nom: 'Client', prenom: 'Test', email: 'client@artisanat.com', password: 'Client@123', role: 'client' }
    ];

    for (const user of users) {
        const salt = await bcrypt.genSalt(12);
        const hashedPassword = await bcrypt.hash(user.password, salt);
        
        try {
            await pool.query(
                'INSERT INTO utilisateurs (nom_user, prenom_user, email, mot_de_passe, role) VALUES (?, ?, ?, ?, ?)',
                [user.nom, user.prenom, user.email, hashedPassword, user.role]
            );
            console.log(`  ✅ ${user.role}: ${user.email}`);
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                console.log(`  ⚠️  ${user.email} existe déjà`);
            } else {
                throw error;
            }
        }
    }
};

const executeSQLFile = async (filename) => {
    const filePath = path.join(__dirname, '../../../database', filename);
    console.log(`📄 Exécution de ${filename}...`);
    
    let sql = fs.readFileSync(filePath, 'utf8');
    
    // Supprimer les commentaires SQL (-- ...)
    sql = sql.replace(/--.*$/gm, '');
    // Supprimer USE statements
    sql = sql.replace(/USE\s+\w+\s*;/gi, '');

    // Détecter si le fichier contient des blocs BEGIN...END (triggers/procédures)
    if (/\bBEGIN\b/i.test(sql)) {
        // Parser les blocs correctement en tenant compte des BEGIN/END imbriqués
        const blocks = [];
        
        // Trouver tous les CREATE et DROP statements
        const tokenRegex = /\b(CREATE\s+(?:TRIGGER|PROCEDURE|FUNCTION)|DROP\s+(?:TRIGGER|PROCEDURE|FUNCTION)\s+IF\s+EXISTS\s+\w+\s*;)/gi;
        let tokenMatch;
        const tokens = [];
        
        while ((tokenMatch = tokenRegex.exec(sql)) !== null) {
            tokens.push({ index: tokenMatch.index, text: tokenMatch[0], isDrop: /^DROP/i.test(tokenMatch[0]) });
        }
        
        for (let i = 0; i < tokens.length; i++) {
            const token = tokens[i];
            
            if (token.isDrop) {
                blocks.push(token.text.trim());
                continue;
            }
            
            // C'est un CREATE - trouver le END; correspondant avec comptage de profondeur
            let depth = 0;
            let foundBegin = false;
            let endPos = -1;
            const searchStart = token.index;
            
            // Scanner pour compter BEGIN/END (ignorer END IF, END LOOP, END WHILE)
            const remaining = sql.substring(searchStart);
            const wordRegex = /\b(BEGIN|END)\b/gi;
            let wordMatch;
            
            while ((wordMatch = wordRegex.exec(remaining)) !== null) {
                const word = wordMatch[1].toUpperCase();
                if (word === 'BEGIN') {
                    depth++;
                    foundBegin = true;
                } else if (word === 'END') {
                    // Vérifier ce qui suit END : si c'est IF, LOOP, WHILE, CASE, on ne décrémente pas
                    const afterEnd = remaining.substring(wordMatch.index + 3).trimStart();
                    if (/^(IF|LOOP|WHILE|CASE)\b/i.test(afterEnd)) {
                        // END IF, END LOOP, etc - ne pas décrémenter
                        continue;
                    }
                    depth--;
                    if (foundBegin && depth === 0) {
                        // Trouver le ; après END
                        const semiMatch = remaining.substring(wordMatch.index + 3).match(/^\s*;/);
                        if (semiMatch) {
                            endPos = searchStart + wordMatch.index + 3 + semiMatch[0].length;
                        } else {
                            endPos = searchStart + wordMatch.index + 3;
                        }
                        break;
                    }
                }
            }
            
            if (endPos > 0) {
                blocks.push(sql.substring(searchStart, endPos).trim());
            }
        }
        
        // Exécuter chaque bloc
        for (const block of blocks) {
            if (block) {
                try {
                    await pool.query(block);
                } catch (err) {
                    console.log(`  ⚠️  Erreur sur bloc: ${block.substring(0, 60)}...`);
                    console.log(`      ${err.message}`);
                }
            }
        }
    } else {
        // Fichiers simples (schema, seed, views) - exécution directe
        const cleanSql = sql.trim();
        if (cleanSql) {
            await pool.query(cleanSql);
        }
    }
    
    console.log(`  ✅ ${filename} exécuté`);
};

const seed = async () => {
    console.log('\n🏭 ARTISANAT - Initialisation de la base de données\n');
    console.log('═'.repeat(50));
    
    const connected = await testConnection();
    if (!connected) {
        console.error('❌ Impossible de se connecter à MySQL. Vérifiez la configuration.');
        process.exit(1);
    }

    try {
        // 1. Schéma
        await executeSQLFile('schema.sql');
        
        // 2. Utilisateurs (avec bcrypt)
        await seedUsers();
        
        // 3. Données de test
        await executeSQLFile('seed.sql');
        
        // 4. Triggers & Procédures
        await executeSQLFile('triggers.sql');
        await executeSQLFile('procedures.sql');
        
        // 5. Vues
        await executeSQLFile('views.sql');

        console.log('\n═'.repeat(50));
        console.log('✅ Base de données initialisée avec succès !');
        console.log('\n📋 Comptes disponibles:');
        console.log('   admin@artisanat.com / Admin@123');
        console.log('   gestionnaire@artisanat.com / Gest@123');
        console.log('   agent@artisanat.com / Agent@123\n');
        
    } catch (error) {
        console.error('❌ Erreur lors du seed:', error.message);
    }
    
    process.exit(0);
};

seed();
