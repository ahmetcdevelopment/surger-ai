import { Repository } from '@aesthetic-clinic-crm/shared/domain';
import { User } from './user.entity';

export interface UserRepository extends Repository<User, string> {
  findByEmail(email: string): Promise<User | null>;
  findByRefreshToken(refreshToken: string): Promise<User | null>;
  findByClinicId(clinicId: string): Promise<User[]>;
  findByRole(role: string): Promise<User[]>;
}
