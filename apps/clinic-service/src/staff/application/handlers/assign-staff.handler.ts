import { CommandHandler, EventPublisher, ICommandHandler } from '@nestjs/cqrs';
import { Inject, ConflictException, NotFoundException } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { AssignStaffCommand } from '../commands/assign-staff.command';
import { Staff } from '../../domain/staff.entity';
import { StaffRepository } from '../../domain/staff.repository';
import { ClinicRepository } from '../../../clinic/domain/clinic.repository';

@CommandHandler(AssignStaffCommand)
export class AssignStaffHandler implements ICommandHandler<AssignStaffCommand> {
  constructor(
    @Inject('StaffRepository')
    private readonly staffRepository: StaffRepository,
    @Inject('ClinicRepository')
    private readonly clinicRepository: ClinicRepository,
    private readonly publisher: EventPublisher,
    @Inject('KAFKA_CLIENT')
    private readonly kafkaClient: ClientKafka,
  ) {}

  async execute(command: AssignStaffCommand): Promise<{ id: string; fullName: string }> {
    const {
      firstName,
      lastName,
      email,
      phone,
      role,
      clinicId,
      specializations,
      certifications,
      hireDate,
      hourlyRate,
      schedule,
    } = command;

    // Check if clinic exists
    const clinic = await this.clinicRepository.findById(clinicId);
    if (!clinic) {
      throw new NotFoundException(`Clinic with ID "${clinicId}" not found`);
    }

    // Check if staff with same email already exists
    const existingStaff = await this.staffRepository.findByEmail(email);
    if (existingStaff) {
      throw new ConflictException(`Staff with email "${email}" already exists`);
    }

    // Create new staff member
    const staff = Staff.create(
      firstName,
      lastName,
      email,
      phone,
      role,
      clinicId,
      specializations,
      certifications,
      hireDate,
      hourlyRate,
      schedule,
    );

    // Save staff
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
