const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Weather Info API',
      version: '1.0.0',
      description:
        'REST API for weather information by pincode and date. ' +
        'Caches pincode coordinates and weather records in SQLite to minimize external API calls.',
    },
    servers: [{ url: 'http://localhost:3000', description: 'Local dev server' }],
  },
  apis: ['./src/routes/*.js'],
};

module.exports = swaggerJsdoc(options);
