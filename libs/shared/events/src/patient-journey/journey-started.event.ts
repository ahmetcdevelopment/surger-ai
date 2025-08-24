import { DomainEvent } from '@aesthetic-clinic-crm/shared/domain';
import { TreatmentType } from '@aesthetic-clinic-crm/shared/domain';

export class JourneyStartedEvent extends DomainEvent {
  constructor(
    public readonly journeyId: string,
    public readonly patientId: string,
    public readonly appointmentId: string,
    public readonly treatmentType: TreatmentType,
    public readonly expectedStages: string[],
    public readonly estimatedDuration: number // in days
  ) {
    super();
  }

  getAggregateId(): string {
    return this.journeyId;
  }
}
