import { DomainEvent } from '@aesthetic-clinic-crm/shared/domain';
import { UserRole } from '@aesthetic-clinic-crm/shared/domain';

export class UserRegisteredEvent extends DomainEvent {
  constructor(
    public readonly userId: string,
    public readonly email: string,
    public readonly role: UserRole,
    public readonly clinicId?: string
  ) {
    super();
  }

  getAggregateId(): string {
    return this.userId;
  }
}
