import { Resolver, Mutation, Query, Args, Context } from '@nestjs/graphql';
import { Inject, UseGuards } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RegisterUserInput, LoginInput, AuthResponse, User } from '../graphql/graphql';

@Resolver('Auth')
export class AuthResolver {
  constructor(
    @Inject('AUTH_SERVICE') private readonly authClient: ClientKafka,
    private readonly authService: AuthService,
  ) {}

  @Mutation('register')
  async register(@Args('input') input: RegisterUserInput): Promise<AuthResponse> {
    return this.authService.register(input);
  }

  @Mutation('login')
  async login(@Args('input') input: LoginInput): Promise<AuthResponse> {
    return this.authService.login(input);
  }

  @Mutation('refreshToken')
  async refreshToken(@Args('refreshToken') refreshToken: string): Promise<AuthResponse> {
    return this.authService.refreshToken(refreshToken);
  }

  @Query('me')
  @UseGuards(JwtAuthGuard)
  async me(@Context() context: any): Promise<User> {
    const userId = context.req.user?.id;
    return this.authService.getUserProfile(userId);
  }
}
