# Features Documentation

## Feature Overview
The boilerplate is organized into core functional modules that provide essential backend capabilities.

| Category | Module | Status |
|----------|--------|--------|
| Authentication | AuthModule | [Implemented] |
| User Management | UsersModule | [Implemented] |
| Communication | MailModule | [Implemented] |
| File Management | StorageModule | [Implemented] |
| Security | Common / Core | [Implemented] |
| Documentation | Core | [Implemented] |

## Feature Details

### Authentication
Secure access control system supporting multiple authentication methods.

- **Local Auth**: Traditional email and password authentication with Bcrypt hashing.
- **Social OAuth2**: Integrated Google and GitHub login strategies.
- **JWT Management**: Access tokens and secure refresh token rotation.
- **Verification**: Email verification flow for new local accounts.

```mermaid
flowchart TD
    Start[User Login Attempt] --> Method{Auth Method?}
    Method -->|Local| Credentials[Enter Email/Password]
    Method -->|Google| OAuthG[Redirect to Google]
    Method -->|GitHub| OAuthH[Redirect to GitHub]
    
    Credentials --> Validate[Validate & Find User]
    OAuthG --> OAuthCallback[Handle Provider Callback]
    OAuthH --> OAuthCallback
    
    OAuthCallback --> Validate
    Validate --> Tokens[Generate Access & Refresh Tokens]
    Tokens --> Done[User Authenticated]
```

### User Management & RBAC
Comprehensive user lifecycle management with granular permissions.

- **Profile Management**: Update user details and avatars.
- **Role System**: Predefined roles for Super Admin, Admin, and Regular User.
- **RBAC**: Guarded endpoints based on user roles.
- **Account State**: Ability to activate/deactivate accounts.

```mermaid
flowchart TD
    Admin[Admin User] -->|Manage| UserList[Browse User Directory]
    UserList -->|Select| UserDetail[View User Profile]
    UserDetail -->|Modify| Roles[Update User Roles]
    UserDetail -->|Toggle| State[Activate/Deactivate Account]
    
    RegularUser[Regular User] -->|Access| Profile[Manage Own Profile]
    Profile -->|Upload| Avatar[Update Avatar Image]
```

### Mailing Service
Abstracted email notification system.

- **Provider Support**: Seamlessly switch between SendGrid and Resend.
- **Templates**: Dynamic template system for common notifications.
- **Verification**: Integrated with AuthModule for account verification emails.

### Storage Service
Cloud-based file management system.

- **Provider Support**: Support for AWS S3 and Cloudinary.
- **Multer Integration**: Seamless file upload handling in controllers.
- **Security**: Secure file retrieval and deletion protocols.

## User Journey: Registration & Verification
Typical flow for a new user signing up via the local provider.

```mermaid
flowchart TD
    Signup[User Submits Signup Form] --> Create[Create Account - Inactive]
    Create --> Token[Generate Verification Token]
    Token --> Email[Send Verification Email]
    Email --> UserCheck[User Clicks Email Link]
    UserCheck --> Confirm[Verify Token & Expiry]
    Confirm --> Success[Set Account to Active]
    Success --> Login[User Can Now Log In]
```
