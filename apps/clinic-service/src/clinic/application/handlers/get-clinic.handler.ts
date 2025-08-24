import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { GetClinicQuery, GetClinicsQuery } from '../queries/get-clinic.query';
import { ClinicRepository } from '../../domain/clinic.repository';
import { Clinic } from '../../domain/clinic.entity';

@QueryHandler(GetClinicQuery)
export class GetClinicHandler implements IQueryHandler<GetClinicQuery> {
  constructor(
    @Inject('ClinicRepository')
    private readonly clinicRepository: ClinicRepository,
  ) {}

  async execute(query: GetClinicQuery): Promise<Clinic> {
    const clinic = await this.clinicRepository.findById(query.id);
    if (!clinic) {
      throw new NotFoundException(`Clinic with ID "${query.id}" not found`);
    }
    return clinic;
  }
}

@QueryHandler(GetClinicsQuery)
export class GetClinicsHandler implements IQueryHandler<GetClinicsQuery> {
  constructor(
    @Inject('ClinicRepository')
    private readonly clinicRepository: ClinicRepository,
  ) {}

  async execute(query: GetClinicsQuery): Promise<Clinic[]> {
    if (query.status) {
      return this.clinicRepository.findByStatus(query.status);
    }
    return this.clinicRepository.findAll();
  }
}
