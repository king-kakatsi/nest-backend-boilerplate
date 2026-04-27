# Database Documentation

## Database Overview
The application uses **MongoDB** as the primary storage. Following Clean Architecture, the database schemas (Infrastructure) are decoupled from the Domain Entities (Core).

## Entity Relationship Diagram

```mermaid
erDiagram
    USER {
        string firstName
        string lastName
        string email
        string password
        string[] roles
        string provider
        string providerId
        string refreshTokenHash
        boolean isActive
        string emailVerificationToken
        date emailVerificationExpiry
        string passwordResetToken
        date passwordResetExpiry
        date emailVerifiedAt
        date createdAt
        date updatedAt
    }
```

## Schema Details: Users

The `User` schema is the central document. Secret fields are marked with `select: false` by default for security.

| Field | Layer | Description |
|-------|-------|-------------|
| `email` | Core | Unique identity. Indexed. |
| `password` | Infra | Bcrypt hashed. Not picked by default. |
| `roles` | Core | Array of roles (`user`, `admin`, `super_admin`). |
| `refreshTokenHash` | Infra | Hashed JWT refresh token. |
| `provider` | Core | Auth source (`local`, `google`, `github`). |
| `isActive` | Core | Boolean flag for account state. |
| `emailVerifiedAt` | Core | Date of verification. |

## Job Queues (Redis)
Beyond MongoDB, **Redis** is used to store temporary job state for BullMQ:
- **Mail Queue**: Stores pending email jobs.
- **Cron States**: Manages lock and timing for periodic tasks.

## Optimizations & Performance
- **Indexes**:
  - `email`: 1 (Unique)
  - `provider, providerId`: 1 (Compound)
  - `emailVerificationToken`: 1 (Sparse)
  - `passwordResetToken`: 1 (Sparse)
- **Security**: All sensitive tokens and passwords are **hashed** before storage.
- **Framework Agnostic**: The application core never sees the Mongoose document directly; it only interacts with the `UserEntity` mapped by the `UserMapper`.
