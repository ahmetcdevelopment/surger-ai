# System Architecture Documentation

## Overview

This document provides a detailed technical overview of the Aesthetic Clinic CRM system architecture, implementation patterns, and design decisions.

## Architecture Patterns

### 1. Domain-Driven Design (DDD)

Each microservice represents a bounded context with its own domain model:

```
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│   Auth Context  │  │Appointment Ctx  │  │ Journey Context │
│                 │  │                 │  │                 │
│ - User          │  │ - Appointment   │  │ - PatientJourney│
│ - Role          │  │ - Schedule      │  │ - JourneyStage  │
│ - Session       │  │ - Conflict      │  │ - Progress      │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

#### Domain Layer Structure
```
domain/
├── entities/           # Core business objects
├── value-objects/      # Immutable domain concepts
├── repositories/       # Data access interfaces
├── services/          # Domain services
└── events/            # Domain events
```

### 2. CQRS Implementation

Commands and Queries are separated for optimal performance and scalability:

```typescript
// Command Side (Write)
@CommandHandler(ScheduleAppointmentCommand)
export class ScheduleAppointmentHandler {
  async execute(command: ScheduleAppointmentCommand): Promise<Appointment> {
    // Business logic + validation
    // Event publishing
  }
}

// Query Side (Read)
@QueryHandler(GetAppointmentsQuery)
export class GetAppointmentsHandler {
  async execute(query: GetAppointmentsQuery): Promise<AppointmentList> {
    // Optimized read operations
    // Projection handling
  }
}
```

### 3. Event Sourcing (Patient Journey Service)

Complete audit trail with event reconstruction:

```
Event Store Structure:
┌─────────────────────────────────────────┐
│ events                                  │
├─────────────────────────────────────────┤
│ id | aggregate_id | event_type | data   │
│ 1  | journey-123  | JourneyStarted      │
│ 2  | journey-123  | StageCompleted      │
│ 3  | journey-123  | ProgressUpdated     │
└─────────────────────────────────────────┘

Aggregate Reconstruction:
events → apply() → Current State
```

### 4. Saga Pattern for Distributed Transactions

Orchestrated workflow management:

```
Appointment Booking Saga:
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ Schedule Appt   │───▶│ Create Invoice  │───▶│ Process Payment │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ Cancel Appt     │◀───│ Cancel Invoice  │◀───│ Refund Payment  │
│ (Compensation)  │    │ (Compensation)  │    │ (Compensation)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Service Communication

### 1. Synchronous Communication
- **GraphQL API Gateway** - Unified client interface
- **HTTP Health Checks** - Service monitoring

### 2. Asynchronous Communication
- **Kafka Events** - Inter-service messaging
- **Domain Events** - Business event propagation
- **Command/Query Bus** - Internal service communication

### Event Flow Example
```
Appointment Completed
       │
       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ Journey Service │───▶│ AI Service      │───▶│ Notification    │
│ (Start Journey) │    │ (Analyze Data)  │    │ (Send Updates)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Data Architecture

### Database Schema Separation
```
PostgreSQL Database:
├── auth schema           # User management
├── appointment schema    # Scheduling data
├── patient_journey schema# Journey tracking
├── ai_analysis schema    # ML results
└── event_store schema    # Event sourcing
```

### Event Store Design
```sql
-- Core event storage
CREATE TABLE event_store.events (
    id UUID PRIMARY KEY,
    aggregate_id UUID NOT NULL,
    aggregate_type VARCHAR(255) NOT NULL,
    event_type VARCHAR(255) NOT NULL,
    event_data JSONB NOT NULL,
    version INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Saga orchestration
CREATE TABLE event_store.sagas (
    id UUID PRIMARY KEY,
    saga_type VARCHAR(255) NOT NULL,
    saga_data JSONB NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING'
);
```

## Security Architecture

### Authentication Flow
```
Client Request
       │
       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ API Gateway     │───▶│ Auth Service    │───▶│ JWT Validation  │
│ (Extract Token) │    │ (Validate User) │    │ (Check Claims)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
       │
       ▼
┌─────────────────┐
│ Route to Service│
│ (With Context)  │
└─────────────────┘
```

### Role-Based Access Control
```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.DOCTOR, UserRole.CONSULTANT)
async scheduleAppointment() {
  // Only doctors and consultants can schedule
}
```

## AI Analysis Pipeline

### Analysis Workflow
```
Journey Stage Completed
       │
       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ Event Handler   │───▶│ AI Engine       │───▶│ Result Storage  │
