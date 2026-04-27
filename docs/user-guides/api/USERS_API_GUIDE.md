# Users API Guide

## Overview
The Users module manages user profiles, account statuses, and Role-Based Access Control (RBAC). It provides the administrative tools necessary to manage the application's user base and secure specific functionality based on permissions.

## Use Cases
- Retrieving and updating the currently authenticated user's profile.
- Administrative management of user accounts (locking, unlocking).
- Assigning specific roles to users to grant elevated permissions.

## Prerequisites
- Valid JWT Access Token in the `Authorization` header.
- Specific administrative roles (e.g., `admin`, `super_admin`) for protected management endpoints.

## Usage Instructions

### Step 1: Get Current Profile
**Endpoint**: `GET /api/v1/users/me`

**Request**:
```bash
# Headers
Authorization: Bearer <access_token>
```

**Response**:
```json
{
  "id": "65af...",
  "email": "john.doe@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "roles": ["user"],
  "avatar": "https://..."
}
```

---

### Step 2: Update Profile
**Endpoint**: `PATCH /api/v1/users/me`

**Request**:
```json
{
  "firstName": "Johnny",
  "lastName": "Updated"
}
```

**Response**:
```json
{
  "success": true,
  "data": { ...updated profile }
}
```

---

### Step 3: Administrative Role Update (RBAC)
**Endpoint**: `PATCH /api/v1/users/:userId/roles`

**Request**:
```json
{
  "roles": ["user", "admin"]
}
```

**What happens**: The system verifies that the requester has `super_admin` permissions, then updates the target user's role array in MongoDB.

## Integration Example (cURL)
```bash
curl -X GET http://localhost:3000/api/v1/users/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Role Interaction Diagram
```mermaid
flowchart TD
    Request[Incoming Request] --> AuthGuard[JWT Authentication Guard]
    AuthGuard --> RolesGuard[RBAC Roles Guard]
    RolesGuard -->|Has Role| Controller[Execute Controller Action]
    RolesGuard -->|Missing Role| Forbidden[Return 403 Forbidden]
    
    style Controller fill:#bfb
    style Forbidden fill:#fbb
```

## Common Issues
- **403 Forbidden**: Ensure your user has the required role (e.g., `admin`) to access the endpoint.
- **401 Unauthorized**: Your JWT has likely expired; use the refresh token endpoint.
