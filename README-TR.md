# Estetik Klinik CRM - Mikroservis Mimarisi

Bu proje, modern estetik kliniklerin ihtiyaçlarını karşılamak üzere tasarlanmış, production-ready bir Customer Relationship Management (CRM) sistemidir. Sistem, mikroservis mimarisi prensiplerine dayalı olarak geliştirilmiş ve ölçeklenebilir, maintainable bir yapı sunmaktadır.

## 🏗️ Mimari Genel Bakış

Sistem, Domain-Driven Design (DDD) ve Event-Driven Architecture (EDA) prensiplerine dayalı olarak tasarlanmıştır. Her mikroservis kendi bounded context'inde çalışır ve asenkron event'ler üzerinden diğer servislerle iletişim kurar.

### Temel Mimari Prensipler

- **Mikroservis Mimarisi**: Her servis bağımsız deploy edilebilir
- **Event Sourcing**: Hasta yolculuğu için tam audit trail
- **CQRS Pattern**: Command ve Query sorumluluklarının ayrımı  
- **Saga Pattern**: Distributed transaction yönetimi
- **API Gateway Pattern**: Unified client interface

## 🛠️ Teknoloji Stack'i

### Backend Framework
- **NestJS**: TypeScript tabanlı, enterprise-grade Node.js framework
- **Fastify**: Yüksek performanslı HTTP server adapter
- **TypeScript**: Type-safe development

### Mikroservis İletişimi
- **Apache Kafka**: Event streaming platform
- **GraphQL (Mercurius)**: API Gateway için unified schema
- **Message Patterns**: RPC-style communication over Kafka

### Veritabanı & Depolama
- **PostgreSQL**: Primary database (schema per service)
- **TypeORM**: Object-Relational Mapping
- **Redis**: Caching ve session management
- **Custom Event Store**: Event Sourcing implementasyonu

### Güvenlik & Authentication
- **JWT (JSON Web Tokens)**: Stateless authentication
- **bcrypt**: Password hashing
- **RBAC**: Role-based access control
- **GraphQL Guards**: Resolver-level authorization

### DevOps & Deployment
- **Docker & Docker Compose**: Containerization
- **Nx Monorepo**: Code organization ve build management
- **Health Checks**: Service monitoring

## 🏢 Servis Mimarisi

### API Gateway (Port 3000)
GraphQL tabanlı unified API gateway. Tüm client isteklerinin tek giriş noktası.

**Temel Özellikler:**
- GraphQL Mercurius integration
- JWT authentication middleware
- Real-time subscriptions
- CORS ve security headers
- Request/response logging

### Authentication Service (Port 3001)
Kullanıcı kimlik doğrulama ve yetkilendirme servisi.

**Temel Özellikler:**
- User registration/login
- JWT token management (access + refresh)
- Password hashing (bcrypt)
- Role-based permissions
- Session management

### Clinic & Staff Management (Port 3004)
Klinik ve personel yönetimi için comprehensive servis.

**Temel Özellikler:**
- Clinic registration ve profil yönetimi
- Staff assignment ve role management
- Specialization ve certification tracking
- Working hours ve schedule management
- Multi-clinic support

### Appointment Service (Port 3003)
Randevu yönetimi için CQRS pattern implementasyonu.

**Temel Özellikler:**
- Appointment scheduling
- Conflict detection
- Status management (scheduled, completed, cancelled)
- Event publishing (appointment lifecycle)
- Calendar integration ready

### Patient Journey Service (Port 3005)
Event Sourcing ile hasta tedavi sürecinin detaylı takibi.

**Temel Özellikler:**
- Complete event sourcing implementation
- Treatment stage tracking
- Full audit trail
- Event replay capability
- AI analysis integration

### AI Analysis Service (Port 3006)
Hasta verilerinin yapay zeka tabanlı analizi.

