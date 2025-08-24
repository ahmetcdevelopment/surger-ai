import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { GetStaffQuery, GetStaffByClinicQuery, GetAllStaffQuery } from '../queries/get-staff.query';
import { StaffRepository } from '../../domain/staff.repository';
import { Staff } from '../../domain/staff.entity';

@QueryHandler(GetStaffQuery)
export class GetStaffHandler implements IQueryHandler<GetStaffQuery> {
  constructor(
    @Inject('StaffRepository')
    private readonly staffRepository: StaffRepository,
  ) {}

  async execute(query: GetStaffQuery): Promise<Staff> {
    const staff = await this.staffRepository.findById(query.id);
    if (!staff) {
      throw new NotFoundException(`Staff member with ID "${query.id}" not found`);
    }
    return staff;
  }
}

@QueryHandler(GetStaffByClinicQuery)
export class GetStaffByClinicHandler implements IQueryHandler<GetStaffByClinicQuery> {
  constructor(
    @Inject('StaffRepository')
    private readonly staffRepository: StaffRepository,
  ) {}

  async execute(query: GetStaffByClinicQuery): Promise<Staff[]> {
    const { clinicId, role, status } = query;
    
    if (role) {
      return this.staffRepository.findByClinicAndRole(clinicId, role);
    }
    
    let staff = await this.staffRepository.findByClinicId(clinicId);
    
    if (status) {
      staff = staff.filter(s => s.status === status);
    }
    
    return staff;
  }
}

@QueryHandler(GetAllStaffQuery)
export class GetAllStaffHandler implements IQueryHandler<GetAllStaffQuery> {
  constructor(
    @Inject('StaffRepository')
    private readonly staffRepository: StaffRepository,
  ) {}

  async execute(query: GetAllStaffQuery): Promise<Staff[]> {
    const { role, status } = query;
    
    if (role) {
      return this.staffRepository.findByRole(role);
    }
    
    if (status) {
      return this.staffRepository.findByStatus(status);
    }
    
    return this.staffRepository.findAll();
  }
}
