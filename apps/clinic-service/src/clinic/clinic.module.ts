import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CqrsModule } from '@nestjs/cqrs';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { Clinic } from './domain/clinic.entity';
import { ClinicRepositoryImpl } from './infrastructure/clinic.repository.impl';
import { ClinicController } from './presentation/clinic.controller';
import { RegisterClinicHandler } from './application/handlers/register-clinic.handler';
import { UpdateClinicHandler } from './application/handlers/update-clinic.handler';
import { GetClinicHandler, GetClinicsHandler } from './application/handlers/get-clinic.handler';

const CommandHandlers = [
  RegisterClinicHandler,
  UpdateClinicHandler,
];

const QueryHandlers = [
  GetClinicHandler,
  GetClinicsHandler,
];

@Module({
  imports: [
    TypeOrmModule.forFeature([Clinic]),
    CqrsModule,
    ClientsModule.register([
      {
        name: 'KAFKA_CLIENT',
        transport: Transport.KAFKA,
        options: {
          client: {
            clientId: 'clinic-service-clinic-client',
            brokers: process.env.KAFKA_BROKERS?.split(',') || ['localhost:9092'],
          },
          consumer: {
            groupId: 'clinic-service-clinic-consumer',
          },
        },
      },
    ]),
  ],
  controllers: [ClinicController],
  providers: [
    ...CommandHandlers,
    ...QueryHandlers,
    {
      provide: 'ClinicRepository',
      useClass: ClinicRepositoryImpl,
    },
  ],
  exports: [
    'ClinicRepository',
  ],
})
export class ClinicModule {}
