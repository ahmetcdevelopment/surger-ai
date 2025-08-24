import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { PatientJourney } from './domain/patient-journey.entity';
import { JourneyStage } from './domain/journey-stage.entity';
import { PatientJourneyRepositoryImpl } from './infrastructure/patient-journey.repository.impl';
import { PatientJourneyController } from './presentation/patient-journey.controller';
import { TreatmentStageTemplateService } from './application/services/treatment-stage-template.service';
import { StartJourneyHandler } from './application/handlers/start-journey.handler';
import { CompleteStageHandler } from './application/handlers/complete-stage.handler';
import { GetPatientJourneyHandler } from './application/handlers/get-patient-journey.handler';
import { AppointmentCompletedHandler } from './application/event-handlers/appointment-completed.handler';
import { EventStoreModule } from '../event-store/event-store.module';

const CommandHandlers = [
  StartJourneyHandler,
  CompleteStageHandler,
];

const QueryHandlers = [
  GetPatientJourneyHandler,
];

const EventHandlers = [
  AppointmentCompletedHandler,
];

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([PatientJourney, JourneyStage]),
    ClientsModule.register([
      {
        name: 'EVENT_BUS',
        transport: Transport.KAFKA,
        options: {
          client: {
            clientId: 'patient-journey-service-events',
            brokers: process.env.KAFKA_BROKERS?.split(',') || ['localhost:9092'],
          },
        },
      },
    ]),
    EventStoreModule,
  ],
  controllers: [PatientJourneyController],
  providers: [
    TreatmentStageTemplateService,
    {
      provide: 'PATIENT_JOURNEY_REPOSITORY',
      useClass: PatientJourneyRepositoryImpl,
    },
    ...CommandHandlers,
    ...QueryHandlers,
    ...EventHandlers,
  ],
})
export class PatientJourneyModule {}
