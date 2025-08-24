import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { AggregateRoot } from '@aesthetic-clinic-crm/shared/domain';
import { TreatmentType } from '@aesthetic-clinic-crm/shared/domain';
import { JourneyStartedEvent, JourneyStageCompletedEvent } from '@aesthetic-clinic-crm/shared/events';
import { JourneyStage } from './journey-stage.entity';

export enum JourneyStatus {
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  PAUSED = 'PAUSED',
  CANCELLED = 'CANCELLED'
}

@Entity('patient_journeys')
export class PatientJourney extends AggregateRoot<string> {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  patientId: string;

  @Column()
  appointmentId: string;

  @Column({
    type: 'enum',
    enum: TreatmentType,
  })
  treatmentType: TreatmentType;

  @Column()
  currentStage: string;

  @Column({
    type: 'enum',
    enum: JourneyStatus,
    default: JourneyStatus.ACTIVE,
  })
  status: JourneyStatus;

  @Column('decimal', { precision: 5, scale: 2, default: 0 })
  progress: number; // 0-100

  @Column('jsonb', { default: [] })
  expectedStages: string[];

  @Column({ nullable: true })
  estimatedCompletion?: Date;

  @Column({ nullable: true })
  actualCompletion?: Date;

  @Column('jsonb', { default: {} })
  metadata: Record<string, any>;

  @OneToMany(() => JourneyStage, stage => stage.journey, { cascade: true })
  stages: JourneyStage[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  constructor(
    patientId: string,
    appointmentId: string,
    treatmentType: TreatmentType,
    expectedStages: string[],
    estimatedDuration?: number // in days
  ) {
    super(undefined);
    this.patientId = patientId;
    this.appointmentId = appointmentId;
    this.treatmentType = treatmentType;
    this.expectedStages = expectedStages;
    this.currentStage = expectedStages[0] || 'initial';
    this.status = JourneyStatus.ACTIVE;
    this.progress = 0;
    this.stages = [];
    this.metadata = {};

    if (estimatedDuration) {
      this.estimatedCompletion = new Date(Date.now() + estimatedDuration * 24 * 60 * 60 * 1000);
    }

    // Add domain event
    this.addDomainEvent(new JourneyStartedEvent(
      this.id,
      this.patientId,
      this.appointmentId,
      this.treatmentType,
      this.expectedStages,
      estimatedDuration || 30
    ));
  }

  public completeStage(stageName: string, stageData: Record<string, any> = {}): void {
    const stageIndex = this.expectedStages.indexOf(stageName);
    if (stageIndex === -1) {
      throw new Error(`Stage ${stageName} not found in expected stages`);
    }

    // Create or update stage
    let stage = this.stages.find(s => s.name === stageName);
    if (!stage) {
      stage = new JourneyStage(this.id, stageName, `Stage ${stageIndex + 1}`, stageIndex);
      this.stages.push(stage);
    }

    stage.complete(stageData);

    // Update progress
    const completedStages = this.stages.filter(s => s.isCompleted()).length;
    this.progress = (completedStages / this.expectedStages.length) * 100;

    // Move to next stage or complete journey
    if (stageIndex < this.expectedStages.length - 1) {
      this.currentStage = this.expectedStages[stageIndex + 1];
    } else {
      this.completeJourney();
    }

    this.touch();

    // Add domain event
    const nextStage = stageIndex < this.expectedStages.length - 1 
      ? this.expectedStages[stageIndex + 1] 
      : undefined;

    this.addDomainEvent(new JourneyStageCompletedEvent(
      this.id,
      this.patientId,
      stageName,
      new Date(),
      stageData,
      nextStage
    ));
  }

  public updateMetadata(key: string, value: any): void {
    this.metadata[key] = value;
    this.touch();
  }

  public pauseJourney(): void {
    this.status = JourneyStatus.PAUSED;
    this.touch();
  }

  public resumeJourney(): void {
    if (this.status === JourneyStatus.PAUSED) {
      this.status = JourneyStatus.ACTIVE;
      this.touch();
    }
  }

  public cancelJourney(): void {
    this.status = JourneyStatus.CANCELLED;
    this.touch();
  }

  private completeJourney(): void {
    this.status = JourneyStatus.COMPLETED;
    this.actualCompletion = new Date();
    this.progress = 100;
  }

  public isCompleted(): boolean {
    return this.status === JourneyStatus.COMPLETED;
  }

  public isActive(): boolean {
    return this.status === JourneyStatus.ACTIVE;
  }

  public getCurrentStageInfo(): JourneyStage | undefined {
    return this.stages.find(s => s.name === this.currentStage);
  }

  public getCompletedStages(): JourneyStage[] {
    return this.stages.filter(s => s.isCompleted());
  }

  public getPendingStages(): string[] {
    const completedStageNames = this.getCompletedStages().map(s => s.name);
    return this.expectedStages.filter(name => !completedStageNames.includes(name));
  }
}
