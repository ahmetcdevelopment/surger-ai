import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { Appointment } from './domain/appointment.entity';
import { AppointmentRepositoryImpl } from './infrastructure/appointment.repository.impl';
import { AppointmentController } from './presentation/appointment.controller';
import { ScheduleAppointmentHandler } from './application/handlers/schedule-appointment.handler';
import { UpdateAppointmentStatusHandler } from './application/handlers/update-appointment-status.handler';
import { GetAppointmentHandler } from './application/handlers/get-appointment.handler';
import { GetAppointmentsHandler } from './application/handlers/get-appointments.handler';

const CommandHandlers = [
  ScheduleAppointmentHandler,
  UpdateAppointmentStatusHandler,
];

const QueryHandlers = [
  GetAppointmentHandler,
  GetAppointmentsHandler,
];

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([Appointment]),
    ClientsModule.register([
      {
        name: 'EVENT_BUS',
        transport: Transport.KAFKA,
        options: {
          client: {
            clientId: 'appointment-service-events',
            brokers: process.env.KAFKA_BROKERS?.split(',') || ['localhost:9092'],
          },
        },
      },
    ]),
  ],
  controllers: [AppointmentController],
  providers: [
    {
      provide: 'APPOINTMENT_REPOSITORY',
      useClass: AppointmentRepositoryImpl,
    },
    ...CommandHandlers,
    ...QueryHandlers,
  ],
})
export class AppointmentModule {}
