import { TreatmentType } from '@aesthetic-clinic-crm/shared/domain';

export class StartJourneyCommand {
  constructor(
    public readonly patientId: string,
    public readonly appointmentId: string,
    public readonly treatmentType: TreatmentType,
    public readonly expectedStages: string[],
    public readonly estimatedDuration?: number, // in days
  ) {}
}
