import { DomainEvent } from '@aesthetic-clinic-crm/shared/domain';
import { TreatmentType } from '@aesthetic-clinic-crm/shared/domain';

export class AppointmentScheduledEvent extends DomainEvent {
  constructor(
    public readonly appointmentId: string,
    public readonly patientId: string,
    public readonly doctorId: string,
    public readonly clinicId: string,
    public readonly treatmentType: TreatmentType,
    public readonly scheduledAt: Date,
    public readonly duration: number
  ) {
    super();
  }

  getAggregateId(): string {
    return this.appointmentId;
  }
}
