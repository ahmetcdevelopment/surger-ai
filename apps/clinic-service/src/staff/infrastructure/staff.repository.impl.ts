import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Staff, StaffRole, StaffStatus } from '../domain/staff.entity';
import { StaffRepository } from '../domain/staff.repository';

@Injectable()
export class StaffRepositoryImpl implements StaffRepository {
  constructor(
    @InjectRepository(Staff)
    private readonly repository: Repository<Staff>,
  ) {}

  async findById(id: string): Promise<Staff | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['clinic'],
    });
  }

  async findByEmail(email: string): Promise<Staff | null> {
    return this.repository.findOne({
      where: { email },
      relations: ['clinic'],
    });
  }

  async findByClinicId(clinicId: string): Promise<Staff[]> {
    return this.repository.find({
      where: { clinicId },
      relations: ['clinic'],
    });
  }

  async findByRole(role: StaffRole): Promise<Staff[]> {
    return this.repository.find({
      where: { role },
      relations: ['clinic'],
    });
  }

  async findByStatus(status: StaffStatus): Promise<Staff[]> {
    return this.repository.find({
      where: { status },
      relations: ['clinic'],
    });
  }

  async findByClinicAndRole(clinicId: string, role: StaffRole): Promise<Staff[]> {
    return this.repository.find({
      where: { clinicId, role },
      relations: ['clinic'],
    });
  }

  async findAll(): Promise<Staff[]> {
    return this.repository.find({
      relations: ['clinic'],
    });
  }

  async save(staff: Staff): Promise<Staff> {
    return this.repository.save(staff);
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
