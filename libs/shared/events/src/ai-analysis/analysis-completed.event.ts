import { DomainEvent } from '@aesthetic-clinic-crm/shared/domain';
import { TreatmentType } from '@aesthetic-clinic-crm/shared/domain';

export interface AnalysisResult {
  confidence: number;
  predictions: Record<string, any>;
  recommendations: string[];
  anomalies?: string[];
  nextCheckupDate?: Date;
}

export class AnalysisCompletedEvent extends DomainEvent {
  constructor(
    public readonly analysisId: string,
    public readonly journeyId: string,
    public readonly patientId: string,
    public readonly treatmentType: TreatmentType,
    public readonly result: AnalysisResult,
    public readonly analysisType: string
  ) {
    super();
  }

  getAggregateId(): string {
    return this.analysisId;
  }
}
