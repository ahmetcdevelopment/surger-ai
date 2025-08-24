import { ClinicAddress, ClinicContact, OperatingHours } from '../../domain/clinic.entity';

export class UpdateClinicCommand {
  constructor(
    public readonly id: string,
    public readonly name?: string,
    public readonly description?: string,
    public readonly address?: ClinicAddress,
    public readonly contact?: ClinicContact,
    public readonly services?: string[],
    public readonly specializations?: string[],
    public readonly capacity?: number,
    public readonly operatingHours?: OperatingHours,
  ) {}
}
