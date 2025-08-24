import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ScheduleAppointmentCommand } from '../application/commands/schedule-appointment.command';
import { UpdateAppointmentStatusCommand } from '../application/commands/update-appointment-status.command';
import { GetAppointmentQuery } from '../application/queries/get-appointment.query';
import { GetAppointmentsQuery } from '../application/queries/get-appointments.query';

@Controller()
export class AppointmentController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @MessagePattern('appointment.schedule')
  async scheduleAppointment(@Payload() data: any) {
    const command = new ScheduleAppointmentCommand(
      data.patientId,
      data.doctorId,
      data.clinicId,
      data.treatmentType,
      new Date(data.scheduledAt),
      data.duration,
      data.scheduledBy,
      data.notes,
    );
    return this.commandBus.execute(command);
  }

  @MessagePattern('appointment.updateStatus')
  async updateAppointmentStatus(@Payload() data: any) {
    const command = new UpdateAppointmentStatusCommand(
      data.id,
      data.status,
      data.updatedBy,
    );
    return this.commandBus.execute(command);
  }

  @MessagePattern('appointment.reschedule')
  async rescheduleAppointment(@Payload() data: any) {
    // This could be implemented as a separate command or handled within update status
    const command = new UpdateAppointmentStatusCommand(
      data.id,
      'RESCHEDULED',
      data.userId,
    );
    return this.commandBus.execute(command);
  }

  @MessagePattern('appointment.get')
  async getAppointment(@Payload() data: { id: string }) {
    const query = new GetAppointmentQuery(data.id);
    return this.queryBus.execute(query);
  }

  @MessagePattern('appointment.list')
  async getAppointments(@Payload() data: any) {
    const query = new GetAppointmentsQuery(
      data.page || 1,
      data.limit || 10,
      data.patientId,
      data.doctorId,
      data.clinicId,
    );
    return this.queryBus.execute(query);
  }

  @MessagePattern('appointment.user')
  async getUserAppointments(@Payload() data: { userId: string }) {
    const query = new GetAppointmentsQuery(1, 100, data.userId);
    const result = await this.queryBus.execute(query);
    return result.data;
  }
}
