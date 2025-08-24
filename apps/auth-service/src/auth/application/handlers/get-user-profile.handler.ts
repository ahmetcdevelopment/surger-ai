import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { GetUserProfileQuery } from '../queries/get-user-profile.query';
import { UserRepository } from '../../../user/domain/user.repository';
import { UserProfile } from '../dtos/auth-response.dto';

@QueryHandler(GetUserProfileQuery)
@Injectable()
export class GetUserProfileHandler implements IQueryHandler<GetUserProfileQuery> {
  constructor(
    @Inject('USER_REPOSITORY')
    private readonly userRepository: UserRepository,
  ) {}

  async execute(query: GetUserProfileQuery): Promise<UserProfile> {
    const { userId } = query;

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      clinicId: user.clinicId,
      phone: user.phone,
      isActive: user.isActive,
      createdAt: user.createdAt,
    };
  }
}
