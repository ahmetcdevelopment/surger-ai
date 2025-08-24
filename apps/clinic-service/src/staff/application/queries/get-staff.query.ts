import { StaffRole, StaffStatus } from '../../domain/staff.entity';

export class GetStaffQuery {
  constructor(public readonly id: string) {}
}

export class GetStaffByClinicQuery {
  constructor(
    public readonly clinicId: string,
    public readonly role?: StaffRole,
    public readonly status?: StaffStatus,
  ) {}
}

export class GetAllStaffQuery {
  constructor(
    public readonly role?: StaffRole,
    public readonly status?: StaffStatus,
    public readonly limit?: number,
    public readonly offset?: number,
  ) {}
}
