import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AppointmentResolver } from './appointment.resolver';
import { AppointmentService } from './appointment.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'APPOINTMENT_SERVICE',
        transport: Transport.KAFKA,
        options: {
          client: {
            clientId: 'api-gateway-appointment',
            brokers: process.env.KAFKA_BROKERS?.split(',') || ['localhost:9092'],
          },
          consumer: {
            groupId: 'api-gateway-appointment-consumer',
          },
        },
      },
    ]),
  ],
  providers: [AppointmentResolver, AppointmentService],
  exports: [AppointmentService],
})
export class AppointmentModule {}
