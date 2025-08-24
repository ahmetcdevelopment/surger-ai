import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Injectable, Inject } from '@nestjs/common';
import { GetAppointmentsQuery } from '../queries/get-appointments.query';
import { Appointment } from '../../domain/appointment.entity';
import { AppointmentRepository } from '../../domain/appointment.repository';

@QueryHandler(GetAppointmentsQuery)
@Injectable()
export class GetAppointmentsHandler implements IQueryHandler<GetAppointmentsQuery> {
  constructor(
    @Inject('APPOINTMENT_REPOSITORY')
    private readonly appointmentRepository: AppointmentRepository,
  ) {}

  async execute(query: GetAppointmentsQuery): Promise<{ data: Appointment[]; total: number; page: number; limit: number; totalPages: number }> {
    const { page, limit, patientId, doctorId, clinicId } = query;

    let appointments: Appointment[];
    let total: number;

    if (patientId) {
      appointments = await this.appointmentRepository.findByPatientId(patientId);
      total = appointments.length;
      // Apply pagination
      appointments = appointments.slice((page - 1) * limit, page * limit);
    } else if (doctorId) {
      appointments = await this.appointmentRepository.findByDoctorId(doctorId);
      total = appointments.length;
      appointments = appointments.slice((page - 1) * limit, page * limit);
    } else if (clinicId) {
      appointments = await this.appointmentRepository.findByClinicId(clinicId);
      total = appointments.length;
      appointments = appointments.slice((page - 1) * limit, page * limit);
    } else {
      const result = await this.appointmentRepository.findPaginated(page, limit);
      appointments = result.data;
      total = result.total;
    }

    const totalPages = Math.ceil(total / limit);

    return {
      data: appointments,
      total,
      page,
      limit,
      totalPages,
    };
  }
}
