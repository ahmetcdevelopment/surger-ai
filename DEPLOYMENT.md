# Deployment Guide

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 18+
- Git

### Local Development Setup

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd surger-ai
   npm install
   ```

2. **Start Infrastructure**
   ```bash
   docker-compose up -d postgres redis kafka zookeeper
   ```

3. **Start Services**
   ```bash
   # Terminal 1 - API Gateway
   npm run start:dev api-gateway

   # Terminal 2 - Auth Service  
   npm run start:dev auth-service

   # Terminal 3 - Appointment Service
   npm run start:dev appointment-service

   # Terminal 4 - Patient Journey Service
   npm run start:dev patient-journey-service

   # Terminal 5 - AI Analysis Service
   npm run start:dev ai-analysis-service
   ```

4. **Access GraphQL Playground**
   ```
   http://localhost:3000/graphql
   ```

### Docker Compose (Recommended)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild and start
docker-compose up -d --build
```

## Environment Configuration

### Environment Variables

Create `.env` files for each service:

```bash
# .env.example
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/clinic_crm

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-refresh-secret

# Kafka
KAFKA_BROKERS=localhost:9092

# Redis
REDIS_URL=redis://localhost:6379

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001
```

### Service-Specific Configuration

#### API Gateway (`apps/api-gateway/.env`)
```bash
PORT=3000
KAFKA_BROKERS=localhost:9092
ALLOWED_ORIGINS=http://localhost:3000
```

#### Auth Service (`apps/auth-service/.env`)
```bash
PORT=3001
DATABASE_URL=postgresql://user:password@localhost:5432/clinic_crm
JWT_SECRET=your-jwt-secret
JWT_REFRESH_SECRET=your-refresh-secret
KAFKA_BROKERS=localhost:9092
```

#### Appointment Service (`apps/appointment-service/.env`)
```bash
PORT=3003
DATABASE_URL=postgresql://user:password@localhost:5432/clinic_crm
KAFKA_BROKERS=localhost:9092
```

## Production Deployment

### Docker Production Build

```dockerfile
# Dockerfile.production
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
COPY nx.json ./
COPY tsconfig.base.json ./
COPY apps/ ./apps/
COPY libs/ ./libs/

RUN npm ci --only=production
RUN npm run build

FROM node:18-alpine AS runtime

RUN addgroup -g 1001 -S nodejs
RUN adduser -S nestjs -u 1001

WORKDIR /app
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules

USER nestjs

EXPOSE 3000

CMD ["node", "dist/apps/api-gateway/main.js"]
```

### Kubernetes Deployment

#### Namespace
```yaml
# k8s/namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: clinic-crm
```

#### ConfigMap
```yaml
# k8s/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: clinic-config
  namespace: clinic-crm
data:
  NODE_ENV: "production"
  KAFKA_BROKERS: "kafka-service:9092"
  REDIS_URL: "redis://redis-service:6379"
```

#### API Gateway Deployment
```yaml
# k8s/api-gateway.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-gateway
  namespace: clinic-crm
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api-gateway
  template:
    metadata:
      labels:
        app: api-gateway
    spec:
      containers:
      - name: api-gateway
        image: clinic-crm/api-gateway:latest
        ports:
        - containerPort: 3000
        env:
        - name: PORT
          value: "3000"
        envFrom:
        - configMapRef:
            name: clinic-config
        - secretRef:
            name: clinic-secrets
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: api-gateway-service
  namespace: clinic-crm
spec:
  selector:
    app: api-gateway
  ports:
  - port: 80
    targetPort: 3000
  type: LoadBalancer
```

### Database Migration

```sql
-- migrations/001_initial_schema.sql
-- Auth schema
CREATE SCHEMA IF NOT EXISTS auth;

CREATE TABLE auth.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'PATIENT',
    clinic_id UUID,
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT true,
    refresh_token TEXT,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Appointment schema
CREATE SCHEMA IF NOT EXISTS appointment;

CREATE TABLE appointment.appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL,
    doctor_id UUID NOT NULL,
    clinic_id UUID NOT NULL,
    treatment_type VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'SCHEDULED',
    scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
    duration INTEGER NOT NULL,
    notes TEXT,
    scheduled_by UUID,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Event Store schema
CREATE SCHEMA IF NOT EXISTS event_store;

CREATE TABLE event_store.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    aggregate_id UUID NOT NULL,
    aggregate_type VARCHAR(255) NOT NULL,
    event_type VARCHAR(255) NOT NULL,
    event_data JSONB NOT NULL,
    event_metadata JSONB DEFAULT '{}',
    version INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(aggregate_id, version)
);

CREATE INDEX idx_events_aggregate_id ON event_store.events(aggregate_id);
CREATE INDEX idx_events_aggregate_type ON event_store.events(aggregate_type);
CREATE INDEX idx_events_created_at ON event_store.events(created_at);
```

## Monitoring & Logging

### Health Checks

Each service exposes health endpoints:

