/**
 * Configuration Swagger/OpenAPI pour la documentation de l'API
 */
const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'ARTISANAT API',
            version: '1.0.0',
            description: 'API REST du Système d\'Information ARTISANAT - Gestion articles, emballages, clients, commandes pour l\'exportation d\'artisanat marocain',
            contact: {
                name: 'Équipe ARTISANAT',
                email: 'contact@artisanat.ma'
            }
        },
        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Serveur de développement'
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            }
        },
        security: [{
            bearerAuth: []
        }]
    },
    apis: ['./src/routes/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
