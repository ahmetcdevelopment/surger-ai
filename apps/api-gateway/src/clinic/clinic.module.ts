import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ClinicResolver } from './clinic.resolver';
import { ClinicService } from './clinic.service';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'CLINIC_SERVICE',
        transport: Transport.KAFKA,
        options: {
          client: {
            clientId: 'api-gateway-clinic',
            brokers: process.env.KAFKA_BROKERS?.split(',') || ['localhost:9092'],
          },
          consumer: {
            groupId: 'api-gateway-clinic-consumer',
          },
        },
      },
    ]),
  ],
  providers: [ClinicResolver, ClinicService],
  exports: [ClinicService],
})
export class ClinicModule {}
