import { DomainEvent } from '@aesthetic-clinic-crm/shared/domain';
import { UserRole } from '@aesthetic-clinic-crm/shared/domain';

export class StaffAssignedEvent extends DomainEvent {
  constructor(
    public readonly clinicId: string,
    public readonly staffId: string,
    public readonly role: UserRole,
    public readonly assignedBy: string,
    public readonly specializations?: string[]
  ) {
    super();
  }

  getAggregateId(): string {
    return this.clinicId;
  }
}
