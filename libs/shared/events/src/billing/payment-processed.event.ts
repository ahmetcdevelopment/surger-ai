import { DomainEvent } from '@aesthetic-clinic-crm/shared/domain';

export class PaymentProcessedEvent extends DomainEvent {
  constructor(
    public readonly paymentId: string,
    public readonly invoiceId: string,
    public readonly patientId: string,
    public readonly amount: number,
    public readonly currency: string,
    public readonly paymentMethod: string,
    public readonly status: 'SUCCESS' | 'FAILED' | 'PENDING',
    public readonly processedAt: Date
  ) {
    super();
  }

  getAggregateId(): string {
    return this.paymentId;
  }
}
