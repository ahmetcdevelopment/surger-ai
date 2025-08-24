import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { AggregateRoot } from '@aesthetic-clinic-crm/shared/domain';
import { AppointmentStatus, TreatmentType } from '@aesthetic-clinic-crm/shared/domain';
import { AppointmentScheduledEvent, AppointmentCompletedEvent } from '@aesthetic-clinic-crm/shared/events';

@Entity('appointments')
export class Appointment extends AggregateRoot<string> {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  patientId: string;

  @Column()
  doctorId: string;

  @Column()
  clinicId: string;

  @Column({
    type: 'enum',
    enum: TreatmentType,
  })
  treatmentType: TreatmentType;

  @Column({
    type: 'enum',
    enum: AppointmentStatus,
    default: AppointmentStatus.SCHEDULED,
  })
  status: AppointmentStatus;

  @Column()
  scheduledAt: Date;

  @Column()
  duration: number; // in minutes

  @Column({ nullable: true })
  notes?: string;

  @Column({ nullable: true })
  scheduledBy?: string;

  @Column({ nullable: true })
  completedAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  constructor(
    patientId: string,
    doctorId: string,
    clinicId: string,
    treatmentType: TreatmentType,
    scheduledAt: Date,
    duration: number,
    scheduledBy?: string,
    notes?: string
  ) {
    super(undefined);
    this.patientId = patientId;
    this.doctorId = doctorId;
    this.clinicId = clinicId;
    this.treatmentType = treatmentType;
    this.scheduledAt = scheduledAt;
    this.duration = duration;
    this.scheduledBy = scheduledBy;
    this.notes = notes;
    this.status = AppointmentStatus.SCHEDULED;

    // Add domain event
    this.addDomainEvent(new AppointmentScheduledEvent(
      this.id,
      this.patientId,
      this.doctorId,
      this.clinicId,
      this.treatmentType,
      this.scheduledAt,
      this.duration
    ));
  }

  public updateStatus(status: AppointmentStatus): void {
    const previousStatus = this.status;
    this.status = status;
    this.touch();

    if (status === AppointmentStatus.COMPLETED && previousStatus !== AppointmentStatus.COMPLETED) {
      this.completedAt = new Date();
      this.addDomainEvent(new AppointmentCompletedEvent(
        this.id,
        this.patientId,
        this.doctorId,
        this.clinicId,
        this.treatmentType,
        this.completedAt,
        this.notes,
        this.requiresFollowUp()
      ));
    }
  }

  public reschedule(newDateTime: Date): void {
    this.scheduledAt = newDateTime;
    this.status = AppointmentStatus.RESCHEDULED;
    this.touch();
  }

  public addNotes(notes: string): void {
    this.notes = notes;
    this.touch();
  }

  public cancel(): void {
    this.status = AppointmentStatus.CANCELLED;
    this.touch();
  }

  public confirm(): void {
    if (this.status === AppointmentStatus.SCHEDULED) {
      this.status = AppointmentStatus.CONFIRMED;
      this.touch();
    }
  }

  public markInProgress(): void {
    if (this.status === AppointmentStatus.CONFIRMED || this.status === AppointmentStatus.SCHEDULED) {
      this.status = AppointmentStatus.IN_PROGRESS;
      this.touch();
    }
  }

  private requiresFollowUp(): boolean {
    // Business logic to determine if follow-up is required based on treatment type
    const followUpTreatments = [
      TreatmentType.HAIR_TRANSPLANT,
      TreatmentType.RHINOPLASTY,
      TreatmentType.BREAST_AUGMENTATION,
      TreatmentType.LIPOSUCTION,
      TreatmentType.FACELIFT
    ];
    return followUpTreatments.includes(this.treatmentType);
  }

  public isUpcoming(): boolean {
    return this.scheduledAt > new Date() && 
           [AppointmentStatus.SCHEDULED, AppointmentStatus.CONFIRMED].includes(this.status);
  }

  public isPast(): boolean {
    return this.scheduledAt < new Date();
  }
}