**Temel Özellikler:**
- Progress assessment
- Anomaly detection
- Recovery prediction algorithms
- Treatment effectiveness analysis
- Extensible ML pipeline architecture

## 🔄 Event-Driven Communication

Servisler arası iletişim Kafka üzerinden asenkron event'ler ile sağlanır:

```
AppointmentCompleted → Patient Journey başlatır
JourneyStageCompleted → AI analiz tetikler  
ClinicRegistered → Welcome notification gönderir
StaffAssigned → Permission matrix günceller
AnalysisCompleted → Dashboard metrics günceller
```

## 🏛️ Domain-Driven Design Implementation

### Bounded Context'ler
- **Identity & Access**: Authentication, authorization
- **Clinic Management**: Clinic operations, staff management
- **Appointment**: Scheduling, calendar management
- **Patient Care**: Journey tracking, treatment history
- **Analytics**: AI analysis, reporting

### Aggregate Roots
- `User` (Authentication)
- `Clinic` (Clinic Management) 
- `Staff` (Clinic Management)
- `Appointment` (Appointment)
- `PatientJourney` (Patient Care)
- `AIAnalysis` (Analytics)

## 🔒 Güvenlik Mimarisi

### Authentication Flow
1. User login → JWT access token (15 min) + refresh token (7 days)
2. GraphQL requests → JWT validation middleware
3. Token expiry → Automatic refresh mechanism
4. Logout → Token blacklisting

### Authorization Levels
- **ADMIN**: Full system access
- **DOCTOR**: Patient care, appointments, analysis
- **CONSULTANT**: Patient interaction, limited admin
- **STAFF**: Basic operations, assigned clinics
- **PATIENT**: Personal data, appointments

### Security Measures
- Password hashing (bcrypt, salt rounds: 12)
- JWT secret rotation capability
- Input validation (class-validator)
- SQL injection prevention (TypeORM)
- XSS protection headers

## 📊 Event Sourcing & CQRS

### Event Sourcing (Patient Journey)
```typescript
// Event Store Structure
{
  eventId: UUID,
  aggregateId: UUID,
  eventType: string,
  eventData: object,
  metadata: object,
  timestamp: Date,
  version: number
}
```

### CQRS Implementation
- **Commands**: Write operations (CreateAppointment, UpdatePatient)
- **Queries**: Read operations (GetAppointments, GetPatientHistory)
- **Events**: Domain events (AppointmentScheduled, TreatmentCompleted)

## 🔧 Saga Pattern Implementation

Distributed transaction'lar için saga orchestration:

```typescript
// Örnek: Appointment Booking Saga
1. ReserveAppointmentSlot
2. CreatePatientJourney  
3. SendConfirmationNotification
4. UpdateClinicCapacity

// Compensation Logic
- CancelAppointment
- RemoveJourneyRecord
- SendCancellationNotification
- RestoreClinicCapacity
```

## 🚀 Kurulum ve Çalıştırma

### Gereksinimler
- Node.js 18+
- Docker & Docker Compose
- PostgreSQL 15+
- Redis 7+
- Apache Kafka

### Hızlı Başlangıç

```bash
# Repository clone
git clone <repository-url>
cd surger-ai

# Dependencies install
npm install

# Infrastructure başlat
docker-compose up -d postgres redis kafka zookeeper

# Database initialize
npm run db:migrate

# Tüm servisleri başlat
npm run start:dev

# Alternatif: Docker ile tüm sistem
docker-compose up
```

### Servis URL'leri
- API Gateway: http://localhost:3000/graphql
- Auth Service Health: http://localhost:3001/health
- Clinic Service Health: http://localhost:3004/health
- Appointment Service Health: http://localhost:3003/health
- Patient Journey Service Health: http://localhost:3005/health
- AI Analysis Service Health: http://localhost:3006/health

## 📈 Monitoring & Observability