│ (Trigger)       │    │ (Process)       │    │ (Persist)       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
       │
       ▼
┌─────────────────┐
│ Notification    │
│ (Alert Staff)   │
└─────────────────┘
```

### Analysis Types
- **Progress Assessment** - Treatment milestone evaluation
- **Anomaly Detection** - Unusual pattern identification
- **Recovery Prediction** - Timeline and outcome forecasting
- **Treatment Effectiveness** - Success rate analysis

## Scalability Considerations

### Horizontal Scaling
```
Load Balancer
       │
   ┌───┴───┐
   ▼       ▼
┌─────┐ ┌─────┐  API Gateway Instances
│ GW1 │ │ GW2 │
└─────┘ └─────┘
   │       │
   └───┬───┘
       ▼
┌─────────────┐
│ Service     │  Microservice Instances
│ Instances   │  (Auto-scaling)
└─────────────┘
```

### Database Scaling
- **Read Replicas** for query optimization
- **Sharding** by tenant/clinic for large deployments
- **CQRS** separation for read/write optimization

### Caching Strategy
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ GraphQL Cache   │───▶│ Redis Cache     │───▶│ Database        │
│ (Query Results) │    │ (Session Data)  │    │ (Persistent)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Monitoring & Observability

### Health Check Strategy
```typescript
// Service Health
GET /health
{
  "status": "ok",
  "service": "appointment-service",
  "timestamp": "2024-01-15T10:00:00Z",
  "dependencies": {
    "database": "healthy",
    "kafka": "healthy"
  }
}
```

### Event Tracking
All domain events are tracked for:
- **Audit Trails** - Complete business operation history
- **System Monitoring** - Service health and performance
- **Business Analytics** - Treatment success rates, patterns

### Distributed Tracing
```
Request ID: req-123
├── API Gateway (span-1)
├── Auth Service (span-2)
├── Appointment Service (span-3)
└── Notification Service (span-4)
```

## Deployment Architecture

### Container Strategy
```dockerfile
# Multi-stage build for optimization
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:18-alpine AS runtime
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY dist ./dist
CMD ["node", "dist/main.js"]
```

### Infrastructure as Code
```yaml
# docker-compose.yml
version: '3.8'
services:
  api-gateway:
    build: ./apps/api-gateway
    ports: ["3000:3000"]
    depends_on: [postgres, redis, kafka]
    
  auth-service:
    build: ./apps/auth-service
    depends_on: [postgres, kafka]
    
  # Additional services...
```

## Performance Optimizations

### GraphQL Optimizations
- **DataLoader** for N+1 query prevention
- **Query Complexity Analysis** for DoS protection
- **Persisted Queries** for caching
- **Field-level Caching** for expensive operations

### Database Optimizations
- **Connection Pooling** for efficient resource usage
- **Query Optimization** with proper indexing
- **Batch Operations** for bulk data processing
- **Materialized Views** for complex reporting

### Event Processing
- **Batch Event Processing** for high throughput
- **Event Deduplication** for reliability
- **Dead Letter Queues** for error handling
- **Circuit Breakers** for fault tolerance

## Testing Strategy

### Testing Pyramid
```
                    ┌─────────────┐
                    │ E2E Tests   │  (Few, Expensive)
                    └─────────────┘
                ┌─────────────────────┐
                │ Integration Tests   │  (Some, Moderate)
                └─────────────────────┘
            ┌─────────────────────────────┐
            │      Unit Tests             │  (Many, Fast)
            └─────────────────────────────┘
```

### Test Categories
- **Unit Tests** - Domain logic, handlers, services
- **Integration Tests** - Database, external APIs
- **Contract Tests** - Service interfaces
- **End-to-End Tests** - Complete user workflows

## Future Enhancements

### Planned Extensions
- **Multi-tenancy** - Clinic isolation and data segregation
- **Advanced Analytics** - ML-powered business insights
- **Mobile APIs** - Native mobile app support
- **Third-party Integrations** - EMR, payment gateways
- **Real-time Collaboration** - Live updates and notifications

### Technology Upgrades
- **GraphQL Federation** - Distributed schema management
- **Service Mesh** - Advanced traffic management
- **Event Streaming** - Real-time data processing
- **Kubernetes** - Container orchestration

This architecture provides a solid foundation for a production-grade aesthetic clinic CRM system with enterprise-level scalability, maintainability, and extensibility.
