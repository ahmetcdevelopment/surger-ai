import { Controller } from '@nestjs/common';
import { MessagePattern, Payload, EventPattern } from '@nestjs/microservices';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { StartJourneyCommand } from '../application/commands/start-journey.command';
import { CompleteStageCommand } from '../application/commands/complete-stage.command';
import { GetPatientJourneyQuery } from '../application/queries/get-patient-journey.query';
import { AppointmentCompletedEvent } from '@aesthetic-clinic-crm/shared/events';

@Controller()
export class PatientJourneyController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @MessagePattern('journey.start')
  async startJourney(@Payload() data: any) {
    const command = new StartJourneyCommand(
      data.patientId,
      data.appointmentId,
      data.treatmentType,
      data.expectedStages || [],
      data.estimatedDuration,
    );
    return this.commandBus.execute(command);
  }

  @MessagePattern('journey.completeStage')
  async completeStage(@Payload() data: any) {
    const command = new CompleteStageCommand(
      data.journeyId,
      data.stageName,
      data.stageData || {},
      data.notes,
    );
    return this.commandBus.execute(command);
  }

  @MessagePattern('journey.get')
  async getJourney(@Payload() data: { id: string }) {
    const query = new GetPatientJourneyQuery(data.id);
    return this.queryBus.execute(query);
  }

  @MessagePattern('journey.patient')
  async getPatientJourneys(@Payload() data: { patientId: string }) {
    // This would need a separate query handler
    return [];
  }

  @EventPattern('appointment.completed')
  async handleAppointmentCompleted(@Payload() event: AppointmentCompletedEvent) {
    // This will be handled by the event handler
    console.log('Received appointment completed event:', event.appointmentId);
  }
}
