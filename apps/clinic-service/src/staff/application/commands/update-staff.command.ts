import { StaffSchedule } from '../../domain/staff.entity';

export class UpdateStaffCommand {
  constructor(
    public readonly id: string,
    public readonly firstName?: string,
    public readonly lastName?: string,
    public readonly email?: string,
    public readonly phone?: string,
    public readonly specializations?: string[],
    public readonly certifications?: string[],
    public readonly hourlyRate?: number,
    public readonly schedule?: StaffSchedule,
  ) {}
}
