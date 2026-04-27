# Installation Guide

## Prerequisites
Before you begin, ensure you have the following software installed on your machine:

- **Node.js**: v18.x or higher
- **npm**: v9.x or higher
- **MongoDB**: v6.x or higher (local or Atlas)
- **Git**: For version control

## Installation Steps
Follow these steps to get the project running locally.

1. **Clone the Repository**
   ```bash
   git clone https://github.com/king-kakatsi/nest-backend-boilerplate.git
   cd nest-backend-boilerplate
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the root directory by copying the example file.
   ```bash
   cp .env.example .env
   ```
   Open the `.env` file and fill in all required configuration values (Database URI, JWT Secrets, OAuth Credentials, etc.).

4. **Start the Database**
   Ensure your local MongoDB instance is running or you have a valid connection string to a remote instance.

5. **Run the Application**
   ```bash
   npm run start:dev
   ```

## Installation Flowchart

```mermaid
flowchart TD
    Start[Clone Repo] --> Deps[Install npm Deps]
    Deps --> Env[Copy .env & Configure]
    Env --> MongoDB[Start MongoDB]
    MongoDB --> Dev[Run npm run start:dev]
    Dev --> Ready[Application Ready at http://localhost:3000]
```

## Environment Setup
The following environment variables must be configured for the application to function correctly.

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Application Port | `3000` |
| `DATABASE_URI` | MongoDB Connection String | `mongodb://localhost:27017/nest-boilerplate` |
| `JWT_SECRET` | Secret key for JWT access tokens | `your-super-secret-key` |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID | `your-google-id` |
| `MAIL_PROVIDER` | Email provider choice | `sendgrid` |

## Verification
To confirm that the installation was successful, check the following:

- **Terminal Logs**: You should see "NestJS application successfully started".
- **Swagger Docs**: Navigate to `http://localhost:3000/api/docs` in your browser.
- **Health Check**: Send a GET request to `http://localhost:3000/api/v1/health` (if implemented).

## Troubleshooting
- **Connection Refused**: Ensure MongoDB is running and the `DATABASE_URI` is correct.
- **Dependency Issues**: Try deleting `node_modules` and `package-lock.json`, then run `npm install` again.
- **Environment Errors**: Verify that all variables in the `.env` file are properly escaped and match the `.env.example` format.
