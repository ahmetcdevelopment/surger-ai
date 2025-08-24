import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import { RefreshTokenCommand } from '../commands/refresh-token.command';
import { UserRepository } from '../../../user/domain/user.repository';
import { AuthResponse } from '../dtos/auth-response.dto';
import { TokenService } from '../services/token.service';

@CommandHandler(RefreshTokenCommand)
@Injectable()
export class RefreshTokenHandler implements ICommandHandler<RefreshTokenCommand> {
  constructor(
    @Inject('USER_REPOSITORY')
    private readonly userRepository: UserRepository,
    private readonly tokenService: TokenService,
  ) {}

  async execute(command: RefreshTokenCommand): Promise<AuthResponse> {
    const { refreshToken } = command;

    // Find user by refresh token
    const user = await this.userRepository.findByRefreshToken(refreshToken);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Verify refresh token
    const isTokenValid = await this.tokenService.verifyRefreshToken(refreshToken);
    if (!isTokenValid) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Generate new tokens
    const tokens = await this.tokenService.generateTokens(user);

    // Update user with new refresh token
    user.updateRefreshToken(tokens.refreshToken);
    await this.userRepository.save(user);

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
