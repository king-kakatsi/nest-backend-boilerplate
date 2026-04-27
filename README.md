# nestjs-boilerplate

Production-ready NestJS boilerplate with Mongoose, JWT, OAuth2, RBAC, Lego Mail & Storage.

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen)](https://github.com/king-kakatsi/nest-backend-boilerplate)
[![Version](https://img.shields.io/badge/version-1.0.0-blue)](https://github.com/king-kakatsi/nest-backend-boilerplate)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)

## Quick Start
1. Clone the repository: `git clone https://github.com/king-kakatsi/nest-backend-boilerplate.git`
2. Install dependencies: `npm install`
3. Configure environment: `cp .env.example .env` and fill in your variables
4. Start the application: `npm run start:dev`
5. Access Swagger documentation: `http://localhost:3000/api/docs`

## Key Features
- Multi-provider Authentication (Local, Google, GitHub)
- Role-Based Access Control (Super Admin, Admin, User)
- Integrated Logging with Winston
- Automated API Documentation via Swagger
- Production-ready Security (Helmet, Throttler, Compression)
- Abstracted Mail and Storage Providers
- Global Validation and Response Interceptors

## Tech Stack
- NestJS v10
- MongoDB & Mongoose
- Passport.js (JWT & OAuth2)
- Winston Logger
- AWS S3 & Cloudinary
- SendGrid & Resend

## Deployment Status
[Standalone Application]
Refer to [INSTALLATION.md](docs/INSTALLATION.md) and [DEPLOYMENT.md](docs/DEPLOYMENT.md) for detailed instructions.

## Documentation
- [System Architecture](docs/ARCHITECTURE.md)
- [Feature Details](docs/FEATURES.md)
- [Database Schema](docs/TABLE_RELATIONS.md)
- [Testing Strategy](docs/TESTING_STRATEGY.md)
- [Installation Guide](docs/INSTALLATION.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [API User Guides](docs/user-guides/api/)

## License & Contributing
This project is licensed under the MIT License. Contributions are welcome - please check the contributing guidelines for more details.

## Developed By MTN Innovation Lab team

**Leroi Kakatsi**

- Email: [leroi.kakatsi@epitech.eu](mailto:leroi.kakatsi@epitech.eu)
- WhatsApp: [+233 53 561 0908](https://wa.me/233535610908)
- Portfolio: [king-kakatsi.netlify.app](https://king-kakatsi.netlify.app)

**[second dev]**

- Email: 
- WhatsApp: 
- Portfolio: 
