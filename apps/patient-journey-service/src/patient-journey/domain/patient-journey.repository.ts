import { Repository } from '@aesthetic-clinic-crm/shared/domain';
import { TreatmentType } from '@aesthetic-clinic-crm/shared/domain';
import { PatientJourney, JourneyStatus } from './patient-journey.entity';

export interface PatientJourneyRepository extends Repository<PatientJourney, string> {
  findByPatientId(patientId: string): Promise<PatientJourney[]>;
  findByAppointmentId(appointmentId: string): Promise<PatientJourney | null>;
  findByTreatmentType(treatmentType: TreatmentType): Promise<PatientJourney[]>;
  findByStatus(status: JourneyStatus): Promise<PatientJourney[]>;
  findActiveJourneys(): Promise<PatientJourney[]>;
  findByCurrentStage(stageName: string): Promise<PatientJourney[]>;
  findOverdueJourneys(): Promise<PatientJourney[]>;
}
