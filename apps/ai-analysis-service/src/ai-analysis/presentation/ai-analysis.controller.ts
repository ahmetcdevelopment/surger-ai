import { Controller } from '@nestjs/common';
import { MessagePattern, Payload, EventPattern } from '@nestjs/microservices';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { AnalyzePatientDataCommand } from '../application/commands/analyze-patient-data.command';
import { JourneyStageCompletedEvent } from '@aesthetic-clinic-crm/shared/events';

@Controller()
export class AIAnalysisController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @MessagePattern('analysis.analyze')
  async analyzePatientData(@Payload() data: any) {
    const command = new AnalyzePatientDataCommand(
      data.journeyId,
      data.patientId,
      data.treatmentType,
      data.analysisType,
      data.inputData,
    );
    return this.commandBus.execute(command);
  }

  @MessagePattern('analysis.get')
  async getAnalysis(@Payload() data: { id: string }) {
    // This would need a separate query handler
    return null;
  }

  @MessagePattern('analysis.patient')
  async getPatientAnalyses(@Payload() data: { patientId: string }) {
    // This would need a separate query handler
    return [];
  }

  @EventPattern('journey.stageCompleted')
  async handleJourneyStageCompleted(@Payload() event: JourneyStageCompletedEvent) {
    // This will be handled by the event handler
    console.log('Received journey stage completed event:', event.journeyId);
  }
}
