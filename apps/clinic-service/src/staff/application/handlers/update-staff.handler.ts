import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { UpdateStaffCommand } from '../commands/update-staff.command';
import { StaffRepository } from '../../domain/staff.repository';

@CommandHandler(UpdateStaffCommand)
export class UpdateStaffHandler implements ICommandHandler<UpdateStaffCommand> {
  constructor(
    @Inject('StaffRepository')
    private readonly staffRepository: StaffRepository,
    private readonly publisher: EventPublisher,
    @Inject('KAFKA_CLIENT')
    private readonly kafkaClient: ClientKafka,
  ) {}

  async execute(command: UpdateStaffCommand): Promise<{ id: string; fullName: string }> {
    const {
      id,
      firstName,
      lastName,
      email,
      phone,
      specializations,
      certifications,
      hourlyRate,
      schedule,
    } = command;

    // Find existing staff member
    const staff = await this.staffRepository.findById(id);
    if (!staff) {
      throw new NotFoundException(`Staff member with ID "${id}" not found`);
    }

    // Update staff information
    staff.updateInfo(
      firstName,
      lastName,
      email,
      phone,
      specializations,
      certifications,
      hourlyRate,
      schedule,
    );

    // Save updated staff
    const savedStaff = await this.staffRepository.save(staff);

    // Publish domain events
    const staffAggregate = this.publisher.mergeObjectContext(savedStaff);
    staffAggregate.commit();

    return {
      id: savedStaff.id,
      fullName: savedStaff.fullName,
    };
  }
}
