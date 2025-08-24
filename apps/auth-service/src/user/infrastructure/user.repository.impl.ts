import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../domain/user.entity';
import { UserRepository } from '../domain/user.repository';

@Injectable()
export class UserRepositoryImpl implements UserRepository {
  constructor(
    @InjectRepository(User)
    private readonly ormRepository: Repository<User>,
  ) {}

  async findById(id: string): Promise<User | null> {
    return this.ormRepository.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.ormRepository.findOne({ where: { email } });
  }

  async findByRefreshToken(refreshToken: string): Promise<User | null> {
    return this.ormRepository.findOne({ where: { refreshToken } });
  }

  async findByClinicId(clinicId: string): Promise<User[]> {
    return this.ormRepository.find({ where: { clinicId } });
  }

  async findByRole(role: string): Promise<User[]> {
    return this.ormRepository.find({ where: { role } });
  }

  async save(user: User): Promise<User> {
    return this.ormRepository.save(user);
  }

  async delete(id: string): Promise<void> {
    await this.ormRepository.delete(id);
  }
}
