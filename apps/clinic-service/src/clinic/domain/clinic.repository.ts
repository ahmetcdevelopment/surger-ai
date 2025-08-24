import { Clinic } from './clinic.entity';

export interface ClinicRepository {
  findById(id: string): Promise<Clinic | null>;
  findByName(name: string): Promise<Clinic | null>;
  findAll(): Promise<Clinic[]>;
  findByStatus(status: string): Promise<Clinic[]>;
  save(clinic: Clinic): Promise<Clinic>;
  delete(id: string): Promise<void>;
}
