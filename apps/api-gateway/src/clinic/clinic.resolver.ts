import { Resolver, Query, Mutation, Args, Context } from '@nestjs/graphql';
import { Inject, UseGuards } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { ClinicService } from './clinic.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@aesthetic-clinic-crm/shared/domain';
import { Clinic, CreateClinicInput } from '../graphql/graphql';

@Resolver('Clinic')
export class ClinicResolver {
  constructor(
    @Inject('CLINIC_SERVICE') private readonly clinicClient: ClientKafka,
    private readonly clinicService: ClinicService,
  ) {}

  @Query('clinics')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async clinics(): Promise<Clinic[]> {
    return this.clinicService.getClinics();
  }

  @Query('clinic')
  @UseGuards(JwtAuthGuard)
  async clinic(@Args('id') id: string): Promise<Clinic> {
    return this.clinicService.getClinic(id);
  }

  @Mutation('createClinic')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async createClinic(
    @Args('input') input: CreateClinicInput,
    @Context() context: any,
  ): Promise<Clinic> {
    const ownerId = context.req.user?.id;
    return this.clinicService.createClinic(input, ownerId);
  }

  @Mutation('assignStaff')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async assignStaff(
    @Args('clinicId') clinicId: string,
    @Args('staffId') staffId: string,
    @Args('role') role: UserRole,
    @Context() context: any,
  ): Promise<Clinic> {
    const assignedBy = context.req.user?.id;
    return this.clinicService.assignStaff(clinicId, staffId, role, assignedBy);
  }
}
