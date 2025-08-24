import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import * as bcrypt from 'bcrypt';
import { LoginUserCommand } from '../commands/login-user.command';
import { UserRepository } from '../../../user/domain/user.repository';
import { AuthResponse } from '../dtos/auth-response.dto';
import { TokenService } from '../services/token.service';
import { UserAuthenticatedEvent } from '@aesthetic-clinic-crm/shared/events';

@CommandHandler(LoginUserCommand)
@Injectable()
export class LoginUserHandler implements ICommandHandler<LoginUserCommand> {
  constructor(
    @Inject('USER_REPOSITORY')
    private readonly userRepository: UserRepository,
    private readonly tokenService: TokenService,
    private readonly eventBus: EventBus,
    @Inject('EVENT_BUS')
    private readonly eventClient: ClientKafka,
  ) {}

  async execute(command: LoginUserCommand): Promise<AuthResponse> {
    const { email, password } = command;

    // Find user by email
    const user = await this.userRepository.findByEmail(email);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate tokens
    const tokens = await this.tokenService.generateTokens(user);

    // Update user with refresh token and last login
    user.updateRefreshToken(tokens.refreshToken);
    user.updateLastLogin();
    await this.userRepository.save(user);

    // Create and publish authentication event
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const authEvent = new UserAuthenticatedEvent(
      user.id,
      user.email,
      user.role,
      sessionId
    );

    this.eventBus.publish(authEvent);
    this.eventClient.emit('user.authenticated', authEvent);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        clinicId: user.clinicId,
        phone: user.phone,
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
    };
  }
}
