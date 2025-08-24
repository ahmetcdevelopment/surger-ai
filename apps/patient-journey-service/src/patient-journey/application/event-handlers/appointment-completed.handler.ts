import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { Injectable, Inject } from '@nestjs/common';
import { AppointmentCompletedEvent } from '@aesthetic-clinic-crm/shared/events';
import { StartJourneyCommand } from '../commands/start-journey.command';
import { CommandBus } from '@nestjs/cqrs';
import { TreatmentStageTemplateService } from '../services/treatment-stage-template.service';

@EventsHandler(AppointmentCompletedEvent)
@Injectable()
export class AppointmentCompletedHandler implements IEventHandler<AppointmentCompletedEvent> {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly stageTemplateService: TreatmentStageTemplateService,
  ) {}

  async handle(event: AppointmentCompletedEvent): Promise<void> {
    // Only start journey for treatments that require follow-up
    if (event.followUpRequired) {
      const stages = this.stageTemplateService.getStagesForTreatment(event.treatmentType);
      const duration = this.stageTemplateService.getEstimatedDuration(event.treatmentType);

      const command = new StartJourneyCommand(
        event.patientId,
        event.appointmentId,
        event.treatmentType,
        stages,
        duration
      );

      await this.commandBus.execute(command);
    }
  }
}
