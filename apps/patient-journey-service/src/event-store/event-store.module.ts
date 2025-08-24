import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventStore } from './event-store.entity';
import { EventStoreService } from './event-store.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([EventStore], 'event_store'),
  ],
  providers: [EventStoreService],
  exports: [EventStoreService],
})
export class EventStoreModule {}
