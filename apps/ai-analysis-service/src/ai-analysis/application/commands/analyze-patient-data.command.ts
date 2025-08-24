import { TreatmentType } from '@aesthetic-clinic-crm/shared/domain';
import { AnalysisType } from '../domain/ai-analysis.entity';

export class AnalyzePatientDataCommand {
  constructor(
    public readonly journeyId: string,
    public readonly patientId: string,
    public readonly treatmentType: TreatmentType,
    public readonly analysisType: AnalysisType,
    public readonly inputData: Record<string, any>,
  ) {}
}
