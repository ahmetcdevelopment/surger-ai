import { Repository } from '@aesthetic-clinic-crm/shared/domain';
import { TreatmentType } from '@aesthetic-clinic-crm/shared/domain';
import { AIAnalysis, AnalysisStatus, AnalysisType } from './ai-analysis.entity';

export interface AIAnalysisRepository extends Repository<AIAnalysis, string> {
  findByJourneyId(journeyId: string): Promise<AIAnalysis[]>;
  findByPatientId(patientId: string): Promise<AIAnalysis[]>;
  findByTreatmentType(treatmentType: TreatmentType): Promise<AIAnalysis[]>;
  findByStatus(status: AnalysisStatus): Promise<AIAnalysis[]>;
  findByAnalysisType(analysisType: AnalysisType): Promise<AIAnalysis[]>;
  findPendingAnalyses(): Promise<AIAnalysis[]>;
  findAnomalousResults(): Promise<AIAnalysis[]>;
}
