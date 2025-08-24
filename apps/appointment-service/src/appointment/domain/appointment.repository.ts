import { Repository } from '@aesthetic-clinic-crm/shared/domain';
import { AppointmentStatus, TreatmentType } from '@aesthetic-clinic-crm/shared/domain';
import { Appointment } from './appointment.entity';

export interface AppointmentRepository extends Repository<Appointment, string> {
  findByPatientId(patientId: string): Promise<Appointment[]>;
  findByDoctorId(doctorId: string): Promise<Appointment[]>;
  findByClinicId(clinicId: string): Promise<Appointment[]>;
  findByStatus(status: AppointmentStatus): Promise<Appointment[]>;
  findByDateRange(startDate: Date, endDate: Date): Promise<Appointment[]>;
  findUpcoming(patientId?: string): Promise<Appointment[]>;
  findByTreatmentType(treatmentType: TreatmentType): Promise<Appointment[]>;
  findConflicting(doctorId: string, scheduledAt: Date, duration: number): Promise<Appointment[]>;
  findPaginated(page: number, limit: number): Promise<{ data: Appointment[]; total: number }>;
}
