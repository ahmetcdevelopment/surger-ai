import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { Inject, ConflictException } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { RegisterClinicCommand } from '../commands/register-clinic.command';
import { Clinic } from '../../domain/clinic.entity';
import { ClinicRepository } from '../../domain/clinic.repository';

@CommandHandler(RegisterClinicCommand)
export class RegisterClinicHandler implements ICommandHandler<RegisterClinicCommand> {
  constructor(
    @Inject('ClinicRepository')
    private readonly clinicRepository: ClinicRepository,
    private readonly publisher: EventPublisher,
    @Inject('KAFKA_CLIENT')
    private readonly kafkaClient: ClientKafka,
  ) {}

  async execute(command: RegisterClinicCommand): Promise<{ id: string; name: string }> {
    const {
      name,
      address,
      contact,
      description,
      services,
      specializations,
      capacity,
      operatingHours,
    } = command;

    // Check if clinic with same name already exists
    const existingClinic = await this.clinicRepository.findByName(name);
    if (existingClinic) {
      throw new ConflictException(`Clinic with name "${name}" already exists`);
    }

    // Create new clinic
    const clinic = Clinic.create(
      name,
      address,
      contact,
      description,
      services,
      specializations,
      capacity,
      operatingHours,
    );

    // Save clinic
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
