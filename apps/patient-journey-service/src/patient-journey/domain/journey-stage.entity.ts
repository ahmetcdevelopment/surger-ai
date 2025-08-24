import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { PatientJourney } from './patient-journey.entity';

export enum StageStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  SKIPPED = 'SKIPPED'
}

@Entity('journey_stages')
export class JourneyStage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  journeyId: string;

  @Column()
  name: string;

  @Column()
  description: string;

  @Column({
    type: 'enum',
    enum: StageStatus,
    default: StageStatus.PENDING,
  })
  status: StageStatus;

  @Column()
  order: number;

  @Column('jsonb', { default: {} })
  data: Record<string, any>;

  @Column({ nullable: true })
  completedAt?: Date;

  @Column({ nullable: true })
  notes?: string;

  @ManyToOne(() => PatientJourney, journey => journey.stages)
  @JoinColumn({ name: 'journeyId' })
  journey: PatientJourney;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  constructor(
    journeyId: string,
    name: string,
    description: string,
    order: number
  ) {
    this.journeyId = journeyId;
    this.name = name;
    this.description = description;
    this.order = order;
    this.status = StageStatus.PENDING;
    this.data = {};
  }

  public startStage(): void {
    if (this.status === StageStatus.PENDING) {
      this.status = StageStatus.IN_PROGRESS;
      this.updatedAt = new Date();
    }
  }

  public complete(data: Record<string, any> = {}, notes?: string): void {
    this.status = StageStatus.COMPLETED;
    this.completedAt = new Date();
    this.data = { ...this.data, ...data };
    if (notes) {
      this.notes = notes;
    }
    this.updatedAt = new Date();
  }

  public skip(reason?: string): void {
    this.status = StageStatus.SKIPPED;
    if (reason) {
      this.notes = reason;
    }
    this.updatedAt = new Date();
  }

  public updateData(key: string, value: any): void {
    this.data[key] = value;
    this.updatedAt = new Date();
  }

  public isCompleted(): boolean {
    return this.status === StageStatus.COMPLETED;
  }

  public isPending(): boolean {
    return this.status === StageStatus.PENDING;
  }

  public isInProgress(): boolean {
    return this.status === StageStatus.IN_PROGRESS;
  }

  public isSkipped(): boolean {
    return this.status === StageStatus.SKIPPED;
  }
}
