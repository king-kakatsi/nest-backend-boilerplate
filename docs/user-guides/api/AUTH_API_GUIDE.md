# Authentication API Guide

## Overview
The Authentication module handles secure user access to the application via multiple providers. It manages session security using JSON Web Tokens (JWT) and supports modern social login integrations.

## Use Cases
- Registering a new local account.
- Logging in with credentials to obtain a secure token.
- Refreshing expired access tokens without re-authenticating.
- Integrating social login buttons (Google, GitHub) in client applications.
- Verifying email and resetting passwords.

## Usage Instructions

### Step 1: Local Registration
**Endpoint**: `POST /api/v1/auth/register`

**Request**:
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "password": "StrongPassword123!"
}
```

**Response**:
```json
{
  "user": {
    "id": "65af...",
    "email": "john.doe@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "roles": ["user"],
    "isActive": false
  },
  "tokens": {
    "accessToken": "eyJhbG...",
    "refreshToken": "eyJhbG..."
  }
}
```

**What happens**: 
1. The system creates a user record with `isActive: false`.
2. An internal `user.registered` event is emitted.
3. A background job is queued to send a verification email.
4. The user is automatically "logged in" by returning tokens.

---

### Step 2: Local Login
**Endpoint**: `POST /api/v1/auth/login`

**Request**:
```json
{
  "email": "john.doe@example.com",
  "password": "StrongPassword123!"
}
```

**Response**:
```json
{
  "user": { ... },
  "tokens": {
    "accessToken": "eyJhbG...",
    "refreshToken": "eyJhbG..."
  }
}
```

---

### Step 3: Email Verification
**Endpoint**: `GET /api/v1/auth/verify-email?token=...`

**What happens**: Validates the token sent via email and activates the account.

## Security Features
- **Refresh Token Rotation**: Refresh tokens are one-time use and hashed in the database.
- **RBAC**: Protected endpoints require a valid JWT with appropriate roles.
- **Rate Limiting**: Integrated throttler to prevent brute-force attacks.

## Error Handling
| Code | Reason | Action |
|------|--------|--------|
| 401 | Invalid credentials or expired token | Redirect to login or use refresh token. |
| 403 | Account is deactivated / Unauthorized | Contact administrator or check roles. |
| 409 | Email already in use | Use a different email or reset password. |
