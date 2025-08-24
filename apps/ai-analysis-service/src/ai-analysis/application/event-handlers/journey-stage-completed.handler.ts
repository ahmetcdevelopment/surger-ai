import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { JourneyStageCompletedEvent } from '@aesthetic-clinic-crm/shared/events';
import { AnalyzePatientDataCommand } from '../commands/analyze-patient-data.command';
import { AnalysisType } from '../domain/ai-analysis.entity';

@EventsHandler(JourneyStageCompletedEvent)
@Injectable()
export class JourneyStageCompletedHandler implements IEventHandler<JourneyStageCompletedEvent> {
  constructor(
    private readonly commandBus: CommandBus,
  ) {}

  async handle(event: JourneyStageCompletedEvent): Promise<void> {
    // Trigger AI analysis for specific stages
    const analysisStages = [
      'week_1_checkup',
      'month_1_checkup',
      'month_3_checkup',
      'month_6_checkup'
    ];

    if (analysisStages.includes(event.stageName)) {
      // Determine analysis type based on stage
      let analysisType = AnalysisType.PROGRESS_ASSESSMENT;
      
      if (event.stageName.includes('month_6')) {
        analysisType = AnalysisType.TREATMENT_EFFECTIVENESS;
      } else if (event.stageName.includes('week_1')) {
        analysisType = AnalysisType.ANOMALY_DETECTION;
      }

      const command = new AnalyzePatientDataCommand(
        event.journeyId,
        event.patientId,
        event.treatmentType || 'CONSULTATION',
        analysisType,
        {
          stageName: event.stageName,
          stageData: event.stageData,
          completedAt: event.completedAt,
          currentProgress: this.calculateProgress(event.stageName)
        }
      );

      await this.commandBus.execute(command);
    }
  }

  private calculateProgress(stageName: string): number {
    const progressMap: Record<string, number> = {
      'week_1_checkup': 15,
      'month_1_checkup': 30,
      'month_3_checkup': 60,
      'month_6_checkup': 85,
      'year_1_final': 100
    };
    return progressMap[stageName] || 0;
  }
}
