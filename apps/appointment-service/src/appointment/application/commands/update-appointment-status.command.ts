import { AppointmentStatus } from '@aesthetic-clinic-crm/shared/domain';

export class UpdateAppointmentStatusCommand {
  constructor(
    public readonly appointmentId: string,
    public readonly status: AppointmentStatus,
    public readonly updatedBy?: string,
  ) {}
}
