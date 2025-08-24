# Aesthetic Clinic CRM - Production-Grade Microservices System

A comprehensive CRM system for aesthetic clinics built with **NestJS**, **GraphQL (Mercurius)**, **Domain-Driven Design (DDD)**, **CQRS**, and **Event-Driven Architecture**.

## 🏗️ Architecture Overview

This system implements a **microservices architecture** with the following key patterns:

- **Domain-Driven Design (DDD)** - Each service represents a bounded context
- **CQRS (Command Query Responsibility Segregation)** - Separate read and write models
- **Event Sourcing** - For patient journey tracking with full audit trail
- **Saga Pattern** - For distributed transaction orchestration
- **Event-Driven Communication** - Using Kafka for inter-service messaging

## 🚀 Services Architecture

### Core Services

1. **API Gateway** (`apps/api-gateway`)
   - GraphQL unified API using Mercurius
   - Authentication & authorization
   - Request routing to microservices
   - Real-time subscriptions

2. **Authentication Service** (`apps/auth-service`)
   - JWT-based authentication
   - Role-based access control (RBAC)
   - User management with DDD patterns

3. **Appointment Service** (`apps/appointment-service`)
   - CQRS implementation for appointment management
   - Conflict detection and scheduling logic
   - Event-driven notifications

4. **Patient Journey Service** (`apps/patient-journey-service`)
   - Event sourcing for complete journey tracking
   - Treatment progress monitoring
   - Stage-based workflow management

5. **AI Analysis Service** (`apps/ai-analysis-service`)
   - Simulated ML pipeline for treatment analysis
   - Progress assessment and anomaly detection
   - Predictive recommendations

## 📁 Project Structure

```
surger-ai/
├── apps/                           # Microservices
│   ├── api-gateway/               # GraphQL API Gateway
│   ├── auth-service/              # Authentication & User Management
│   ├── appointment-service/       # Appointment Management (CQRS)
│   ├── patient-journey-service/   # Journey Tracking (Event Sourcing)
│   ├── ai-analysis-service/       # AI Analysis & Predictions
│   ├── clinic-service/            # Clinic & Staff Management
│   ├── notification-service/      # Multi-channel Notifications
│   └── billing-service/           # Billing & Payments
├── libs/                          # Shared Libraries
│   └── shared/
│       ├── contracts/             # Service Contracts
│       ├── domain/                # DDD Base Classes
│       ├── events/                # Domain Events
│       ├── graphql/               # GraphQL Schemas
│       └── infrastructure/        # Saga Orchestration
├── scripts/                       # Database Scripts
├── docker-compose.yml             # Infrastructure Setup
└── README.md
```

## 🛠️ Technology Stack

### Backend
- **NestJS** with Fastify adapter
- **GraphQL** with Mercurius driver
- **TypeScript** for type safety
- **PostgreSQL** for data persistence
- **Redis** for caching and pub/sub
- **Kafka** for event streaming

### Architecture Patterns
- **Domain-Driven Design (DDD)**
- **CQRS (Command Query Responsibility Segregation)**
- **Event Sourcing** (Patient Journey Service)
- **Saga Pattern** for distributed transactions
- **Repository Pattern** for data access

### Infrastructure
- **Docker & Docker Compose**
- **Kafka** for message streaming
- **PostgreSQL** with schema separation
- **Redis** for caching
- **Elasticsearch** for analytics (optional)

## 🚦 Getting Started

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd surger-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start infrastructure services**
   ```bash
   docker-compose up -d postgres redis kafka zookeeper
   ```

4. **Run database migrations**
   ```bash
   # The init-db.sql script will run automatically
   ```

5. **Start all microservices**
   ```bash
   # Start API Gateway
   npm run start:dev api-gateway

   # Start individual services (in separate terminals)
   npm run start:dev auth-service
   npm run start:dev appointment-service
   npm run start:dev patient-journey-service
   npm run start:dev ai-analysis-service
   ```

### Using Docker Compose (Recommended)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

## 📊 GraphQL API

The API Gateway exposes a unified GraphQL schema at `http://localhost:3000/graphql`

### Key Operations

#### Authentication
```graphql
mutation Register {
  register(input: {
    email: "doctor@clinic.com"
    password: "securepassword"
    firstName: "Dr. John"
    lastName: "Smith"
    role: DOCTOR
  }) {
    accessToken
    refreshToken
    user {
      id
      email
      role
    }
  }
}

mutation Login {
  login(input: {
    email: "doctor@clinic.com"
    password: "securepassword"
  }) {
    accessToken
    user {
      id
      email
      role
    }
  }
}
```

