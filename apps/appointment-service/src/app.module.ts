import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CqrsModule } from '@nestjs/cqrs';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AppointmentModule } from './appointment/appointment.module';
import { HealthController } from './health/health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: process.env.NODE_ENV === 'development',
      schema: 'appointment',
    }),
    CqrsModule,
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
    AppointmentModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
