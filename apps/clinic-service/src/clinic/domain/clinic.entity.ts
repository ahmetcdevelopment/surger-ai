import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { AggregateRoot } from '@nestjs/cqrs';
import { ClinicRegisteredEvent } from '@surger-ai/shared/events';
import { Staff } from '../../staff/domain/staff.entity';

export enum ClinicStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
}

export interface ClinicAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface ClinicContact {
  phone: string;
  email: string;
  website?: string;
}

export interface OperatingHours {
  [key: string]: {
    open: string;
    close: string;
    closed?: boolean;
  };
}

@Entity('clinics')
export class Clinic extends AggregateRoot {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'jsonb' })
  address: ClinicAddress;

  @Column({ type: 'jsonb' })
  contact: ClinicContact;

  @Column({
    type: 'enum',
    enum: ClinicStatus,
    default: ClinicStatus.ACTIVE,
  })
  status: ClinicStatus;

  @Column({ type: 'jsonb', nullable: true })
  operatingHours?: OperatingHours;

  @Column({ type: 'text', array: true, default: [] })
  services: string[];

  @Column({ type: 'text', array: true, default: [] })
  specializations: string[];

  @Column({ type: 'int', default: 0 })
  capacity: number;

  @OneToMany(() => Staff, staff => staff.clinic)
  staff: Staff[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  static create(
    name: string,
    address: ClinicAddress,
    contact: ClinicContact,
    description?: string,
    services: string[] = [],
    specializations: string[] = [],
    capacity: number = 0,
    operatingHours?: OperatingHours,
  ): Clinic {
    const clinic = new Clinic();
    clinic.name = name;
    clinic.address = address;
    clinic.contact = contact;
    clinic.description = description;
    clinic.services = services;
    clinic.specializations = specializations;
    clinic.capacity = capacity;
    clinic.operatingHours = operatingHours;
    clinic.status = ClinicStatus.ACTIVE;

    clinic.apply(new ClinicRegisteredEvent(
      clinic.id,
      clinic.name,
      clinic.address,
      clinic.contact,
      clinic.services,
      clinic.specializations,
    ));

    return clinic;
  }

  updateInfo(
    name?: string,
    description?: string,
    address?: ClinicAddress,
    contact?: ClinicContact,
    services?: string[],
    specializations?: string[],
    capacity?: number,
    operatingHours?: OperatingHours,
  ): void {
    if (name !== undefined) this.name = name;
    if (description !== undefined) this.description = description;
    if (address !== undefined) this.address = address;
    if (contact !== undefined) this.contact = contact;
    if (services !== undefined) this.services = services;
    if (specializations !== undefined) this.specializations = specializations;
    if (capacity !== undefined) this.capacity = capacity;
    if (operatingHours !== undefined) this.operatingHours = operatingHours;
  }

  activate(): void {
    this.status = ClinicStatus.ACTIVE;
  }

  deactivate(): void {
    this.status = ClinicStatus.INACTIVE;
  }

  suspend(): void {
    this.status = ClinicStatus.SUSPENDED;
  }
}
