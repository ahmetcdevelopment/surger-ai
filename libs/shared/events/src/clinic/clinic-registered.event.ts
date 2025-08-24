import { DomainEvent } from '@aesthetic-clinic-crm/shared/domain';

export class ClinicRegisteredEvent extends DomainEvent {
  constructor(
    public readonly clinicId: string,
    public readonly name: string,
    public readonly address: string,
    public readonly phone: string,
    public readonly email: string,
    public readonly ownerId: string
  ) {
    super();
  }

  getAggregateId(): string {
    return this.clinicId;
  }
}
