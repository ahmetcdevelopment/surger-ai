import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { SagaStep } from './saga-step.entity';

export enum SagaStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  COMPENSATING = 'COMPENSATING',
  COMPENSATED = 'COMPENSATED'
}

@Entity('sagas', { schema: 'event_store' })
export class Saga {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  sagaType: string;

  @Column('jsonb')
  sagaData: Record<string, any>;

  @Column({
    type: 'enum',
    enum: SagaStatus,
    default: SagaStatus.PENDING,
  })
  status: SagaStatus;

  @Column({ nullable: true })
  currentStep?: string;

  @Column({ nullable: true })
  errorMessage?: string;

  @OneToMany(() => SagaStep, step => step.saga, { cascade: true })
  steps: SagaStep[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  constructor(sagaType: string, sagaData: Record<string, any>) {
    this.sagaType = sagaType;
    this.sagaData = sagaData;
    this.status = SagaStatus.PENDING;
    this.steps = [];
  }

  public start(): void {
    this.status = SagaStatus.RUNNING;
  }

  public complete(): void {
    this.status = SagaStatus.COMPLETED;
  }

  public fail(error: string): void {
    this.status = SagaStatus.FAILED;
    this.errorMessage = error;
  }

  public startCompensation(): void {
    this.status = SagaStatus.COMPENSATING;
  }

  public completeCompensation(): void {
    this.status = SagaStatus.COMPENSATED;
  }

  public updateCurrentStep(stepName: string): void {
    this.currentStep = stepName;
  }

  public updateData(data: Record<string, any>): void {
    this.sagaData = { ...this.sagaData, ...data };
  }
}
