import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { GetAppointmentQuery } from '../queries/get-appointment.query';
import { Appointment } from '../../domain/appointment.entity';
import { AppointmentRepository } from '../../domain/appointment.repository';

@QueryHandler(GetAppointmentQuery)
@Injectable()
export class GetAppointmentHandler implements IQueryHandler<GetAppointmentQuery> {
  constructor(
    @Inject('APPOINTMENT_REPOSITORY')
    private readonly appointmentRepository: AppointmentRepository,
  ) {}

  async execute(query: GetAppointmentQuery): Promise<Appointment> {
    const { appointmentId } = query;

    const appointment = await this.appointmentRepository.findById(appointmentId);
    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    return appointment;
  }
}
