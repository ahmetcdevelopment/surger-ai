import { Injectable, Inject } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { RegisterUserInput, LoginInput, AuthResponse, User } from '../graphql/graphql';

@Injectable()
export class AuthService {
  constructor(
    @Inject('AUTH_SERVICE') private readonly authClient: ClientKafka,
  ) {}

  async register(input: RegisterUserInput): Promise<AuthResponse> {
    return firstValueFrom(
      this.authClient.send('auth.register', input)
    );
  }

  async login(input: LoginInput): Promise<AuthResponse> {
    return firstValueFrom(
      this.authClient.send('auth.login', input)
    );
  }

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    return firstValueFrom(
      this.authClient.send('auth.refresh', { refreshToken })
    );
  }

  async getUserProfile(userId: string): Promise<User> {
    return firstValueFrom(
      this.authClient.send('auth.profile', { userId })
    );
  }

  async validateToken(token: string): Promise<User | null> {
    try {
      return await firstValueFrom(
        this.authClient.send('auth.validate', { token })
      );
    } catch (error) {
      return null;
    }
  }
}
