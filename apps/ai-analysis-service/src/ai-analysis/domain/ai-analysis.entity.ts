import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { AggregateRoot } from '@aesthetic-clinic-crm/shared/domain';
import { TreatmentType } from '@aesthetic-clinic-crm/shared/domain';
import { AnalysisCompletedEvent, AnalysisResult } from '@aesthetic-clinic-crm/shared/events';

export enum AnalysisStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

export enum AnalysisType {
  PROGRESS_ASSESSMENT = 'PROGRESS_ASSESSMENT',
  ANOMALY_DETECTION = 'ANOMALY_DETECTION',
  RECOVERY_PREDICTION = 'RECOVERY_PREDICTION',
  TREATMENT_EFFECTIVENESS = 'TREATMENT_EFFECTIVENESS'
}

@Entity('ai_analyses')
export class AIAnalysis extends AggregateRoot<string> {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  journeyId: string;

  @Column()
  patientId: string;

  @Column({
    type: 'enum',
    enum: TreatmentType,
  })
  treatmentType: TreatmentType;

  @Column({
    type: 'enum',
    enum: AnalysisType,
  })
  analysisType: AnalysisType;

  @Column({
    type: 'enum',
    enum: AnalysisStatus,
    default: AnalysisStatus.PENDING,
  })
  status: AnalysisStatus;

  @Column('decimal', { precision: 5, scale: 2, nullable: true })
  confidence?: number; // 0-100

  @Column('jsonb', { nullable: true })
  predictions?: Record<string, any>;

  @Column('simple-array', { nullable: true })
  recommendations?: string[];

  @Column('simple-array', { nullable: true })
  anomalies?: string[];

  @Column({ nullable: true })
  nextCheckupDate?: Date;

  @Column('jsonb', { default: {} })
  inputData: Record<string, any>;

  @Column('jsonb', { nullable: true })
  modelMetadata?: Record<string, any>;

  @Column({ nullable: true })
  processedAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  constructor(
    journeyId: string,
    patientId: string,
    treatmentType: TreatmentType,
    analysisType: AnalysisType,
    inputData: Record<string, any>
  ) {
    super(undefined);
    this.journeyId = journeyId;
    this.patientId = patientId;
    this.treatmentType = treatmentType;
    this.analysisType = analysisType;
    this.inputData = inputData;
    this.status = AnalysisStatus.PENDING;
  }

  public startProcessing(): void {
    this.status = AnalysisStatus.PROCESSING;
    this.touch();
  }

  public completeAnalysis(result: AnalysisResult): void {
    this.status = AnalysisStatus.COMPLETED;
    this.confidence = result.confidence;
    this.predictions = result.predictions;
    this.recommendations = result.recommendations;
    this.anomalies = result.anomalies;
    this.nextCheckupDate = result.nextCheckupDate;
    this.processedAt = new Date();
    this.touch();

    // Add domain event
    this.addDomainEvent(new AnalysisCompletedEvent(
      this.id,
      this.journeyId,
      this.patientId,
      this.treatmentType,
      result,
      this.analysisType
    ));
  }

  public failAnalysis(error: string): void {
    this.status = AnalysisStatus.FAILED;
    this.modelMetadata = { error };
    this.touch();
  }

  public updateModelMetadata(metadata: Record<string, any>): void {
    this.modelMetadata = { ...this.modelMetadata, ...metadata };
    this.touch();
  }

  public isCompleted(): boolean {
    return this.status === AnalysisStatus.COMPLETED;
  }

  public isFailed(): boolean {
    return this.status === AnalysisStatus.FAILED;
  }

  public isPending(): boolean {
    return this.status === AnalysisStatus.PENDING;
  }

  public isProcessing(): boolean {
    return this.status === AnalysisStatus.PROCESSING;
  }

  public hasAnomalies(): boolean {
    return this.anomalies && this.anomalies.length > 0;
  }

  public getConfidenceLevel(): string {
    if (!this.confidence) return 'Unknown';
    if (this.confidence >= 90) return 'Very High';
    if (this.confidence >= 75) return 'High';
    if (this.confidence >= 60) return 'Medium';
    if (this.confidence >= 40) return 'Low';
    return 'Very Low';
  }
}
