import { StaffRole, StaffSchedule } from '../../domain/staff.entity';

export class AssignStaffCommand {
  constructor(
    public readonly firstName: string,
    public readonly lastName: string,
    public readonly email: string,
    public readonly phone: string,
    public readonly role: StaffRole,
    public readonly clinicId: string,
    public readonly specializations: string[] = [],
    public readonly certifications: string[] = [],
    public readonly hireDate?: Date,
    public readonly hourlyRate?: number,
    public readonly schedule?: StaffSchedule,
  ) {}
}
