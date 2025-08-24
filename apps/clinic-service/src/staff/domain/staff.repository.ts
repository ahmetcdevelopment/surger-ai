import { Staff, StaffRole, StaffStatus } from './staff.entity';

export interface StaffRepository {
  findById(id: string): Promise<Staff | null>;
  findByEmail(email: string): Promise<Staff | null>;
  findByClinicId(clinicId: string): Promise<Staff[]>;
  findByRole(role: StaffRole): Promise<Staff[]>;
  findByStatus(status: StaffStatus): Promise<Staff[]>;
  findByClinicAndRole(clinicId: string, role: StaffRole): Promise<Staff[]>;
  findAll(): Promise<Staff[]>;
  save(staff: Staff): Promise<Staff>;
  delete(id: string): Promise<void>;
}
