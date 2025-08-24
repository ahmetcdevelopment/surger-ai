import { DomainEvent } from '@aesthetic-clinic-crm/shared/domain';

export class JourneyStageCompletedEvent extends DomainEvent {
  constructor(
    public readonly journeyId: string,
    public readonly patientId: string,
    public readonly stageName: string,
    public readonly completedAt: Date,
    public readonly stageData: Record<string, any>,
    public readonly nextStage?: string
  ) {
    super();
  }

  getAggregateId(): string {
    return this.journeyId;
  }
}
