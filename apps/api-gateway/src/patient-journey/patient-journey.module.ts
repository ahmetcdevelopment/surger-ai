import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { PatientJourneyResolver } from './patient-journey.resolver';
import { PatientJourneyService } from './patient-journey.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'PATIENT_JOURNEY_SERVICE',
        transport: Transport.KAFKA,
        options: {
          client: {
            clientId: 'api-gateway-journey',
            brokers: process.env.KAFKA_BROKERS?.split(',') || ['localhost:9092'],
          },
          consumer: {
            groupId: 'api-gateway-journey-consumer',
          },
        },
      },
    ]),
  ],
  providers: [PatientJourneyResolver, PatientJourneyService],
  exports: [PatientJourneyService],
})
export class PatientJourneyModule {}
