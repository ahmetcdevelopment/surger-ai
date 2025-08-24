import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { UpdateClinicCommand } from '../commands/update-clinic.command';
import { ClinicRepository } from '../../domain/clinic.repository';

@CommandHandler(UpdateClinicCommand)
export class UpdateClinicHandler implements ICommandHandler<UpdateClinicCommand> {
  constructor(
    @Inject('ClinicRepository')
    private readonly clinicRepository: ClinicRepository,
    private readonly publisher: EventPublisher,
    @Inject('KAFKA_CLIENT')
    private readonly kafkaClient: ClientKafka,
  ) {}

  async execute(command: UpdateClinicCommand): Promise<{ id: string; name: string }> {
    const {
      id,
      name,
      description,
      address,
      contact,
      services,
      specializations,
      capacity,
      operatingHours,
    } = command;

    // Find existing clinic
    const clinic = await this.clinicRepository.findById(id);
    if (!clinic) {
      throw new NotFoundException(`Clinic with ID "${id}" not found`);
    }

    // Update clinic information
    clinic.updateInfo(
      name,
      description,
      address,
      contact,
      services,
      specializations,
      capacity,
      operatingHours,
    );

    // Save updated clinic
    const savedClinic = await this.clinicRepository.save(clinic);

    // Publish domain events
    const clinicAggregate = this.publisher.mergeObjectContext(savedClinic);
    clinicAggregate.commit();

    return {
      id: savedClinic.id,
      name: savedClinic.name,
    };
  }
}
