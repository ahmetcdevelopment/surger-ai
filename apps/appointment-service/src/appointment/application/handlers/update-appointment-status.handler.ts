import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { UpdateAppointmentStatusCommand } from '../commands/update-appointment-status.command';
import { Appointment } from '../../domain/appointment.entity';
import { AppointmentRepository } from '../../domain/appointment.repository';

@CommandHandler(UpdateAppointmentStatusCommand)
@Injectable()
export class UpdateAppointmentStatusHandler implements ICommandHandler<UpdateAppointmentStatusCommand> {
  constructor(
    @Inject('APPOINTMENT_REPOSITORY')
    private readonly appointmentRepository: AppointmentRepository,
    private readonly eventBus: EventBus,
    @Inject('EVENT_BUS')
    private readonly eventClient: ClientKafka,
  ) {}

  async execute(command: UpdateAppointmentStatusCommand): Promise<Appointment> {
    const { appointmentId, status } = command;

    // Find appointment
    const appointment = await this.appointmentRepository.findById(appointmentId);
    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    // Update status
    appointment.updateStatus(status);

    // Save appointment
    const savedAppointment = await this.appointmentRepository.save(appointment);

    // Publish domain events
    savedAppointment.markEventsForDispatch();
    for (const event of savedAppointment.domainEvents) {
      this.eventBus.publish(event);
      // Also publish to Kafka for inter-service communication
      this.eventClient.emit('appointment.statusUpdated', event);
    }
    savedAppointment.clearEvents();

    return savedAppointment;
  }
}
