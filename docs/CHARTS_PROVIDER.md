# Charts Provider

Central repository for all visual diagrams used throughout the project documentation.

## System Architecture
**Purpose**: High-level overview of system components and their interactions.

```mermaid
flowchart TD
    Client[Client Apps] -->|REST API| Gateway[API Gateway / NestJS App]
    
    subgraph App[NestJS Backend Application]
        Gateway --> Auth[AuthModule]
        Gateway --> Users[UsersModule]
        Gateway --> Mail[MailModule]
        Gateway --> Storage[StorageModule]
        
        Auth --> Passport[Passport.js]
        Auth --> JWT[JWT Service]
        Users --> Mongoose[Mongoose ODM]
        Mail --> Providers[Email Providers]
        Storage --> S3[AWS S3 / Cloudinary]
    end
    
    Mongoose --> MongoDB[(MongoDB Database)]
    Providers --> SendGrid[SendGrid / Resend]
    S3 --> ExternalStorage[S3 / Cloudinary Cloud]
```

**Usage**: Reference this in [ARCHITECTURE.md](ARCHITECTURE.md)

---

## Data Flow Diagram
**Purpose**: Visualizes how data moves from user requests to persistent storage.

```mermaid
flowchart TD
    Request[Incoming Request] --> Guards[Global Guards: JWT, Roles, Throttler]
    Guards --> Interceptor[Response Interceptor]
    Interceptor --> Controller[Module Controller]
    Controller --> DTO[Validation Pipe / DTO]
    DTO --> Service[Module Service]
    Service --> Schema[Mongoose Schema / Model]
    Schema --> Database[(MongoDB Database)]
    
    Service --> External[External Services: Mail, Storage]
    External --> ThirdParty[AWS, Cloudinary, SendGrid]
```

**Usage**: Reference this in [ARCHITECTURE.md](ARCHITECTURE.md)

---

## Authentication Sequence
**Purpose**: Sequence flow for the login process.

```mermaid
sequenceDiagram
    participant User as Client
    participant Controller as AuthController
    participant Service as AuthService
    participant Pass as Passport Strategy
    participant DB as MongoDB
    
    User->>+Controller: POST /auth/login
    Controller->>+Pass: Validate Credentials
    Pass->>+DB: Find User
    DB-->>-Pass: User Found
    Pass-->>-Controller: Authentication Successful
    Controller->>+Service: Generate Tokens (JWT)
    Service-->>-Controller: Access & Refresh Tokens
    Controller-->>-User: Return Tokens
```

**Usage**: Reference this in [user-guides/api/AUTH_API_GUIDE.md](user-guides/api/AUTH_API_GUIDE.md)

---

## Entity Relationships
**Purpose**: Database schema relationships and structure.

```mermaid
erDiagram
    USER ||--o{ REFRESH_TOKEN : has
    USER {
        string firstName
        string lastName
        string email
        string password
        string[] roles
        string provider
        boolean isActive
    }
    
    USER ||--o{ EMAIL_VERIFICATION : verifies
    USER ||--o{ PASSWORD_RESET : resets
```

**Usage**: Reference this in [TABLE_RELATIONS.md](TABLE_RELATIONS.md)

---

## Testing Pyramid
**Purpose**: Quality assurance structure.

```mermaid
flowchart TD
    E2E[E2E Tests: Jest / Supertest] --- INT[Integration Tests: Nest Testing Module]
    INT --- UNIT[Unit Tests: Jest]
    
    style E2E fill:#f9f,stroke:#333,stroke-width:2px
    style INT fill:#69f,stroke:#333,stroke-width:2px
    style UNIT fill:#bfb,stroke:#333,stroke-width:2px
```

**Usage**: Reference this in [TESTING_STRATEGY.md](TESTING_STRATEGY.md)

---

## Installation Flow
**Purpose**: Setup process for developers.

```mermaid
flowchart TD
    Start[Clone Repository] --> Install[npm install]
    Install --> Env[Configure .env]
    Env --> DB[Start MongoDB]
    DB --> Run[npm run start:dev]
    Run --> Success[Application Ready]
```

**Usage**: Reference this in [INSTALLATION.md](INSTALLATION.md)
