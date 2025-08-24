import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { RegisterClinicCommand } from '../application/commands/register-clinic.command';
import { UpdateClinicCommand } from '../application/commands/update-clinic.command';
import { GetClinicQuery, GetClinicsQuery } from '../application/queries/get-clinic.query';

@Controller()
export class ClinicController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @MessagePattern('clinic.register')
  async registerClinic(@Payload() data: any) {
    const command = new RegisterClinicCommand(
      data.name,
      data.address,
      data.contact,
      data.description,
      data.services,
      data.specializations,
      data.capacity,
      data.operatingHours,
    );
    return this.commandBus.execute(command);
  }

  @MessagePattern('clinic.update')
  async updateClinic(@Payload() data: any) {
    const command = new UpdateClinicCommand(
      data.id,
      data.name,
      data.description,
      data.address,
      data.contact,
      data.services,
      data.specializations,
      data.capacity,
      data.operatingHours,
    );
    return this.commandBus.execute(command);
  }

  @MessagePattern('clinic.get')
  async getClinic(@Payload() data: { id: string }) {
    const query = new GetClinicQuery(data.id);
    return this.queryBus.execute(query);
  }

  @MessagePattern('clinic.getAll')
  async getClinics(@Payload() data: any) {
    const query = new GetClinicsQuery(
      data.status,
      data.limit,
      data.offset,
    );
    return this.queryBus.execute(query);
  }
}