#### Appointment Management
```graphql
mutation ScheduleAppointment {
  scheduleAppointment(input: {
    patientId: "patient-uuid"
    doctorId: "doctor-uuid"
    clinicId: "clinic-uuid"
    treatmentType: HAIR_TRANSPLANT
    scheduledAt: "2024-01-15T10:00:00Z"
    duration: 240
    notes: "Initial consultation and procedure"
  }) {
    id
    status
    scheduledAt
    treatmentType
  }
}

query GetAppointments {
  appointments(page: 1, limit: 10) {
    data {
      id
      patient { firstName lastName }
      doctor { firstName lastName }
      treatmentType
      status
      scheduledAt
    }
    total
    totalPages
  }
}
```

#### Patient Journey Tracking
```graphql
query GetPatientJourney {
  patientJourney(id: "journey-uuid") {
    id
    treatmentType
    currentStage
    progress
    stages {
      name
      status
      completedAt
    }
  }
}

subscription JourneyUpdated {
  journeyUpdated(patientId: "patient-uuid") {
    id
    currentStage
    progress
  }
}
```

## 🎯 Domain-Driven Design Implementation

### Bounded Contexts

Each microservice represents a distinct bounded context:

- **Authentication Context** - User identity and access management
- **Appointment Context** - Scheduling and calendar management
- **Patient Journey Context** - Treatment progress tracking
- **AI Analysis Context** - Data analysis and predictions
- **Clinic Context** - Clinic and staff management
- **Billing Context** - Financial transactions
- **Notification Context** - Communication channels

### DDD Building Blocks

#### Entities & Aggregates
```typescript
// Example: Appointment Aggregate Root
export class Appointment extends AggregateRoot<string> {
  public updateStatus(status: AppointmentStatus): void {
    this.status = status;
    this.touch();
    
    if (status === AppointmentStatus.COMPLETED) {
      this.addDomainEvent(new AppointmentCompletedEvent(/*...*/));
    }
  }
}
```

#### Domain Events
```typescript
export class AppointmentCompletedEvent extends DomainEvent {
  constructor(
    public readonly appointmentId: string,
    public readonly patientId: string,
    public readonly treatmentType: TreatmentType,
    // ...
  ) {
    super();
  }
}
```

#### Repositories
```typescript
export interface AppointmentRepository extends Repository<Appointment, string> {
  findByPatientId(patientId: string): Promise<Appointment[]>;
  findConflicting(doctorId: string, scheduledAt: Date, duration: number): Promise<Appointment[]>;
}
```

## ⚡ CQRS Implementation

### Command Side (Write Operations)
```typescript
@CommandHandler(ScheduleAppointmentCommand)
export class ScheduleAppointmentHandler implements ICommandHandler<ScheduleAppointmentCommand> {
  async execute(command: ScheduleAppointmentCommand): Promise<Appointment> {
    // Business logic
    const appointment = new Appointment(/*...*/);
    return this.repository.save(appointment);
  }
}
```

### Query Side (Read Operations)
```typescript
@QueryHandler(GetAppointmentsQuery)
export class GetAppointmentsHandler implements IQueryHandler<GetAppointmentsQuery> {
  async execute(query: GetAppointmentsQuery): Promise<PaginatedResult<Appointment>> {
    return this.repository.findPaginated(query.page, query.limit);
  }
}
```

## 📡 Event Sourcing (Patient Journey Service)

The Patient Journey Service implements full event sourcing:

```typescript
// Event Store
export class EventStoreService {
  async saveEvent(aggregateId: string, event: DomainEvent, expectedVersion: number): Promise<void> {
    // Store event with version for optimistic concurrency
  }
  
  async getEvents(aggregateId: string): Promise<StoredEvent[]> {
    // Retrieve event stream for aggregate reconstruction
  }
}

// Aggregate Reconstruction
export class PatientJourney extends AggregateRoot<string> {
  static fromHistory(events: DomainEvent[]): PatientJourney {
    const journey = new PatientJourney();
    events.forEach(event => journey.apply(event));
    return journey;
  }
}
```

## 🔄 Saga Orchestration

Example: Appointment to Journey Saga

