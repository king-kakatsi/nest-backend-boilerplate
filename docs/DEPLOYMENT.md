# Deployment Guide

## Overview
This boilerplate is containerized and optimized for high-performance production environments. It relies on a multi-stage Docker build to keep images small and secure.

## Infrastructure Requirements
- **Container Registry**: (Docker Hub, AWS ECR, GCR)
- **Database**: MongoDB (v7+)
- **Cache/Queue**: Redis (v7+)
- **Runtime**: Node.js v20 (Alpine recommended)

## Deployment Pipeline (CI/CD)

```mermaid
flowchart TD
    Commit[Push to Main Branch] --> CI[Run CI Tests & Linting]
    CI -->|Success| Build[Build Multi-Stage Image]
    Build --> Scan[Vulnerability Scan]
    Scan --> Push[Push to Container Registry]
    Push --> Orches[Orchestrator Update: K8s / ECS]
    Orches --> Health[HealthCheck Verification]
```

## Docker Deployment (Manual)

The project includes a modular Docker Compose setup for production usage.

### 1. Build and Run in Production Mode
```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

**Key features of the Production profile:**
- **Performance**: Optimized Node.js environment (production target).
- **Security**: No source code volumes, limited CPU/Memory.
- **Reliability**: Restart policies and dependency health checks.

### 2. Built-in Health Checks
The `Dockerfile` and `docker-compose` files use the system's `/api/v1/health` endpoint to monitor container readiness.
- If the endpoint returns a non-200 status, Docker marks the container as `unhealthy`.
- Use this endpoint for **Liveness** and **Readiness** probes in Kubernetes.

## Environment Management
Ensure the following variables are strictly controlled in your CI/CD secrets:
- `NODE_ENV=production`
- `MONGODB_URI`
- `REDIS_HOST` & `REDIS_PASSWORD` (Use encryption)
- `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET`

## Monitoring & Logging
- **Logs**: Winston is configured to log to standard output (Stdout). Use a log driver (Fluentd, Logspout) to ship logs to ELK, Datadog, or CloudWatch.
- **Errors**: Integrate Sentry or similar for real-time error tracking.
- **Jobs**: Monitor the `BullMQ` queues for failed jobs using external UI tools or Redis alerts.
