import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Injectable, ConflictException, Inject } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import * as bcrypt from 'bcrypt';
import { RegisterUserCommand } from '../commands/register-user.command';
import { User } from '../../../user/domain/user.entity';
import { UserRepository } from '../../../user/domain/user.repository';
import { AuthResponse } from '../dtos/auth-response.dto';
import { TokenService } from '../services/token.service';

@CommandHandler(RegisterUserCommand)
@Injectable()
export class RegisterUserHandler implements ICommandHandler<RegisterUserCommand> {
  constructor(
    @Inject('USER_REPOSITORY')
    private readonly userRepository: UserRepository,
    private readonly tokenService: TokenService,
    private readonly eventBus: EventBus,
    @Inject('EVENT_BUS')
    private readonly eventClient: ClientKafka,
  ) {}

  async execute(command: RegisterUserCommand): Promise<AuthResponse> {
    const { email, password, firstName, lastName, role, clinicId, phone } = command;

    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user
    const user = new User(
      email,
      passwordHash,
      firstName,
      lastName,
      role,
      clinicId,
      phone
    );

    // Save user
    const savedUser = await this.userRepository.save(user);

    // Generate tokens
    const tokens = await this.tokenService.generateTokens(savedUser);

    // Update user with refresh token
    savedUser.updateRefreshToken(tokens.refreshToken);
    await this.userRepository.save(savedUser);

    // Publish domain events
    savedUser.markEventsForDispatch();
    for (const event of savedUser.domainEvents) {
      this.eventBus.publish(event);
      // Also publish to Kafka for inter-service communication
      this.eventClient.emit('user.registered', event);
    }
    savedUser.clearEvents();

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: savedUser.id,
        email: savedUser.email,
        firstName: savedUser.firstName,
        lastName: savedUser.lastName,
        role: savedUser.role,
        clinicId: savedUser.clinicId,
        phone: savedUser.phone,
        isActive: savedUser.isActive,
        createdAt: savedUser.createdAt,
      },
    };
  }
}
