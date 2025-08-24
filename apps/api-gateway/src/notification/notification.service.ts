import { Injectable, Inject } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { Notification, SendNotificationInput } from '../graphql/graphql';

@Injectable()
export class NotificationService {
  constructor(
    @Inject('NOTIFICATION_SERVICE') private readonly notificationClient: ClientKafka,
  ) {}

  async getUserNotifications(userId: string): Promise<Notification[]> {
    return firstValueFrom(
      this.notificationClient.send('notification.user', { userId })
    );
  }

  async sendNotification(input: SendNotificationInput, senderId: string): Promise<Notification> {
    return firstValueFrom(
      this.notificationClient.send('notification.send', { ...input, senderId })
    );
  }

  subscribeToNotifications(userId: string) {
    return this.notificationClient.emit('notification.subscribe', { userId });
  }
}
