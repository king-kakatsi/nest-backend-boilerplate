# Architecture Documentation

## System Overview
The NestJS Backend Boilerplate is built following **Clean Architecture** (Ports & Adapters) principles. It is designed to decouple business logic from external frameworks, databases, and third-party providers. This approach ensures high testability, maintainability, and independence from technology shifts.

## Architecture Diagram (Clean Architecture)

```mermaid
flowchart TD
    subgraph Interface_Adapters [Interface Adapters]
        Controllers[HTTP Controllers]
        DTOs[Validation DTOs]
    end

    subgraph Application_Layer [Application Layer]
        UseCases[Use Cases / Orchestrators]
        AppServices[Application Services]
    end

    subgraph Core_Layer [Domain Core]
        Entities[Domain Entities]
        Ports[Repository/Provider Interfaces]
    end

    subgraph Infrastructure_Layer [Infrastructure]
        Persistence[Mongoose / MongoDB]
        Mappers[Data Mappers]
        MailProviders[Mail: Resend / SendGrid]
        StorageProviders[Storage: S3 / Cloudinary]
        Queues[BullMQ / Redis]
        Events[EventEmitter2]
    end

    Interface_Adapters --> Application_Layer
    Application_Layer --> Core_Layer
    Infrastructure_Layer --> Core_Layer
    Infrastructure_Layer -.-> Application_Layer
```

## Layered Breakdown

### 1. Core Layer (`modules/*/core`)
The innermost circle. It contains the high-level business rules.
- **Entities**: Pure TypeScript classes representing domain objects (e.g., `UserEntity`). Framework-agnostic.
- **Interfaces (Ports)**: Definition of contracts for the outside world (e.g., `IUserRepository`, `IMailProvider`).

### 2. Application Layer (`modules/*/application`)
Orchestrates the data flow to and from the Core layer.
- **Use Cases**: Specific business actions (e.g., `RegisterUseCase`, `LoginUseCase`). Each use case is a single-responsibility unit.
- **Services**: Coordinate multiple use cases or provide higher-level abstraction.

### 3. Interface Adapters (`modules/*/interface-adapters`)
Converts data from the format most convenient for use cases and entities to the format most convenient for external agencies (like HTTP).
- **Controllers**: NestJS controllers handling routing and requests.
- **DTOs**: Input validation using `class-validator`.

### 4. Infrastructure Layer (`modules/*/infrastructure` & `src/jobs`)
Tools like databases, mailers, and background workers.
- **Persistence**: Mongoose schemas and concrete implementations of Repository interfaces.
- **Mappers**: Translation logic between Mongoose documents and Domain entities.
- **Providers**: Concrete implementations of external service interfaces (S3, Cloudinary).
- **Jobs & Events**: Implementation of background processing (BullMQ) and event bus (EventEmitter).

## Technology Decisions

| Technology | Purpose | Justification |
|------------|---------|---------------|
| NestJS | Core Framework | Dependency Injection, modularity, and strong ecosystem. |
| MongoDB | Primary Database | Flexible schema and document-oriented storage. |
| Redis | Queue & Cache | High-performance backing for BullMQ background jobs. |
| BullMQ | Job Processing | Robust queue management with retries and concurrency control. |
| EventEmitter2 | Event Bus | In-process decoupling between modules. |

## Design Patterns

| Pattern | Usage Location | Description |
|---------|----------------|-------------|
| Dependency Inversion | Repository / Providers | High-level modules don't depend on low-level modules; both depend on abstractions. |
| Mapper Pattern | Infrastructure | Isolated mapping between DB records and Domain Objects. |
| Command Pattern | Use Cases | Logic encapsulation in dedicated action classes. |
| Port & Adapter | Third-party services | Unified interfaces for interchangeable storage and mail providers. |

## Project Structure

```text
src/
├── common/             # Shared utilities, decorators, guards, filters
├── config/             # ConfigService & Validation schemas
├── jobs/               # Background processing hub (Cron & Queues)
└── modules/
    ├── auth/           # Authentication domain
    │   ├── application/       # UseCases logic
    │   ├── core/              # Domain types
    │   ├── infrastructure/    # Strategies
    │   └── interface-adapters/# HTTP Controllers/DTOs
    ├── users/          # User management domain
    │   ├── application/       # Orchestration
    │   ├── core/              # Entity & Repository Port
    │   ├── infrastructure/    # Mongoose & Mappers
    │   └── interface-adapters/# HTTP
    ├── mail/           # Messaging domain (Port/Adapter)
    ├── storage/        # File domain (Port/Adapter)
    ├── health/         # System monitoring
    └── events/         # Global event bus and listeners
```
