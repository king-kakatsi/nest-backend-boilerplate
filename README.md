# NestJS Clean Architecture Boilerplate

Production-ready NestJS boilerplate following **Clean Architecture** (Ports & Adapters) principles. Built for scalability, testability, and independence from external providers.

[![NestJS](https://img.shields.io/badge/NestJS-v10-red)](https://docs.nestjs.com/)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)

## Key Features
- **Clean Architecture**: Strong decoupling between Domain, Application, and Infrastructure layers.
- **Asynchronous Processing**: Background jobs with **BullMQ** & **Redis** for heavy tasks (Emails, Jobs).
- **Event-Driven**: Internal decoupling via **EventEmitter2** (Domain Events).
- **Advanced Auth**: Local, JWT, and OAuth2 (Google, GitHub) with secure refresh token rotation.
- **Provider-Agnostic**:
  - **Storage**: Swap between AWS S3 and Cloudinary.
  - **Mailing**: Swap between Resend and SendGrid.
- **Observability**: Health checks via Terminus and production-grade logging with Winston.
- **Security**: RBAC, Helmet, Throttler, and hashed refresh tokens.

## Tech Stack
- **Framework**: NestJS v10
- **Database**: MongoDB & Mongoose
- **Queues**: BullMQ & Redis
- **Auth**: Passport.js (JWT & OAuth2)
- **Monitoring**: Terminus
- **Docs**: Swagger / OpenAPI

## Quick Start
1. **Clone & Install**:
   ```bash
   git clone https://github.com/king-kakatsi/nest-backend-boilerplate.git
   npm install --legacy-peer-deps
   ```
2. **Setup Env**:
   ```bash
   cp .env.example .env
   ```
3. **Start Infrastructure**:
   ```bash
   docker compose up -d mongo redis
   ```
4. **Run App**:
   ```bash
   npm run start:dev
   ```
5. **Explore API**: View interactive docs at `http://localhost:3000/api/docs`.

## Documentation
Detailed documentation is available in the [`docs/`](docs/) folder:
- [System Architecture](docs/ARCHITECTURE.md) - Deep dive into Clean Architecture layers.
- [Feature Details](docs/FEATURES.md) - Async registration, background jobs, and more.
- [Installation Guide](docs/INSTALLATION.md) - Full local setup instructions.
- [Deployment Guide](docs/DEPLOYMENT.md) - Multi-stage Docker & Prod profiles.

## License
This project is licensed under the MIT License.

## Developed By MTN Innovation Lab team

**Leroi Kakatsi**
- Portfolio: [king-kakatsi.netlify.app](https://king-kakatsi.netlify.app)
- WhatsApp: [+233 53 561 0908](https://wa.me/233535610908)
