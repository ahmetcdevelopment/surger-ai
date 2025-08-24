import { ClinicAddress, ClinicContact, OperatingHours } from '../../domain/clinic.entity';

export class RegisterClinicCommand {
  constructor(
    public readonly name: string,
    public readonly address: ClinicAddress,
    public readonly contact: ClinicContact,
    public readonly description?: string,
    public readonly services: string[] = [],
    public readonly specializations: string[] = [],
    public readonly capacity: number = 0,
    public readonly operatingHours?: OperatingHours,
  ) {}
}