### Health Checks
Her servis `/health` endpoint'i expose eder:
```json
{
  "status": "ok",
  "service": "appointment-service",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "dependencies": {
    "database": "connected",
    "kafka": "connected"
  }
}
```

### Logging Strategy
- Structured logging (JSON format)
- Request/response correlation IDs
- Error tracking ve alerting ready
- Performance metrics collection

## 🧪 Testing Strategy

### Test Pyramid
- **Unit Tests**: Domain logic, handlers
- **Integration Tests**: Repository, external services
- **Contract Tests**: Service interfaces
- **E2E Tests**: Complete user journeys

```bash
# Unit tests
npm run test

# Integration tests  
npm run test:integration

# E2E tests
npm run test:e2e

# Coverage report
npm run test:coverage
```

## 🔄 CI/CD Pipeline

### Build Pipeline
1. Code quality checks (ESLint, Prettier)
2. Type checking (TypeScript)
3. Unit test execution
4. Integration test execution
5. Docker image build
6. Security scanning
7. Deployment to staging

### Deployment Strategy
- **Blue-Green Deployment**: Zero-downtime deployments
- **Database Migrations**: Automated schema updates
- **Feature Flags**: Gradual feature rollout
- **Rollback Capability**: Quick revert mechanism

## 📚 API Documentation

### GraphQL Schema
API Gateway GraphQL playground: `http://localhost:3000/graphql`

### Örnek Queries

```graphql
# User authentication
mutation Login {
  login(input: {
    email: "doctor@clinic.com"
    password: "securePassword"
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

# Appointment scheduling
mutation ScheduleAppointment {
  scheduleAppointment(input: {
    patientId: "uuid"
    doctorId: "uuid"
    clinicId: "uuid"
    dateTime: "2024-01-15T10:00:00Z"
    treatmentType: "CONSULTATION"
  }) {
    id
    status
    scheduledAt
  }
}

# Patient journey tracking
query GetPatientJourney {
  patientJourney(patientId: "uuid") {
    id
    currentStage
    stages {
      name
      status
      completedAt
    }
    aiAnalysis {
      progressScore
      recommendations
    }
  }
}
```

## 🎯 Gelecek Geliştirmeler

### Kısa Vadeli (Q1 2024)
- [ ] Notification Service (Email, SMS, Push)
- [ ] Billing & Payment Service
- [ ] Mobile app API optimizations
- [ ] Advanced reporting dashboard

### Orta Vadeli (Q2-Q3 2024)
- [ ] Machine Learning model integration
- [ ] Multi-tenant architecture
- [ ] Advanced analytics ve BI
- [ ] Third-party integrations (calendar, payment gateways)

### Uzun Vadeli (Q4 2024+)
- [ ] Microservices mesh (Istio)
- [ ] Event streaming analytics
- [ ] Predictive maintenance
- [ ] International expansion support

## 🤝 Katkıda Bulunma

### Development Workflow
1. Feature branch oluştur (`feature/new-feature`)
2. Kod değişikliklerini yap
3. Test coverage'ı maintain et
4. Pull request oluştur
5. Code review süreci
6. Merge ve deployment

### Code Standards
- TypeScript strict mode
- ESLint + Prettier configuration
- Conventional commits
- Test-driven development (TDD)
- Documentation updates

## 📞 Destek ve İletişim

### Teknik Destek
- GitHub Issues: Bug reports ve feature requests
- Documentation: Confluence wiki
- Team Chat: Slack workspace

### Sistem Mimarı
Bu sistem, modern mikroservis mimarisi best practice'lerini takip ederek, ölçeklenebilir ve maintainable bir estetik klinik CRM çözümü sunmaktadır. Event-driven architecture ve domain-driven design prensiplerine dayalı olarak tasarlanmış, production-ready bir sistemdir.

---

**Not**: Bu dokümantasyon, sistemin mevcut durumunu yansıtmaktadır. Güncellemeler için GitHub repository'sini takip ediniz.
