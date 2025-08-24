import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, Index } from 'typeorm';

@Entity('events', { schema: 'event_store' })
@Index(['aggregateId', 'version'], { unique: true })
export class EventStore {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  aggregateId: string;

  @Column()
  @Index()
  aggregateType: string;

  @Column()
  eventType: string;

  @Column('jsonb')
  eventData: any;

  @Column('jsonb', { default: {} })
  eventMetadata: any;

  @Column()
  version: number;

  @CreateDateColumn()
  @Index()
  createdAt: Date;
}
