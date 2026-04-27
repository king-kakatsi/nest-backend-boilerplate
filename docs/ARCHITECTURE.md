# Architecture Documentation

## System Overview
The NestJS Backend Boilerplate is a monolithic application built with a layered architecture. It provides a robust foundation for building scalable and maintainable REST APIs, with pre-integrated modules for authentication, authorization, mailing, and file storage. The system is designed to be provider-agnostic for external services like email and storage, allowing for easy swaps between AWS S3, Cloudinary, SendGrid, and Resend.

## Architecture Diagram
Visual representation of the high-level system components and their interactions.

```mermaid
flowchart TD
    Client[Client Applications] -->|REST API Requests| Gateway[NestJS Gateway / Controllers]
    
    subgraph Core[Application Core]
        Gateway --> Interceptors[Global Interceptors / Filters]
        Interceptors --> Guards[Security Guards: JWT & RBAC]
        Guards --> Services[Business Logic Services]
        Services --> Repositories[Mongoose Models / Schemas]
    end
    
    subgraph Modules[Feature Modules]
        Services --> AuthModule[Auth: Login / OAuth2]
        Services --> UsersModule[Users: Profile / RBAC]
        Services --> MailModule[Mail: Notify / Verify]
        Services --> StorageModule[Storage: Upload / Manage]
    end
    
    subgraph Data[Data Layer]
        Repositories --> DB[(MongoDB Database)]
        MailModule --> EmailProvider[SendGrid / Resend]
        StorageModule --> CloudStorage[S3 / Cloudinary]
    end
```

## Component Breakdown

### AuthModule
Responsible for all authentication-related logic. It manages JWT issuance, refresh token rotation, and social OAuth2 integrations (Google, GitHub). It works closely with Passport.js strategies to validate incoming credentials and secure endpoints.

### UsersModule
Manages user data and Role-Based Access Control (RBAC). It defines the User schema, handles profile updates, and implements logic for assigning and verifying user roles (Super Admin, Admin, User).

### MailModule
Provides a unified interface for sending emails. It abstracts the underlying email provider (SendGrid or Resend) using the Strategy pattern, enabling the application to switch providers based on configuration without changing business logic.

### StorageModule
Handles file uploads and management. Similar to the MailModule, it abstracts cloud storage providers (AWS S3 or Cloudinary), providing a consistent API for uploading, retrieving, and deleting files.

## Technology Decisions

| Technology | Purpose | Justification |
|------------|---------|---------------|
| NestJS | Core Framework | Modular architecture, strong TypeScript support, and rich ecosystem of decorators/pipes. |
| MongoDB | Primary Database | Flexible schema for user profiles and fast development iterations for boilerplates. |
| Mongoose | Object Modeling | Powerful ODM for schema validation and middleware hooks. |
| Passport.js | Authentication | Industry-standard library for managing multiple auth strategies (JWT, OAuth2). |
| Winston | Logging | Production-grade logging with support for multiple transports and daily file rotation. |
| Swagger | Documentation | Automatic generation of interactive API documentation from code decorators. |

## Design Patterns

| Pattern | Usage Location | Description |
|---------|----------------|-------------|
| Layered Architecture | Whole System | Separates concerns into Controllers, Services, and Models for better maintainability. |
| Strategy Pattern | Mail & Storage Modules | Allows switching between different external service providers at runtime via configuration. |
| Decorator Pattern | Controllers / DTOs | Used extensively for API documentation, validation, and security metadata. |
| Singleton Pattern | Services | NestJS default behavior for services ensures efficient resource usage. |
| Repository Pattern | Schemas / Models | Encapsulates data access logic using Mongoose models. |

## Component Interaction
Detailed view of how internal components interact during a standard request flow.

```mermaid
flowchart TD
    Request[Incoming HTTP Request] --> GlobalPipes[Validation Pipes]
    GlobalPipes --> GlobalGuards[JWT & Roles Guards]
    GlobalGuards --> Controller[Controller Method]
    Controller --> Service[Business Logic Service]
    Service --> Repository[Mongoose Repository]
    Repository --> MongoDB[(MongoDB)]
    
    Service --> External[External Provider Hook]
    External --> Provider[Storage / Mail API]
    
    Service --> Interceptor[Response Interceptor]
    Interceptor --> SuccessResponse[Formatted JSON Response]
```

## Project Structure

```text
nest-backend-boilerplate/
├── Dockerfile
├── README.md
├── docker-compose.yml
├── docs/
│   ├── ARCHITECTURE.md
│   ├── CHARTS_PROVIDER.md
│   ├── DEPLOYMENT.md
│   ├── FEATURES.md
│   ├── INSTALLATION.md
│   ├── TABLE_RELATIONS.md
│   ├── TESTING_STRATEGY.md
│   └── user-guides/
│       └── api/
│           ├── AUTH_API_GUIDE.md
│           ├── MAIL_API_GUIDE.md
│           ├── STORAGE_API_GUIDE.md
│           └── USERS_API_GUIDE.md
├── nest-cli.json
├── package-lock.json
├── package.json
├── src/
│   ├── app.module.ts
│   ├── common/
│   │   ├── decorators/
│   │   │   ├── current-user.decorator.ts
│   │   │   ├── public.decorator.ts
│   │   │   └── roles.decorator.ts
│   │   ├── dto/
│   │   │   └── pagination.dto.ts
│   │   ├── filters/
│   │   │   └── http-exception.filter.ts
│   │   ├── guards/
│   │   │   ├── jwt-auth.guard.ts
│   │   │   └── roles.guard.ts
│   │   └── interceptors/
│   │       └── response.interceptor.ts
│   ├── config/
│   │   ├── configuration.ts
│   │   └── validation.schema.ts
│   ├── main.ts
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.service.spec.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── dto/
│   │   │   └── strategies/
│   │   ├── mail/
│   │   │   ├── interfaces/
│   │   │   ├── mail.module.ts
│   │   │   ├── mail.service.ts
│   │   │   └── providers/
│   │   ├── storage/
│   │   │   ├── interfaces/
│   │   │   ├── providers/
│   │   │   ├── storage.module.ts
│   │   │   └── storage.service.ts
│   │   └── users/
│   │       ├── dto/
│   │       ├── schemas/
│   │       ├── users.controller.ts
│   │       ├── users.module.ts
│   │       ├── users.service.spec.ts
│   │       └── users.service.ts
│   └── types/
│       └── passport-github2.d.ts
├── tsconfig.build.json
└── tsconfig.json
```
