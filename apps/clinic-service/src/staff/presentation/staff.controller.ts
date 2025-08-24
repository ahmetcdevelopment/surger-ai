import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { AssignStaffCommand } from '../application/commands/assign-staff.command';
import { UpdateStaffCommand } from '../application/commands/update-staff.command';
import { GetStaffQuery, GetStaffByClinicQuery, GetAllStaffQuery } from '../application/queries/get-staff.query';

@Controller()
export class StaffController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @MessagePattern('staff.assign')
  async assignStaff(@Payload() data: any) {
    const command = new AssignStaffCommand(
      data.firstName,
      data.lastName,
      data.email,
      data.phone,
      data.role,
      data.clinicId,
      data.specializations,
      data.certifications,
      data.hireDate,
      data.hourlyRate,
      data.schedule,
    );
    return this.commandBus.execute(command);
  }

  @MessagePattern('staff.update')
  async updateStaff(@Payload() data: any) {
    const command = new UpdateStaffCommand(
      data.id,
      data.firstName,
      data.lastName,
      data.email,
      data.phone,
      data.specializations,
      data.certifications,
      data.hourlyRate,
      data.schedule,
    );
    return this.commandBus.execute(command);
  }

  @MessagePattern('staff.get')
  async getStaff(@Payload() data: { id: string }) {
    const query = new GetStaffQuery(data.id);
    return this.queryBus.execute(query);
  }

  @MessagePattern('staff.getByClinic')
  async getStaffByClinic(@Payload() data: any) {
    const query = new GetStaffByClinicQuery(
      data.clinicId,
      data.role,
      data.status,
    );
    return this.queryBus.execute(query);
  }

  @MessagePattern('staff.getAll')
  async getAllStaff(@Payload() data: any) {
    const query = new GetAllStaffQuery(
      data.role,
      data.status,
      data.limit,
      data.offset,
    );
    return this.queryBus.execute(query);
  }
}
