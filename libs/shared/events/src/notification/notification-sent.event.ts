import { DomainEvent } from '@aesthetic-clinic-crm/shared/domain';
import { NotificationChannel } from '@aesthetic-clinic-crm/shared/domain';

export class NotificationSentEvent extends DomainEvent {
  constructor(
    public readonly notificationId: string,
    public readonly recipientId: string,
    public readonly channel: NotificationChannel,
    public readonly subject: string,
    public readonly content: string,
    public readonly sentAt: Date,
    public readonly status: 'SENT' | 'FAILED' | 'DELIVERED'
  ) {
    super();
  }

  getAggregateId(): string {
    return this.notificationId;
  }
}
