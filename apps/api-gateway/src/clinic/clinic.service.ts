import { Injectable, Inject } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { Clinic, CreateClinicInput } from '../graphql/graphql';
import { UserRole } from '@aesthetic-clinic-crm/shared/domain';

@Injectable()
export class ClinicService {
  constructor(
    @Inject('CLINIC_SERVICE') private readonly clinicClient: ClientKafka,
  ) {}

  async getClinics(): Promise<Clinic[]> {
    return firstValueFrom(
      this.clinicClient.send('clinic.list', {})
    );
  }

  async getClinic(id: string): Promise<Clinic> {
    return firstValueFrom(
      this.clinicClient.send('clinic.get', { id })
    );
  }

  async createClinic(input: CreateClinicInput, ownerId: string): Promise<Clinic> {
    return firstValueFrom(
      this.clinicClient.send('clinic.create', { ...input, ownerId })
    );
  }

  async assignStaff(clinicId: string, staffId: string, role: UserRole, assignedBy: string): Promise<Clinic> {
    return firstValueFrom(
      this.clinicClient.send('clinic.assignStaff', { clinicId, staffId, role, assignedBy })
    );
  }
}
