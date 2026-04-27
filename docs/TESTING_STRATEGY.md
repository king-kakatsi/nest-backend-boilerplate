# Testing Strategy

## Testing Pyramid
The project follows a standard testing pyramid, prioritizing a vast quantity of unit tests supplemented by critical integration and end-to-end (E2E) tests.

```mermaid
flowchart TD
    E2E[E2E Tests: High Confidence / High Cost]
    INT[Integration Tests: Medium Confidence / Medium Cost]
    UNIT[Unit Tests: High Speed / Low Cost]
    
    E2E --- INT
    INT --- UNIT
    
    style E2E fill:#f96,stroke:#333
    style INT fill:#6cf,stroke:#333
    style UNIT fill:#9f9,stroke:#333
```

## Test Coverage Goals
Our goal is to maintain high coverage across all layers of the application to ensure stability and catch regressions early.

| Layer | Coverage Target | Focus Areas |
|-------|-----------------|-------------|
| Unit Tests | 80% + | Services, Utilities, Custom Decorators |
| Integration Tests | 60% + | Controllers, Guard Logic, Interceptors |
| E2E Tests | 20% + | Critical Auth Flows, File Uploads |

## Testing Tools
- **Jest**: Primary testing framework for running unit and integration tests.
- **Supertest**: Library for testing HTTP endpoints in integration and E2E tests.
- **Nest Testing Module**: Provides utilities for mocking dependencies and creating testing modules.

## Running Tests
Execute the following commands in your terminal to run the test suite.

### Run Unit Tests
```bash
npm run test
```

### Run E2E Tests
```bash
npm run test:e2e
```

### Check Coverage
```bash
npm run test:cov
```

## CI/CD Integration
Tests are automatically executed on every pull request and push to the main branch to ensure that no breaking changes are introduced.

```mermaid
flowchart TD
    Commit[Push to Repository] --> Pipeline[CI/CD Pipeline Start]
    Pipeline --> Build[Build Application]
    Build --> Unit[Run Unit Tests]
    Unit --> Lint[Run Linter]
    Lint --> E2E[Run E2E Tests]
    E2E -->|Success| Deploy[Proceed to Deployment]
    E2E -->|Failure| Notify[Notify Developer]
```
