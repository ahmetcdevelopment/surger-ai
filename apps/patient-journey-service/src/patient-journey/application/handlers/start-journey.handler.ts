import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Injectable, ConflictException, Inject } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { StartJourneyCommand } from '../commands/start-journey.command';
import { PatientJourney } from '../../domain/patient-journey.entity';
import { PatientJourneyRepository } from '../../domain/patient-journey.repository';
import { EventStoreService } from '../../../event-store/event-store.service';
import { TreatmentStageTemplateService } from '../services/treatment-stage-template.service';

@CommandHandler(StartJourneyCommand)
@Injectable()
export class StartJourneyHandler implements ICommandHandler<StartJourneyCommand> {
  constructor(
    @Inject('PATIENT_JOURNEY_REPOSITORY')
    private readonly journeyRepository: PatientJourneyRepository,
    private readonly eventStoreService: EventStoreService,
    private readonly stageTemplateService: TreatmentStageTemplateService,
    private readonly eventBus: EventBus,
    @Inject('EVENT_BUS')
    private readonly eventClient: ClientKafka,
  ) {}

  async execute(command: StartJourneyCommand): Promise<PatientJourney> {
    const { patientId, appointmentId, treatmentType, expectedStages, estimatedDuration } = command;

    // Check if journey already exists for this appointment
    const existingJourney = await this.journeyRepository.findByAppointmentId(appointmentId);
    if (existingJourney) {
      throw new ConflictException('Journey already exists for this appointment');
    }

    // Get treatment-specific stages if not provided
    const stages = expectedStages.length > 0 
      ? expectedStages 
      : this.stageTemplateService.getStagesForTreatment(treatmentType);

    // Get estimated duration if not provided
    const duration = estimatedDuration || this.stageTemplateService.getEstimatedDuration(treatmentType);

    // Create journey
    const journey = new PatientJourney(
      patientId,
      appointmentId,
      treatmentType,
      stages,
      duration
    );

    // Save journey
    const savedJourney = await this.journeyRepository.save(journey);

    // Store events in event store
    const currentVersion = await this.eventStoreService.getLatestVersion(savedJourney.id);
    for (const event of savedJourney.domainEvents) {
      await this.eventStoreService.saveEvent(
        savedJourney.id,
        'PatientJourney',
        event,
        currentVersion
      );
    }

    // Publish domain events
    savedJourney.markEventsForDispatch();
    for (const event of savedJourney.domainEvents) {
      this.eventBus.publish(event);
      // Also publish to Kafka for inter-service communication
      this.eventClient.emit('journey.started', event);
    }
    savedJourney.clearEvents();

    return savedJourney;
  }
}