```typescript
const sagaSteps = [
  { name: 'SCHEDULE_APPOINTMENT', service: 'appointment-service' },
  { name: 'CREATE_INVOICE', service: 'billing-service' },
  { name: 'PROCESS_PAYMENT', service: 'billing-service' },
  { name: 'START_JOURNEY', service: 'patient-journey-service' },
  { name: 'SEND_CONFIRMATION', service: 'notification-service' }
];

await sagaOrchestrator.startSaga('APPOINTMENT_TO_JOURNEY_SAGA', sagaData, sagaSteps);
```

## 🤖 AI Analysis Integration

The AI Analysis Service provides:

- **Progress Assessment** - Treatment progress evaluation
- **Anomaly Detection** - Identification of unusual patterns
- **Recovery Prediction** - Timeline and outcome predictions
- **Treatment Effectiveness** - Success rate analysis

```typescript
// Example AI Analysis Trigger
@EventsHandler(JourneyStageCompletedEvent)
export class JourneyStageCompletedHandler {
  async handle(event: JourneyStageCompletedEvent): Promise<void> {
    if (this.shouldAnalyze(event.stageName)) {
      const command = new AnalyzePatientDataCommand(
        event.journeyId,
        event.patientId,
        event.treatmentType,
        AnalysisType.PROGRESS_ASSESSMENT,
        event.stageData
      );
      await this.commandBus.execute(command);
    }
  }
}
```

## 🔐 Security & Authentication

### JWT Authentication
- Access tokens (15 minutes)
- Refresh tokens (7 days)
- Role-based authorization

### Role-Based Access Control
- **ADMIN** - Full system access
- **CONSULTANT** - Clinic management
- **DOCTOR** - Patient treatment
- **PATIENT** - Personal data access
- **STAFF** - Limited operational access

### GraphQL Security
```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.DOCTOR, UserRole.CONSULTANT)
async scheduleAppointment(@Args('input') input: ScheduleAppointmentInput) {
  // Protected endpoint
}
```

## 📈 Monitoring & Observability

### Health Checks
Each service exposes health endpoints:
```
GET /health
```

### Event Tracking
All domain events are tracked for:
- Audit trails
- System monitoring
- Business analytics

### Logging
Structured logging with correlation IDs for distributed tracing.

## 🧪 Testing Strategy

### Unit Tests
- Domain logic testing
- Command/Query handler testing
- Repository testing

### Integration Tests
- API endpoint testing
- Database integration
- Event handling

### End-to-End Tests
- Complete user workflows
- Saga orchestration
- Cross-service communication

## 🚀 Deployment

### Development
```bash
docker-compose up -d
```

### Production Considerations
- Kubernetes deployment manifests
- Service mesh (Istio) for traffic management
- Monitoring with Prometheus/Grafana
- Centralized logging with ELK stack
- API rate limiting and throttling

## 📚 Key Features Implemented

### ✅ Completed Features
- [x] **Monorepo Structure** with NX
- [x] **API Gateway** with GraphQL Mercurius
- [x] **Authentication Service** with JWT & RBAC
- [x] **Appointment Service** with CQRS
- [x] **Patient Journey Service** with Event Sourcing
- [x] **AI Analysis Service** with ML simulation
- [x] **Saga Orchestration** for distributed transactions
- [x] **Docker Infrastructure** setup
- [x] **Domain Events** and inter-service communication

### 🔄 Extensible Architecture
The system is designed for easy extension:
- Add new microservices following the established patterns
- Extend GraphQL schema with federation
- Add new treatment types and AI models
- Integrate with external systems (payment gateways, EMR systems)

## 🤝 Contributing

1. Follow DDD principles for new features
2. Implement CQRS for complex business logic
3. Use domain events for cross-service communication
4. Add comprehensive tests for new functionality
5. Update GraphQL schema and documentation

## 📄 License

This project is licensed under the MIT License.

---

## 🎯 Example End-to-End Flow

1. **Patient Registration** → Auth Service creates user
2. **Appointment Booking** → Saga orchestrates:
   - Schedule appointment
   - Create invoice
   - Process payment
   - Start patient journey
   - Send confirmations
3. **Treatment Progress** → Journey service tracks stages
4. **AI Analysis** → Triggered on key milestones
5. **Notifications** → Multi-channel updates to stakeholders

This demonstrates a complete production-grade system with proper separation of concerns, scalability, and maintainability following enterprise architecture patterns.
