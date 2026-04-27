# Authentication API Guide

## Overview
The Authentication module handles secure user access to the application via multiple providers. It manages session security using JSON Web Tokens (JWT) and supports modern social login integrations.

## Use Cases
- Registering a new local account.
- Logging in with credentials to obtain a secure token.
- Refreshing expired access tokens without re-authenticating.
- Integrating social login buttons (Google, GitHub) in client applications.

## Prerequisites
- Proper configuration of `JWT_SECRET`, `GOOGLE_CLIENT_ID`, and `GITHUB_CLIENT_ID` in the environment.
- A running instance of the Users module to store credentials.

## Usage Instructions

### Step 1: Local Registration
**Endpoint**: `POST /api/v1/auth/signup`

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
  "message": "User registered successfully",
  "userId": "65af..."
}
```

**What happens**: The system validates the input, hashes the password, and creates a user record with an `isActive: false` state if email verification is enabled.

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
  "accessToken": "eyJhbG...",
  "refreshToken": "eyJhbG...",
  "expiresIn": 3600
}
```

**What happens**: The system verifies credentials against the database. Upon success, it generates a short-lived access token and a long-lived refresh token.

---

### Step 3: Social Authentication
**Endpoints**:
- Google: `GET /api/v1/auth/google`
- GitHub: `GET /api/v1/auth/github`

**Usage**: Redirect the client browser to these endpoints. The server will handle the handshake with the social provider and redirect back to your configured client URL with tokens.

## Integration Example (JavaScript Fetch)
```javascript
async function login(email, password) {
  const response = await fetch('http://localhost:3000/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  
  if (response.ok) {
    const data = await response.json();
    localStorage.setItem('accessToken', data.accessToken);
  }
}
```

## Flow Diagram
```mermaid
sequenceDiagram
    participant App as Client Application
    participant API as NestJS Auth API
    participant JWT as JWT Service
    
    App->>+API: POST /auth/login
    API->>JWT: Generate Tokens
    JWT-->>API: Tokens Produced
    API-->>-App: Return Tokens
    
    App->>+API: GET /users/profile (with Bearer Token)
    API-->>-App: Return User Data
```

## Error Handling
| Code | Reason | Action |
|------|--------|--------|
| 401 | Invalid credentials or expired token | Redirect to login or refresh token. |
| 403 | Account is deactivated | Contact administrator. |
| 409 | Email already in use | Use a different email or reset password. |
