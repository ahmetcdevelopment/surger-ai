import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Saga } from './saga.entity';

export enum StepStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  COMPENSATING = 'COMPENSATING',
  COMPENSATED = 'COMPENSATED'
}

@Entity('saga_steps', { schema: 'event_store' })
export class SagaStep {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  sagaId: string;

  @Column()
  stepName: string;

  @Column({
    type: 'enum',
    enum: StepStatus,
    default: StepStatus.PENDING,
  })
  status: StepStatus;

  @Column('jsonb', { nullable: true })
  compensationData?: Record<string, any>;

  @Column('jsonb', { nullable: true })
  stepData?: Record<string, any>;

  @Column({ nullable: true })
  errorMessage?: string;

  @ManyToOne(() => Saga, saga => saga.steps)
  @JoinColumn({ name: 'sagaId' })
  saga: Saga;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  constructor(sagaId: string, stepName: string, compensationData?: Record<string, any>) {
    this.sagaId = sagaId;
    this.stepName = stepName;
    this.compensationData = compensationData;
    this.status = StepStatus.PENDING;
  }

  public start(): void {
    this.status = StepStatus.RUNNING;
  }

  public complete(data?: Record<string, any>): void {
    this.status = StepStatus.COMPLETED;
    if (data) {
      this.stepData = data;
    }
  }

  public fail(error: string): void {
    this.status = StepStatus.FAILED;
    this.errorMessage = error;
  }

  public startCompensation(): void {
    this.status = StepStatus.COMPENSATING;
  }

  public completeCompensation(): void {
    this.status = StepStatus.COMPENSATED;
  }
}
