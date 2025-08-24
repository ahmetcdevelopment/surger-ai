import { DomainEvent } from '@aesthetic-clinic-crm/shared/domain';
import { TreatmentType } from '@aesthetic-clinic-crm/shared/domain';

export class InvoiceCreatedEvent extends DomainEvent {
  constructor(
    public readonly invoiceId: string,
    public readonly patientId: string,
    public readonly appointmentId: string,
    public readonly treatmentType: TreatmentType,
    public readonly amount: number,
    public readonly currency: string,
    public readonly dueDate: Date
  ) {
    super();
  }

  getAggregateId(): string {
    return this.invoiceId;
  }
}
