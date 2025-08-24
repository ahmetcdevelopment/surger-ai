import { Resolver, Query, Mutation, Args, Context, Subscription } from '@nestjs/graphql';
import { Inject, UseGuards } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { NotificationService } from './notification.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@aesthetic-clinic-crm/shared/domain';
import { Notification, SendNotificationInput } from '../graphql/graphql';

@Resolver('Notification')
export class NotificationResolver {
  constructor(
    @Inject('NOTIFICATION_SERVICE') private readonly notificationClient: ClientKafka,
    private readonly notificationService: NotificationService,
  ) {}

  @Query('myNotifications')
  @UseGuards(JwtAuthGuard)
  async myNotifications(@Context() context: any): Promise<Notification[]> {
    const userId = context.req.user?.id;
    return this.notificationService.getUserNotifications(userId);
  }

  @Mutation('sendNotification')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.CONSULTANT, UserRole.DOCTOR)
  async sendNotification(
    @Args('input') input: SendNotificationInput,
    @Context() context: any,
  ): Promise<Notification> {
    const senderId = context.req.user?.id;
    return this.notificationService.sendNotification(input, senderId);
  }

  @Subscription('notificationReceived')
  @UseGuards(JwtAuthGuard)
  notificationReceived(@Args('userId') userId: string) {
    return this.notificationService.subscribeToNotifications(userId);
  }
}
