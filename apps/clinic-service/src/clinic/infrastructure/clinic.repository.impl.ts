import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Clinic } from '../domain/clinic.entity';
import { ClinicRepository } from '../domain/clinic.repository';

@Injectable()
export class ClinicRepositoryImpl implements ClinicRepository {
  constructor(
    @InjectRepository(Clinic)
    private readonly repository: Repository<Clinic>,
  ) {}

  async findById(id: string): Promise<Clinic | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['staff'],
    });
  }

  async findByName(name: string): Promise<Clinic | null> {
    return this.repository.findOne({
      where: { name },
      relations: ['staff'],
    });
  }

  async findAll(): Promise<Clinic[]> {
    return this.repository.find({
      relations: ['staff'],
    });
  }

  async findByStatus(status: string): Promise<Clinic[]> {
    return this.repository.find({
      where: { status: status as any },
      relations: ['staff'],
    });
  }

  async save(clinic: Clinic): Promise<Clinic> {
    return this.repository.save(clinic);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
