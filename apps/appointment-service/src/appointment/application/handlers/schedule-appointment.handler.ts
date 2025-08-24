import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Injectable, ConflictException, Inject } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { ScheduleAppointmentCommand } from '../commands/schedule-appointment.command';
import { Appointment } from '../../domain/appointment.entity';
import { AppointmentRepository } from '../../domain/appointment.repository';

@CommandHandler(ScheduleAppointmentCommand)
@Injectable()
export class ScheduleAppointmentHandler implements ICommandHandler<ScheduleAppointmentCommand> {
  constructor(
    @Inject('APPOINTMENT_REPOSITORY')
    private readonly appointmentRepository: AppointmentRepository,
    private readonly eventBus: EventBus,
    @Inject('EVENT_BUS')
    private readonly eventClient: ClientKafka,
  ) {}

  async execute(command: ScheduleAppointmentCommand): Promise<Appointment> {
    const {
      patientId,
      doctorId,
      clinicId,
      treatmentType,
      scheduledAt,
      duration,
      scheduledBy,
      notes
    } = command;

    // Check for scheduling conflicts
    const conflicts = await this.appointmentRepository.findConflicting(
      doctorId,
      scheduledAt,
      duration
    );

    if (conflicts.length > 0) {
      throw new ConflictException('Doctor is not available at the requested time');
    }

    // Create appointment
    const appointment = new Appointment(
      patientId,
      doctorId,
      clinicId,
      treatmentType,
      scheduledAt,
      duration,
      scheduledBy,
      notes
    );

    // Save appointment
    const savedAppointment = await this.appointmentRepository.save(appointment);

    // Publish domain events
    savedAppointment.markEventsForDispatch();
    for (const event of savedAppointment.domainEvents) {
      this.eventBus.publish(event);
      // Also publish to Kafka for inter-service communication
      this.eventClient.emit('appointment.scheduled', event);
    }
    savedAppointment.clearEvents();

    return savedAppointment;
  }
}
