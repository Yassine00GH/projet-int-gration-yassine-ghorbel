/**
 * ARTISANAT - Serveur Principal Express.js
 * Architecture Clean avec sécurité maximale
 */
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const hpp = require('hpp');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const { testConnection } = require('./config/database');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const logger = require('./utils/logger');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================================
// SÉCURITÉ MIDDLEWARE
// ============================================================

// Helmet - Headers de sécurité HTTP
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));

// Servir les fichiers statiques (images)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Rate Limiting
const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX) || 2000,
    message: { success: false, message: 'Trop de requêtes, réessayez plus tard' }
});
app.use('/api/', limiter);

// HPP - Protection pollution paramètres
app.use(hpp());

// Body parser avec limite de taille
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging HTTP
app.use(morgan('combined', {
    stream: { write: (message) => logger.info(message.trim()) }
}));

// ============================================================
// DOCUMENTATION SWAGGER
// ============================================================
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'ARTISANAT API Documentation'
}));

// ============================================================
// ROUTES API
// ============================================================
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/articles', require('./routes/articleRoutes'));
app.use('/api/emballages', require('./routes/emballageRoutes'));
app.use('/api/clients', require('./routes/clientRoutes'));
app.use('/api/commandes', require('./routes/commandeRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/advanced', require('./routes/advancedRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/uploads', require('./routes/uploadRoutes'));

// Route de santé
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'ARTISANAT API is running',
        version: '1.0.0',
        timestamp: new Date().toISOString()
    });
});

// ============================================================
// GESTION DES ERREURS
// ============================================================
app.use(notFound);
app.use(errorHandler);

// ============================================================
// DÉMARRAGE DU SERVEUR
// ============================================================
const startServer = async () => {
    // Tester la connexion à la base
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
        logger.warn('⚠️  Base de données non connectée - Le serveur démarre quand même');
    }

    app.listen(PORT, () => {
        console.log(`
╔════════════════════════════════════════════════════════════╗
║          ARTISANAT API Server                           ║
║          ─────────────────────────                        ║
║          Port:    ${PORT}                                    ║
║          Mode:    ${process.env.NODE_ENV || 'development'}                          ║
║          API:     http://localhost:${PORT}/api                ║
║          Docs:    http://localhost:${PORT}/api-docs            ║
║          DB:      ${dbConnected ? '✅ Connected' : '❌ Not connected'}                       ║
╚════════════════════════════════════════════════════════════╝
        `);
    });
};

startServer();

module.exports = app;
