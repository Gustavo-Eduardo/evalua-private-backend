# Test Documentation - Evalua Backend

## Overview
This document provides comprehensive testing guidelines, strategies, and documentation for the Evalua Backend application.

## Table of Contents
1. [Testing Strategy](#testing-strategy)
2. [Test Types](#test-types)
3. [Test Coverage Requirements](#test-coverage-requirements)
4. [Risk-Based Testing Approach](#risk-based-testing-approach)
5. [Test Execution](#test-execution)
6. [Test Reporting](#test-reporting)

---

## Testing Strategy

### Objectives
- Ensure application reliability and correctness
- Identify and prevent regressions
- Validate business logic and API contracts
- Maintain code quality standards
- Minimize production defects

### Testing Pyramid
```
        /\
       /E2E\          - End-to-End Tests (10%)
      /______\
     /        \
    /Integration\     - Integration Tests (30%)
   /____________\
  /              \
 /   Unit Tests   \   - Unit Tests (60%)
/__________________\
```

---

## Test Types

### 1. Unit Tests
**Purpose**: Test individual components in isolation

**Location**: `src/**/*.spec.ts`

**Coverage Goals**: 
- Minimum 80% code coverage
- 100% coverage for critical business logic

**Example Modules**:
- Services: Evaluaciones, Respuestas, Estadisticas
- Controllers: Input validation, request handling
- Utilities: Helper functions, transformations

### 2. Integration Tests
**Purpose**: Test interaction between components

**Coverage**:
- Database operations (Prisma)
- External API calls (Dashboard API)
- Authentication flows
- Module interactions

### 3. End-to-End Tests
**Purpose**: Test complete user workflows

**Location**: `test/**/*.e2e-spec.ts`

**Coverage**:
- Critical user journeys
- API endpoint flows
- Authentication/Authorization
- Data persistence

---

## Test Coverage Requirements

### Minimum Coverage Thresholds
```json
{
  "statements": 80,
  "branches": 75,
  "functions": 80,
  "lines": 80
}
```

### Critical Modules (90%+ coverage required)
- Authentication service
- Evaluaciones service
- Respuestas service
- Data validation logic

---

## Risk-Based Testing Approach

### Risk Assessment Matrix

| Risk Level | Impact | Probability | Test Priority | Coverage Target |
|------------|--------|-------------|---------------|-----------------|
| **Critical** | High | High | P0 | 100% |
| **High** | High | Medium | P1 | 95% |
| **Medium** | Medium | Medium | P2 | 85% |
| **Low** | Low | Low | P3 | 70% |

### Critical Risk Areas (P0 - Must Test)

#### 1. Authentication & Authorization
**Risk**: Unauthorized access to sensitive data
- Test all authentication flows
- Verify JWT token validation
- Test role-based access control
- Validate session management

#### 2. Data Integrity
**Risk**: Data corruption or loss
- Test database transactions
- Verify data validation
- Test cascading deletes
- Validate referential integrity

#### 3. Evaluation Creation & Management
**Risk**: Incorrect evaluation data affecting business decisions
- Test evaluation creation with all field types
- Verify estado transitions
- Test category associations
- Validate scale configurations

#### 4. API Security
**Risk**: Injection attacks, data breaches
- Test input sanitization
- Verify SQL injection prevention
- Test XSS prevention
- Validate rate limiting

### High Risk Areas (P1)

#### 1. External API Integration
**Risk**: Service unavailability or data inconsistency
- Test Dashboard API connectivity
- Mock external service failures
- Verify timeout handling
- Test retry mechanisms

#### 2. File Operations
**Risk**: File corruption or unauthorized access
- Test file upload validation
- Verify file size limits
- Test malicious file detection

#### 3. Complex Business Logic
**Risk**: Incorrect calculations or decisions
- Test statistical calculations
- Verify aggregation logic
- Test edge cases in business rules

### Medium Risk Areas (P2)

#### 1. Search & Filtering
- Test query performance
- Verify filter accuracy
- Test pagination

#### 2. Notifications
- Test email delivery
- Verify notification triggers

### Low Risk Areas (P3)

#### 1. Static Content
- Test basic GET endpoints
- Verify response formats

---

## Test Execution

### Running Tests

```bash
# Run all unit tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:cov

# Run E2E tests
npm run test:e2e

# Run specific test file
npm test -- evaluaciones.service.spec.ts

# Run tests matching pattern
npm test -- --testNamePattern="should create evaluation"
```

### Pre-commit Testing
```bash
# Format code
npm run format

# Run linter
npm run lint

# Run tests with coverage
npm run test:cov
```

### CI/CD Pipeline
```bash
# Complete analysis
npm run analyze
```

---

## Test Reporting

### Coverage Reports
Coverage reports are generated in `coverage/` directory:
- `coverage/lcov-report/index.html` - HTML coverage report
- `coverage/lcov.info` - LCOV format for CI tools
- `coverage/coverage-final.json` - JSON format

### SonarQube Integration
```bash
npm run sonar
```

**Key Metrics Monitored**:
- Code coverage
- Code smells
- Bugs
- Security vulnerabilities
- Technical debt

---

## Test Writing Guidelines

### 1. Test Naming Convention
```typescript
describe('ServiceName - Feature Module', () => {
  describe('methodName', () => {
    it('should perform expected behavior when condition', () => {
      // Test implementation
    });
    
    it('should throw error when invalid input', () => {
      // Test implementation
    });
  });
});
```

### 2. AAA Pattern (Arrange-Act-Assert)
```typescript
it('should create evaluation successfully', async () => {
  // Arrange
  const createDto = { /* test data */ };
  mockPrismaService.evaluacion.create.mockResolvedValue(mockEvaluation);
  
  // Act
  const result = await service.create(createDto, userId);
  
  // Assert
  expect(result).toEqual(mockEvaluation);
  expect(mockPrismaService.evaluacion.create).toHaveBeenCalledTimes(1);
});
```

### 3. Test Data Management
- Use factory functions for test data
- Keep test data realistic
- Avoid magic numbers/strings
- Use constants for repeated values

### 4. Mock Best Practices
- Mock external dependencies
- Reset mocks between tests
- Verify mock interactions
- Use jest.fn() for spies

### 5. Async Testing
```typescript
it('should handle async operations', async () => {
  await expect(service.asyncMethod()).resolves.toEqual(expectedValue);
});

it('should handle async errors', async () => {
  await expect(service.asyncMethod()).rejects.toThrow(NotFoundException);
});
```

---

## Test Maintenance

### Regular Reviews
- Review test coverage monthly
- Update tests when requirements change
- Remove obsolete tests
- Refactor duplicated test code

### Test Debt
- Track skipped tests
- Document known test limitations
- Schedule test improvement sprints

### Performance
- Keep unit tests fast (< 100ms each)
- Optimize slow tests
- Use test parallelization
- Mock expensive operations

---

## Best Practices Checklist

- [ ] All new features have corresponding tests
- [ ] Tests follow AAA pattern
- [ ] Descriptive test names
- [ ] No commented-out tests
- [ ] Mocks properly configured
- [ ] Coverage meets thresholds
- [ ] Edge cases covered
- [ ] Error scenarios tested
- [ ] Tests are deterministic
- [ ] Tests are independent

---

## Resources

### Tools
- **Jest**: Testing framework
- **Supertest**: HTTP testing
- **Prisma**: Database mocking
- **SonarQube**: Code quality analysis

### Documentation
- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [NestJS Testing](https://docs.nestjs.com/fundamentals/testing)
- [Supertest](https://github.com/visionmedia/supertest)

---

## Appendix

### Test File Template
```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { ServiceName } from './service-name.service';

describe('ServiceName', () => {
  let service: ServiceName;
  
  const mockDependency = {
    method: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ServiceName,
        {
          provide: 'DependencyName',
          useValue: mockDependency,
        },
      ],
    }).compile();

    service = module.get<ServiceName>(ServiceName);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('methodName', () => {
    it('should perform expected behavior', () => {
      // Test implementation
    });
  });
});
```

---

**Last Updated**: January 15, 2026
**Version**: 1.0.0
