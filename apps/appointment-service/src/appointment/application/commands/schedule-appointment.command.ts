import { TreatmentType } from '@aesthetic-clinic-crm/shared/domain';

export class ScheduleAppointmentCommand {
  constructor(
    public readonly patientId: string,
    public readonly doctorId: string,
    public readonly clinicId: string,
    public readonly treatmentType: TreatmentType,
    public readonly scheduledAt: Date,
    public readonly duration: number,
    public readonly scheduledBy?: string,
    public readonly notes?: string,
  ) {}
}
