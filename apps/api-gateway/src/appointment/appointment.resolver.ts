import { Resolver, Query, Mutation, Args, Context, Subscription } from '@nestjs/graphql';
import { Inject, UseGuards } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { AppointmentService } from './appointment.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@aesthetic-clinic-crm/shared/domain';
import { 
  Appointment, 
  ScheduleAppointmentInput, 
  PaginatedAppointments,
  AppointmentStatus 
} from '../graphql/graphql';

@Resolver('Appointment')
export class AppointmentResolver {
  constructor(
    @Inject('APPOINTMENT_SERVICE') private readonly appointmentClient: ClientKafka,
    private readonly appointmentService: AppointmentService,
  ) {}

  @Query('appointments')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONSULTANT, UserRole.DOCTOR)
  async appointments(
    @Args('page') page: number = 1,
    @Args('limit') limit: number = 10,
  ): Promise<PaginatedAppointments> {
    return this.appointmentService.getAppointments(page, limit);
  }

  @Query('appointment')
  @UseGuards(JwtAuthGuard)
  async appointment(@Args('id') id: string): Promise<Appointment> {
    return this.appointmentService.getAppointment(id);
  }

  @Query('myAppointments')
  @UseGuards(JwtAuthGuard)
  async myAppointments(@Context() context: any): Promise<Appointment[]> {
    const userId = context.req.user?.id;
    return this.appointmentService.getUserAppointments(userId);
  }

  @Mutation('scheduleAppointment')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONSULTANT, UserRole.PATIENT)
  async scheduleAppointment(
    @Args('input') input: ScheduleAppointmentInput,
    @Context() context: any,
  ): Promise<Appointment> {
    const userId = context.req.user?.id;
    return this.appointmentService.scheduleAppointment(input, userId);
  }

  @Mutation('updateAppointmentStatus')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONSULTANT, UserRole.DOCTOR)
  async updateAppointmentStatus(
    @Args('id') id: string,
    @Args('status') status: AppointmentStatus,
  ): Promise<Appointment> {
    return this.appointmentService.updateAppointmentStatus(id, status);
  }

  @Mutation('rescheduleAppointment')
  @UseGuards(JwtAuthGuard)
  async rescheduleAppointment(
    @Args('id') id: string,
    @Args('newDateTime') newDateTime: Date,
    @Context() context: any,
  ): Promise<Appointment> {
    const userId = context.req.user?.id;
    return this.appointmentService.rescheduleAppointment(id, newDateTime, userId);
  }

  @Subscription('appointmentUpdated')
  @UseGuards(JwtAuthGuard)
  appointmentUpdated(@Args('patientId') patientId?: string) {
    return this.appointmentService.subscribeToAppointmentUpdates(patientId);
  }
}
