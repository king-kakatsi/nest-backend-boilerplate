# Testing Strategy

## Architecture-Aware Testing
With **Clean Architecture**, our testing strategy is highly efficient because we can test business logic without mocking complex database connections.

```mermaid
flowchart TD
    E2E[E2E Tests: Controllers & Containers]
    INT[Integration Tests: Repositories & Adapters]
    UNIT[Unit Tests: Use Cases & Entities]
    
    E2E --- INT
    INT --- UNIT
    
    style E2E fill:#f96,stroke:#333
    style INT fill:#6cf,stroke:#333
    style UNIT fill:#9f9,stroke:#333
```

## Layers & Focus

### 1. Unit Tests (`*.use-case.spec.ts`)
**Target**: The Application and Core layers.
- **Focus**: Validate that Use Cases correctly orchestrate logic.
- **Mocking**: Dependencies (Repositories, Mailers) are mocked using simple Jest mocks or interface stubs.
- **Goal**: 80%+ coverage.

### 2. Integration Tests (`*.repository.spec.ts`)
**Target**: Infrastructure layer.
- **Focus**: Ensure Mongoose schemas and Mappers correctly translate data to Domain Entities.
- **Database**: Uses an in-memory MongoDB Server (`mongodb-memory-server`) for realistic behavior.

### 3. E2E Tests (`auth.e2e-spec.ts`)
**Target**: The full system.
- **Focus**: Test the HTTP layer, Guards, and complete flows (e.g. Register -> Login).
- **Environment**: Runs against a test database in a Docker container or separate environment.

## Job & Event Testing
- **Events**: We test that Use Cases emit the correct events using `EventEmitter2.emit` spies.
- **Queues**: We test that Listeners correctly push the expected payloads to BullMQ.

## Commands

| Command | Description |
|---------|-------------|
| `npm run test` | Run all unit tests. |
| `npm run test:watch` | Watch mode for development. |
| `npm run test:cov` | Generate coverage report. |
| `npm run test:e2e` | Run End-to-End tests. |

## CI Pipeline
Every PR triggers a build that:
1. Lints the code.
2. Runs unit tests.
3. Performs a build check.
4. (Optional) Executes E2E tests in a staged environment.