```typescript
// Health check implementation
@Controller('health')
export class HealthController {
  @Get()
  async check() {
    return {
      status: 'ok',
      service: 'api-gateway',
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version,
      uptime: process.uptime(),
      dependencies: await this.checkDependencies()
    };
  }

  private async checkDependencies() {
    return {
      database: await this.checkDatabase(),
      kafka: await this.checkKafka(),
      redis: await this.checkRedis()
    };
  }
}
```

### Prometheus Metrics

```yaml
# k8s/prometheus-config.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: prometheus-config
data:
  prometheus.yml: |
    global:
      scrape_interval: 15s
    scrape_configs:
    - job_name: 'clinic-crm'
      kubernetes_sd_configs:
      - role: pod
      relabel_configs:
      - source_labels: [__meta_kubernetes_pod_annotation_prometheus_io_scrape]
        action: keep
        regex: true
```

### Grafana Dashboard

```json
{
  "dashboard": {
    "title": "Clinic CRM Metrics",
    "panels": [
      {
        "title": "Request Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(http_requests_total[5m])",
            "legendFormat": "{{service}}"
          }
        ]
      },
      {
        "title": "Response Time",
        "type": "graph", 
        "targets": [
          {
            "expr": "histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))",
            "legendFormat": "95th percentile"
          }
        ]
      }
    ]
  }
}
```

## Security Configuration

### SSL/TLS Setup

```yaml
# k8s/tls-secret.yaml
apiVersion: v1
kind: Secret
metadata:
  name: tls-secret
  namespace: clinic-crm
type: kubernetes.io/tls
data:
  tls.crt: <base64-encoded-cert>
  tls.key: <base64-encoded-key>
```

### Network Policies

```yaml
# k8s/network-policy.yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: clinic-crm-policy
  namespace: clinic-crm
spec:
  podSelector: {}
  policyTypes:
  - Ingress
  - Egress
  ingress:
  - from:
    - namespaceSelector:
        matchLabels:
          name: clinic-crm
  egress:
  - to:
    - namespaceSelector:
        matchLabels:
          name: clinic-crm
```

## Backup & Recovery

### Database Backup

```bash
#!/bin/bash
# backup.sh
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups"

# Create backup
pg_dump $DATABASE_URL > "$BACKUP_DIR/clinic_crm_$DATE.sql"

# Compress backup
gzip "$BACKUP_DIR/clinic_crm_$DATE.sql"

# Upload to S3 (optional)
aws s3 cp "$BACKUP_DIR/clinic_crm_$DATE.sql.gz" s3://clinic-backups/

# Cleanup old backups (keep last 7 days)
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete
```

### Event Store Backup

```bash
#!/bin/bash
# event-backup.sh
DATE=$(date +%Y%m%d_%H%M%S)

# Export events
psql $DATABASE_URL -c "COPY event_store.events TO STDOUT WITH CSV HEADER" > "events_$DATE.csv"

# Compress and store
gzip "events_$DATE.csv"
aws s3 cp "events_$DATE.csv.gz" s3://clinic-event-backups/
```

## Performance Tuning

### Database Optimization

```sql
-- Performance indexes
CREATE INDEX CONCURRENTLY idx_appointments_patient_scheduled 
ON appointment.appointments(patient_id, scheduled_at);

CREATE INDEX CONCURRENTLY idx_appointments_doctor_date 
ON appointment.appointments(doctor_id, scheduled_at) 
WHERE status IN ('SCHEDULED', 'CONFIRMED');

-- Connection pooling
ALTER SYSTEM SET max_connections = 200;
ALTER SYSTEM SET shared_buffers = '256MB';
ALTER SYSTEM SET effective_cache_size = '1GB';
```

### Kafka Configuration

```properties
# kafka.properties
# Performance settings
num.network.threads=8
num.io.threads=16
socket.send.buffer.bytes=102400
socket.receive.buffer.bytes=102400
socket.request.max.bytes=104857600

# Durability settings
default.replication.factor=3
min.insync.replicas=2
unclean.leader.election.enable=false
```

## Troubleshooting

### Common Issues

1. **Service Discovery Issues**
   ```bash
   # Check service registration
   kubectl get services -n clinic-crm
   kubectl describe service api-gateway-service -n clinic-crm
   ```

2. **Database Connection Problems**
   ```bash
   # Test database connectivity
   kubectl exec -it deployment/auth-service -- psql $DATABASE_URL -c "SELECT 1"
   ```

3. **Kafka Connection Issues**
   ```bash
   # Check Kafka topics
   kubectl exec -it kafka-0 -- kafka-topics.sh --list --bootstrap-server localhost:9092
   ```

### Log Analysis

```bash
# View service logs
kubectl logs -f deployment/api-gateway -n clinic-crm

# Search for errors
kubectl logs deployment/auth-service -n clinic-crm | grep ERROR

# Follow logs from multiple services
kubectl logs -f -l app=clinic-crm -n clinic-crm
```

This deployment guide provides comprehensive instructions for running the Aesthetic Clinic CRM system in various environments, from local development to production Kubernetes clusters.
