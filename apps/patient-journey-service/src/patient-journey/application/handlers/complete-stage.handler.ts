import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { CompleteStageCommand } from '../commands/complete-stage.command';
import { PatientJourney } from '../../domain/patient-journey.entity';
import { PatientJourneyRepository } from '../../domain/patient-journey.repository';
import { EventStoreService } from '../../../event-store/event-store.service';

@CommandHandler(CompleteStageCommand)
@Injectable()
export class CompleteStageHandler implements ICommandHandler<CompleteStageCommand> {
  constructor(
    @Inject('PATIENT_JOURNEY_REPOSITORY')
    private readonly journeyRepository: PatientJourneyRepository,
    private readonly eventStoreService: EventStoreService,
    private readonly eventBus: EventBus,
    @Inject('EVENT_BUS')
    private readonly eventClient: ClientKafka,
  ) {}

  async execute(command: CompleteStageCommand): Promise<PatientJourney> {
    const { journeyId, stageName, stageData, notes } = command;

    // Find journey
    const journey = await this.journeyRepository.findById(journeyId);
    if (!journey) {
      throw new NotFoundException('Patient journey not found');
    }

    // Complete stage
    journey.completeStage(stageName, stageData);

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
      this.eventClient.emit('journey.stageCompleted', event);
    }
    savedJourney.clearEvents();

    return savedJourney;
  }
}
