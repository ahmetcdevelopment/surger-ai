import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CqrsModule } from '@nestjs/cqrs';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { Staff } from './domain/staff.entity';
import { StaffRepositoryImpl } from './infrastructure/staff.repository.impl';
import { StaffController } from './presentation/staff.controller';
import { AssignStaffHandler } from './application/handlers/assign-staff.handler';
import { UpdateStaffHandler } from './application/handlers/update-staff.handler';
import { GetStaffHandler, GetStaffByClinicHandler, GetAllStaffHandler } from './application/handlers/get-staff.handler';
import { ClinicModule } from '../clinic/clinic.module';

const CommandHandlers = [
  AssignStaffHandler,
  UpdateStaffHandler,
];

const QueryHandlers = [
  GetStaffHandler,
  GetStaffByClinicHandler,
  GetAllStaffHandler,
];

@Module({
  imports: [
    TypeOrmModule.forFeature([Staff]),
    CqrsModule,
    ClinicModule,
    ClientsModule.register([
      {
        name: 'KAFKA_CLIENT',
        transport: Transport.KAFKA,
        options: {
          client: {
            clientId: 'clinic-service-staff-client',
            brokers: process.env.KAFKA_BROKERS?.split(',') || ['localhost:9092'],
          },
          consumer: {
            groupId: 'clinic-service-staff-consumer',
          },
        },
      },
    ]),
  ],
  controllers: [StaffController],
  providers: [
    ...CommandHandlers,
    ...QueryHandlers,
    {
      provide: 'StaffRepository',
      useClass: StaffRepositoryImpl,
    },
  ],
  exports: [
    'StaffRepository',
  ],
})
export class StaffModule {}
