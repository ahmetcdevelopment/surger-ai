import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventStore } from './event-store.entity';
import { DomainEvent } from '@aesthetic-clinic-crm/shared/domain';

export interface StoredEvent {
  id: string;
  aggregateId: string;
  aggregateType: string;
  eventType: string;
  eventData: any;
  eventMetadata: any;
  version: number;
  createdAt: Date;
}

@Injectable()
export class EventStoreService {
  constructor(
    @InjectRepository(EventStore)
    private readonly eventRepository: Repository<EventStore>,
  ) {}

  async saveEvent(
    aggregateId: string,
    aggregateType: string,
    event: DomainEvent,
    expectedVersion: number,
    metadata: any = {}
  ): Promise<void> {
    const storedEvent = new EventStore();
    storedEvent.aggregateId = aggregateId;
    storedEvent.aggregateType = aggregateType;
    storedEvent.eventType = event.constructor.name;
    storedEvent.eventData = event;
    storedEvent.eventMetadata = {
      ...metadata,
      eventId: event.eventId,
      occurredOn: event.occurredOn,
    };
    storedEvent.version = expectedVersion + 1;

    await this.eventRepository.save(storedEvent);
  }

  async getEvents(aggregateId: string, fromVersion?: number): Promise<StoredEvent[]> {
    const query = this.eventRepository
      .createQueryBuilder('event')
      .where('event.aggregateId = :aggregateId', { aggregateId })
      .orderBy('event.version', 'ASC');

    if (fromVersion !== undefined) {
      query.andWhere('event.version > :fromVersion', { fromVersion });
    }

    return query.getMany();
  }

  async getEventsByType(eventType: string, limit?: number): Promise<StoredEvent[]> {
    const query = this.eventRepository
      .createQueryBuilder('event')
      .where('event.eventType = :eventType', { eventType })
      .orderBy('event.createdAt', 'DESC');

    if (limit) {
      query.limit(limit);
    }

    return query.getMany();
  }

  async getLatestVersion(aggregateId: string): Promise<number> {
    const result = await this.eventRepository
      .createQueryBuilder('event')
      .select('MAX(event.version)', 'version')
      .where('event.aggregateId = :aggregateId', { aggregateId })
      .getRawOne();

    return result?.version || 0;
  }

  async getAllEventsByAggregateType(aggregateType: string): Promise<StoredEvent[]> {
    return this.eventRepository.find({
      where: { aggregateType },
      order: { createdAt: 'ASC' },
    });
  }
}
