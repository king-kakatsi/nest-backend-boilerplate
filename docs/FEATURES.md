# Features Documentation

## Feature Overview
The boilerplate provides a rich set of production-ready features organized into clean, modular domains.

| Category | Component | Status | Description |
|----------|-----------|--------|-------------|
| Authentication | AuthModule | [OK] | Local, JWT, OAuth2 (Google/GitHub) |
| User Management| UsersModule | [OK] | RBAC, Profile, Account State |
| Messaging | MailModule | [OK] | Resend, SendGrid (Async support) |
| File Storage | StorageModule | [OK] | S3, Cloudinary |
| Background Jobs| JobsModule | [OK] | Redis/BullMQ, Retries, Cron |
| Event Bus | EventsModule | [OK] | In-process decoupling (EventEmitter2) |
| Monitoring | HealthModule | [OK] | /health endpoint (Terminus) |

## Core Capabilities

### 1. Advanced Authentication
- **Multi-Strategy**: Support for local email/password and social logins.
- **Security**: Bcrypt password hashing, secure refresh token rotation stored in the DB (hashed).
- **Decoupled Verification**: Registration triggers an asynchronous event-based verification flow.

### 2. Events & Background Processing
The system uses a combination of `EventEmitter2` for internal decoupling and `BullMQ` for durable background tasks.

- **Event Bus**: Instead of tight coupling, modules emit **Domain Events** (e.g. `UserRegistered`).
- **Listeners**: Infrastructure listeners catch events and schedule jobs.
- **Queues**: Heavy tasks like sending emails are pushed to Redis and processed by dedicated workers.
- **Scheduled Tasks**: Built-in Cron support (e.g. cleaning expired tokens).

```mermaid
flowchart LR
    UC[Use Case] -->|Emit| EV[Global Event]
    EV -->|Listen| LI[Infrastructure Listener]
    LI -->|Push| QU[BullMQ Queue]
    QU -->|Worker| PR[Processor]
    PR -->|Execute| Service[External Service]
```

### 3. Monitoring & Health
Exhibits the operational state of the application for container orchestrators (like Docker/Kubernetes).
- **Liveness/Readiness**: `/api/health` endpoint.
- **Checks**: Verifies MongoDB and system readiness via `@nestjs/terminus`.

### 4. Storage & Media
Unified file handling regardless of the underlying cloud provider.
- **Strategy Pattern**: Swap between **AWS S3** and **Cloudinary** via `.env` change.
- **Automation**: Automatic cleanup and secure URL generation.

### 5. Email Notifications
Asynchronous delivery system preventing SMTP delays from affecting user response time.
- **Providers**: Native support for **Resend** and **SendGrid**.
- **Performance**: Integrated with BullMQ for high availability.

## User Journey: Async Registration

```mermaid
sequenceDiagram
    participant User
    participant API as Auth Controller
    participant UC as Register Use Case
    participant Bus as Event Bus
    participant Queue as BullMQ (Redis)
    participant Worker as Mail Processor

    User->>API: Sign-up Request
    API->>UC: Execute Registration
    UC->>UC: Save User (Inactive)
    UC->>Bus: Emit 'user.registered'
    UC-->>API: Return Result (Fast)
    API-->>User: HTTP 201 Created

    Bus->>Queue: Catch & Push Job
    Queue->>Worker: Consume 'send_welcome'
    Worker->>Worker: Send Email via Provider
```
