import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { AggregateRoot } from '@nestjs/cqrs';
import { StaffAssignedEvent } from '@surger-ai/shared/events';
import { Clinic } from '../../clinic/domain/clinic.entity';

export enum StaffRole {
  DOCTOR = 'doctor',
  NURSE = 'nurse',
  CONSULTANT = 'consultant',
  TECHNICIAN = 'technician',
  RECEPTIONIST = 'receptionist',
  MANAGER = 'manager',
  ADMIN = 'admin',
}

export enum StaffStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ON_LEAVE = 'on_leave',
  SUSPENDED = 'suspended',
}

export interface StaffContact {
  phone: string;
  email: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
}

export interface StaffSchedule {
  [key: string]: {
    start: string;
    end: string;
    available?: boolean;
  };
}

@Entity('staff')
export class Staff extends AggregateRoot {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ unique: true })
  email: string;

  @Column()
  phone: string;

  @Column({
    type: 'enum',
    enum: StaffRole,
  })
  role: StaffRole;

  @Column({
    type: 'enum',
    enum: StaffStatus,
    default: StaffStatus.ACTIVE,
  })
  status: StaffStatus;

  @Column({ type: 'jsonb' })
  contact: StaffContact;

  @Column({ type: 'text', array: true, default: [] })
  specializations: string[];

  @Column({ type: 'text', array: true, default: [] })
  certifications: string[];

  @Column({ type: 'jsonb', nullable: true })
  schedule?: StaffSchedule;

  @Column({ type: 'date', nullable: true })
  hireDate?: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  hourlyRate?: number;

  @ManyToOne(() => Clinic, clinic => clinic.staff)
  @JoinColumn({ name: 'clinicId' })
  clinic: Clinic;

  @Column()
  clinicId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  static create(
    firstName: string,
    lastName: string,
    email: string,
    phone: string,
    role: StaffRole,
    clinicId: string,
    specializations: string[] = [],
    certifications: string[] = [],
    hireDate?: Date,
    hourlyRate?: number,
    schedule?: StaffSchedule,
  ): Staff {
    const staff = new Staff();
    staff.firstName = firstName;
    staff.lastName = lastName;
    staff.email = email;
    staff.phone = phone;
    staff.role = role;
    staff.clinicId = clinicId;
    staff.specializations = specializations;
    staff.certifications = certifications;
    staff.hireDate = hireDate;
    staff.hourlyRate = hourlyRate;
    staff.schedule = schedule;
    staff.status = StaffStatus.ACTIVE;
    staff.contact = {
      phone,
      email,
    };

    staff.apply(new StaffAssignedEvent(
      staff.id,
      staff.clinicId,
      staff.firstName,
      staff.lastName,
      staff.role,
      staff.specializations,
    ));

    return staff;
  }

  updateInfo(
    firstName?: string,
    lastName?: string,
    email?: string,
    phone?: string,
    specializations?: string[],
    certifications?: string[],
    hourlyRate?: number,
    schedule?: StaffSchedule,
  ): void {
    if (firstName !== undefined) this.firstName = firstName;
    if (lastName !== undefined) this.lastName = lastName;
    if (email !== undefined) this.email = email;
    if (phone !== undefined) this.phone = phone;
    if (specializations !== undefined) this.specializations = specializations;
    if (certifications !== undefined) this.certifications = certifications;
    if (hourlyRate !== undefined) this.hourlyRate = hourlyRate;
    if (schedule !== undefined) this.schedule = schedule;

    // Update contact info
    this.contact = {
      ...this.contact,
      phone: phone || this.contact.phone,
      email: email || this.contact.email,
    };
  }

  activate(): void {
    this.status = StaffStatus.ACTIVE;
  }

  deactivate(): void {
    this.status = StaffStatus.INACTIVE;
  }

  suspend(): void {
    this.status = StaffStatus.SUSPENDED;
  }

  setOnLeave(): void {
    this.status = StaffStatus.ON_LEAVE;
  }

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}
