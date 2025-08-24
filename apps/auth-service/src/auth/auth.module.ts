import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { User } from '../user/domain/user.entity';
import { UserRepositoryImpl } from '../user/infrastructure/user.repository.impl';
import { AuthController } from './presentation/auth.controller';
import { TokenService } from './application/services/token.service';
import { RegisterUserHandler } from './application/handlers/register-user.handler';
import { LoginUserHandler } from './application/handlers/login-user.handler';
import { RefreshTokenHandler } from './application/handlers/refresh-token.handler';
import { GetUserProfileHandler } from './application/handlers/get-user-profile.handler';

const CommandHandlers = [
  RegisterUserHandler,
  LoginUserHandler,
  RefreshTokenHandler,
];

const QueryHandlers = [
  GetUserProfileHandler,
];

@Module({
  imports: [
    CqrsModule,
    TypeOrmModule.forFeature([User]),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key',
      signOptions: { expiresIn: '15m' },
    }),
    ClientsModule.register([
      {
        name: 'EVENT_BUS',
        transport: Transport.KAFKA,
        options: {
          client: {
            clientId: 'auth-service-events',
            brokers: process.env.KAFKA_BROKERS?.split(',') || ['localhost:9092'],
          },
        },
      },
    ]),
  ],
  controllers: [AuthController],
  providers: [
    TokenService,
    {
      provide: 'USER_REPOSITORY',
      useClass: UserRepositoryImpl,
    },
    ...CommandHandlers,
    ...QueryHandlers,
  ],
  exports: [TokenService],
})
export class AuthModule {}
