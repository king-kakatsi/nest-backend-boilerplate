# Charts Provider

Central repository for all visual diagrams used throughout the project documentation.

## Clean Architecture
**Purpose**: High-level overview of the domain-driven layered structure.

```mermaid
flowchart TD
    subgraph UI [Interface Adapters]
        Controllers[HTTP Controllers]
        DTOs[Request/Response DTOs]
    end

    subgraph APP [Application Layer]
        UseCases[Use Cases / Orchestrators]
        InternalServices[App Services]
    end

    subgraph CORE [Domain Core]
        Entities[Pure Entities]
        Ports[Port Interfaces]
    end

    subgraph INFRA [Infrastructure]
        Mongoose[Mongoose Schemas]
        Redis[BullMQ / Redis]
        MailProviders[Resend / SendGrid]
        StorageProviders[S3 / Cloudinary]
    end

    UI --> APP
    APP --> CORE
    INFRA --> CORE
    INFRA -.-> APP
```

---

## Event-Driven Flow
**Purpose**: Shows how internal modules communicate without tight coupling.

```mermaid
flowchart LR
    Origin[Auth Module] -->|Emit Event| Bus((EventEmitter2))
    Bus -->|Listen| Listen1[User Listener]
    Listen1 -->|Schedule| Queue[BullMQ / Redis]
    Queue -->|Process| Worker[Mail Processor]
    Worker -->|Execute| MailAPI[External SMTP]
```

---

## Registration & Verification Sequence
**Purpose**: Detailed flow of a new user sign-up.

```mermaid
sequenceDiagram
    participant U as User
    participant C as AuthController
    participant UC as RegisterUseCase
    participant R as UserRepository
    participant E as EventBus
    participant Q as BullMQ
    participant P as MailProcessor

    U->>C: POST /auth/register
    C->>UC: execute(dto)
    UC->>R: create(user)
    UC->>E: emit('user.registered')
    UC-->>C: AuthResult (user + tokens)
    C-->>U: HTTP 201 Created

    E->>Q: Add 'send_welcome' job
    Q->>P: Process job
    P->>P: Send Email via Resend/SendGrid
```

---

## Database Schema (ERD)
**Purpose**: Structure of the MongoDB documents.

```mermaid
erDiagram
    USER ||--o{ SYSTEM_AUTH : manages
    USER {
        string firstName
        string lastName
        string email
        string[] roles
        string provider
        boolean isActive
        date emailVerifiedAt
    }
    
    SYSTEM_AUTH {
        string passwordHash
        string refreshTokenHash
        string emailVerificationToken
        string passwordResetToken
    }
```

---

## Testing Strategy
**Purpose**: Quality focus across the layers.

```mermaid
flowchart TD
    E2E[E2E Tests: Controllers & DB Integration]
    INT[Integration Tests: Port/Adapter verification]
    UNIT[Unit Tests: Use Cases & Pure Logic]
    
    E2E --- INT
    INT --- UNIT
    
    style E2E fill:#f96,stroke:#333
    style INT fill:#6cf,stroke:#333
    style UNIT fill:#9f9,stroke:#333
```
