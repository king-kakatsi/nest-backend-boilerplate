# Installation Guide

## Prerequisites
Before you begin, ensure you have the following software installed on your machine:

- **Node.js**: v20.x or higher
- **npm**: v10.x or higher
- **MongoDB**: v7.x or higher (local or via Docker)
- **Redis**: v7.x or higher (Required for **BullMQ** job processing)
- **Docker**: Optional but highly recommended for managing infrastructure

## Installation Steps
Follow these steps to get the project running locally.

1. **Clone the Repository**
   ```bash
   git clone https://github.com/king-kakatsi/nest-backend-boilerplate.git
   cd nest-backend-boilerplate
   ```

2. **Install Dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the root directory by copying the example file.
   ```bash
   cp .env.example .env
   ```
   Open the `.env` file and fill in all required configuration values:
   - `MONGODB_URI`
   - `REDIS_HOST` & `REDIS_PORT`
   - `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET`
   - Mail & Storage provider credentials

4. **Start Infrastructure (The Easy Way)**
   If you have Docker installed, you can start MongoDB and Redis with a single command:
   ```bash
   docker compose up -d mongo redis
   ```

5. **Run the Application**
   ```bash
   npm run start:dev
   ```

## Installation Flowchart

```mermaid
flowchart TD
    Start[Clone Repo] --> Deps[Install npm Deps]
    Deps --> Env[Copy .env & Configure]
    Env --> Infra[Start MongoDB & Redis]
    Infra --> Dev[Run npm run start:dev]
    Dev --> Ready[Application Ready at http://localhost:3000]
```

## Key Configuration Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB Connection String | `mongodb://localhost:27017/myapp` |
| `REDIS_HOST` | Redis Server Host | `localhost` |
| `REDIS_PORT` | Redis Server Port | `6379` |
| `MAIL_PROVIDER` | Email provider choice | `resend` |
| `STORAGE_PROVIDER` | File storage choice | `cloudinary` |

## Verification
To confirm that the installation was successful:

- **Swagger Docs**: Navigate to `http://localhost:3000/api/docs`.
- **Health Check**: Visit `http://localhost:3000/api/v1/health` to see the status of MongoDB and system readiness.
- **Redis Insight**: If using Docker Dev profile, visit `http://localhost:8001` to inspect queues.
