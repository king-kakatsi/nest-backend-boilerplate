# Database Documentation

## Database Type
The application uses **MongoDB**, a NoSQL document database, through the **Mongoose ODM**. This choice provides a flexible schema that allows for rapid development and easy iteration on user profile structures.

## Entity Relationship Diagram
Visual representation of the core data entities and their relationships.

```mermaid
erDiagram
    USER ||--o{ REFRESH_TOKEN : owns
    USER ||--o{ VERIFICATION_TOKEN : uses
    USER ||--o{ PASSWORD_RESET : requests
    
    USER {
        ObjectId _id
        string firstName
        string lastName
        string email
        string password
        string avatar
        string[] roles
        string provider
        string providerId
        boolean isActive
        date emailVerifiedAt
        date createdAt
        date updatedAt
    }

    REFRESH_TOKEN {
        ObjectId _id
        ObjectId userId
        string tokenHash
        date expiresAt
    }

    VERIFICATION_TOKEN {
        ObjectId _id
        ObjectId userId
        string token
        date expiresAt
    }

    PASSWORD_RESET {
        ObjectId _id
        ObjectId userId
        string token
        date expiresAt
    }
```

## Table Schemas

### Users Table
Stores administrative and profile information for all users in the system.

| Field | Type | Description |
|-------|------|-------------|
| `_id` | ObjectId | Unique identifier for the user. |
| `firstName` | String | User's first name (trimmed). |
| `lastName` | String | User's last name (trimmed). |
| `email` | String | Unique, lowercase email address used for login. |
| `password` | String | Hashed password (hidden from queries by default). |
| `avatar` | String | URL to the user's profile image. |
| `roles` | String[] | Array of user roles (`super_admin`, `admin`, `user`). |
| `provider` | String | Authentication provider (`local`, `google`, `github`). |
| `providerId` | String | External ID from OAuth providers. |
| `isActive` | Boolean | Account status indicator. |
| `emailVerifiedAt` | Date | Timestamp of when the email was verified. |

### Relationships
- **One-to-Many (Self-Managed)**: A single `User` can have multiple active `Refresh Tokens` across different sessions.
- **One-to-One (Logical)**: A User typically has one active `Verification Token` or `Password Reset` token at a time during those specific flows.

## Indexes & Constraints
Optimizations implemented to ensure high performance and data integrity.

- **Unique Email**: The `email` field is indexed uniquely to prevent duplicate registrations and ensure fast lookups during authentication.
- **Provider Index**: A compound index on `{ provider: 1, providerId: 1 }` enables rapid identification of users logging in via social OAuth2.
- **Token Indexes**: Sparse indexes on `emailVerificationToken` and `passwordResetToken` optimize token-based lookups during verification and reset flows.
- **Timestamps**: Automatic `createdAt` and `updatedAt` management via Mongoose schema options.
