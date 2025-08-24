import { Injectable, Inject } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { 
  Appointment, 
  ScheduleAppointmentInput, 
  PaginatedAppointments,
  AppointmentStatus 
} from '../graphql/graphql';

@Injectable()
export class AppointmentService {
  constructor(
    @Inject('APPOINTMENT_SERVICE') private readonly appointmentClient: ClientKafka,
  ) {}

  async getAppointments(page: number, limit: number): Promise<PaginatedAppointments> {
    return firstValueFrom(
      this.appointmentClient.send('appointment.list', { page, limit })
    );
  }

  async getAppointment(id: string): Promise<Appointment> {
    return firstValueFrom(
      this.appointmentClient.send('appointment.get', { id })
    );
  }

  async getUserAppointments(userId: string): Promise<Appointment[]> {
    return firstValueFrom(
      this.appointmentClient.send('appointment.user', { userId })
    );
  }

  async scheduleAppointment(input: ScheduleAppointmentInput, scheduledBy: string): Promise<Appointment> {
    return firstValueFrom(
      this.appointmentClient.send('appointment.schedule', { ...input, scheduledBy })
    );
  }

  async updateAppointmentStatus(id: string, status: AppointmentStatus): Promise<Appointment> {
    return firstValueFrom(
      this.appointmentClient.send('appointment.updateStatus', { id, status })
    );
  }

  async rescheduleAppointment(id: string, newDateTime: Date, userId: string): Promise<Appointment> {
    return firstValueFrom(
      this.appointmentClient.send('appointment.reschedule', { id, newDateTime, userId })
    );
  }

  subscribeToAppointmentUpdates(patientId?: string) {
    return this.appointmentClient.emit('appointment.subscribe', { patientId });
  }
}
