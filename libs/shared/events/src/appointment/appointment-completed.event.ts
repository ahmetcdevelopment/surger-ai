import { DomainEvent } from '@aesthetic-clinic-crm/shared/domain';
import { TreatmentType } from '@aesthetic-clinic-crm/shared/domain';

export class AppointmentCompletedEvent extends DomainEvent {
  constructor(
    public readonly appointmentId: string,
    public readonly patientId: string,
    public readonly doctorId: string,
    public readonly clinicId: string,
    public readonly treatmentType: TreatmentType,
    public readonly completedAt: Date,
    public readonly notes?: string,
    public readonly followUpRequired?: boolean
  ) {
    super();
  }

  getAggregateId(): string {
    return this.appointmentId;
  }
}
