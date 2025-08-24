-- Database initialization script for Aesthetic Clinic CRM
-- This script creates separate schemas for each microservice following DDD principles

-- Create schemas for each bounded context
CREATE SCHEMA IF NOT EXISTS auth;
CREATE SCHEMA IF NOT EXISTS clinic;
CREATE SCHEMA IF NOT EXISTS appointment;
CREATE SCHEMA IF NOT EXISTS patient_journey;
CREATE SCHEMA IF NOT EXISTS ai_analysis;
CREATE SCHEMA IF NOT EXISTS notification;
CREATE SCHEMA IF NOT EXISTS billing;
CREATE SCHEMA IF NOT EXISTS event_store;

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Event Store tables for Event Sourcing
CREATE TABLE IF NOT EXISTS event_store.events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    aggregate_id UUID NOT NULL,
    aggregate_type VARCHAR(255) NOT NULL,
    event_type VARCHAR(255) NOT NULL,
    event_data JSONB NOT NULL,
    event_metadata JSONB DEFAULT '{}',
    version INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(aggregate_id, version)
);

CREATE INDEX IF NOT EXISTS idx_events_aggregate_id ON event_store.events(aggregate_id);
CREATE INDEX IF NOT EXISTS idx_events_aggregate_type ON event_store.events(aggregate_type);
CREATE INDEX IF NOT EXISTS idx_events_created_at ON event_store.events(created_at);

-- Snapshots table for performance optimization
CREATE TABLE IF NOT EXISTS event_store.snapshots (
    aggregate_id UUID PRIMARY KEY,
    aggregate_type VARCHAR(255) NOT NULL,
    data JSONB NOT NULL,
    version INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Saga orchestration tables
CREATE TABLE IF NOT EXISTS event_store.sagas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    saga_type VARCHAR(255) NOT NULL,
    saga_data JSONB NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS event_store.saga_steps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    saga_id UUID NOT NULL REFERENCES event_store.sagas(id),
    step_name VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    compensation_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Grant permissions
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA auth TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA clinic TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA appointment TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA patient_journey TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA ai_analysis TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA notification TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA billing TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA event_store TO postgres;
