import swaggerJSDoc from 'swagger-jsdoc';
import { env } from './env';

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Primetrade.ai - Task Management REST API',
      version: '1.0.0',
      description: 'Production-ready REST API with JWT Authentication, Role-Based Access Control, Redis Caching, and XSS sanitizations.',
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}/api/v1`,
        description: 'Local development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT access token (without Bearer prefix) to authenticate requests.',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/routes/*.ts', './src/routes/*.js'], // Scan files for JSDoc documentation
};

export const swaggerSpec = swaggerJSDoc(options);
