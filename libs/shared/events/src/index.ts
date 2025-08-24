// Shared domain events for inter-service communication
export * from './auth/user-registered.event';
export * from './auth/user-authenticated.event';
export * from './clinic/clinic-registered.event';
export * from './clinic/staff-assigned.event';
export * from './appointment/appointment-scheduled.event';
export * from './appointment/appointment-completed.event';
export * from './patient-journey/journey-started.event';
export * from './patient-journey/journey-stage-completed.event';
export * from './ai-analysis/analysis-completed.event';
export * from './notification/notification-sent.event';
export * from './billing/invoice-created.event';
export * from './billing/payment-processed.event';
