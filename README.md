# 🍷 Evalua Backend

<p align="center">
  <strong>Food Product Evaluation API</strong>
  <br>
  A robust NestJS backend for managing product evaluations, feedback collection, and statistical analysis
</p>

<p align="center">
  <img src="https://img.shields.io/badge/NestJS-v11-red?style=flat-square&logo=nestjs" alt="NestJS" />
  <img src="https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/PostgreSQL-16-336791?style=flat-square&logo=postgresql" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Prisma-ORM-2D3748?style=flat-square&logo=prisma" alt="Prisma" />
  <img src="https://img.shields.io/badge/License-UNLICENSED-yellow?style=flat-square" alt="License" />
</p>

## Description

Evalua Backend - A NestJS-based API for managing food product evaluations and feedback collection. Built with TypeScript, PostgreSQL, and Prisma ORM.

## Project setup

```bash
$ npm install
```

## Compile and run the project

```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests

```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment

Coming soon....

### Environment Setup

Create a `.env.production` file with:

```env
DATABASE_URL=your_production_database_url
DASHBOARD_API_URL=your_dashboard_api_url
ENCRYPTION_KEY=your_encryption_key
SALT=your_salt
ALLOWED_ORIGINS=https://your-frontend-domain.com
PORT=3000
NODE_ENV=production
```

### Build and Deploy

```bash
# Build the application
$ npm run build

# Start in production mode
$ npm run start:prod
```

## API Documentation

### Core Modules

- **Auth** - Dashboard authentication integration
- **Evaluaciones** - Create and manage evaluations
- **Respuestas** - Collect feedback from evaluatees
- **Categorías de Evaluación** - Manage evaluation categories
- **Cualidades** - Define evaluation criteria
- **Tipos de Alimento** - Food product types
- **Estadísticas** - Analytics and reporting

### Key Endpoints

```
POST   /api/evaluaciones                          - Create evaluation
GET    /api/evaluaciones                          - List user evaluations
PATCH  /api/evaluaciones/:id                      - Update evaluation
DELETE /api/evaluaciones/:id                      - Delete evaluation
GET    /api/evaluaciones/:id/public               - Public evaluation access

POST   /api/respuestas                            - Submit feedback (public)
GET    /api/respuestas/evaluacion/:evaluacionId   - Get responses

GET    /api/estadisticas/evaluacion/:id           - Get statistics
GET    /api/estadisticas/evaluacion/:id/resumen   - Get summary
```

## Project Structure

```
src/
├── auth/                      # Authentication & authorization
├── evaluaciones/              # Evaluation management
├── respuestas/                # Response collection
├── categorias-evaluacion/     # Evaluation categories
├── cualidades/                # Evaluation qualities
├── tipos-alimento/            # Food types
├── estadisticas/              # Analytics service
└── prisma/                    # Database service
```

## Database

Uses PostgreSQL with Prisma ORM. Run migrations:

```bash
$ npx prisma migrate deploy    # Apply migrations
$ npx prisma db seed          # Seed database (if seed.ts exists)
```

## Contributing

1. Create a feature branch (`git checkout -b feature/amazing-feature`)
2. Commit your changes (`git commit -m 'Add amazing feature'`)
3. Push to the branch (`git push origin feature/amazing-feature`)
4. Open a Pull Request

## Support

For issues, questions, or suggestions, please open an issue in the repository.

## License
