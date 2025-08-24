import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { RegisterUserCommand } from '../application/commands/register-user.command';
import { LoginUserCommand } from '../application/commands/login-user.command';
import { RefreshTokenCommand } from '../application/commands/refresh-token.command';
import { GetUserProfileQuery } from '../application/queries/get-user-profile.query';
import { RegisterUserInput, LoginInput, AuthResponse, UserProfile } from '@aesthetic-clinic-crm/shared/contracts';

@Controller()
export class AuthController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @MessagePattern('auth.register')
  async register(@Payload() data: RegisterUserInput): Promise<AuthResponse> {
    const command = new RegisterUserCommand(
      data.email,
      data.password,
      data.firstName,
      data.lastName,
      data.role,
      data.clinicId,
      data.phone,
    );
    return this.commandBus.execute(command);
  }

  @MessagePattern('auth.login')
  async login(@Payload() data: LoginInput): Promise<AuthResponse> {
    const command = new LoginUserCommand(data.email, data.password);
    return this.commandBus.execute(command);
  }

  @MessagePattern('auth.refresh')
  async refreshToken(@Payload() data: { refreshToken: string }): Promise<AuthResponse> {
    const command = new RefreshTokenCommand(data.refreshToken);
    return this.commandBus.execute(command);
  }

  @MessagePattern('auth.profile')
  async getUserProfile(@Payload() data: { userId: string }): Promise<UserProfile> {
    const query = new GetUserProfileQuery(data.userId);
    return this.queryBus.execute(query);
  }

  @MessagePattern('auth.validate')
  async validateToken(@Payload() data: { token: string }): Promise<UserProfile | null> {
    // This would typically use a separate validation service
    // For now, we'll implement basic token validation
    try {
      const payload = JSON.parse(Buffer.from(data.token.split('.')[1], 'base64').toString());
      const query = new GetUserProfileQuery(payload.sub);
      return this.queryBus.execute(query);
    } catch (error) {
      return null;
    }
  }
}
