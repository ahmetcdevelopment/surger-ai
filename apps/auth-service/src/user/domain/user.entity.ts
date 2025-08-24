import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { AggregateRoot } from '@aesthetic-clinic-crm/shared/domain';
import { UserRole } from '@aesthetic-clinic-crm/shared/domain';
import { UserRegisteredEvent } from '@aesthetic-clinic-crm/shared/events';

@Entity('users')
export class User extends AggregateRoot<string> {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  passwordHash: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.PATIENT,
  })
  role: UserRole;

  @Column({ nullable: true })
  clinicId?: string;

  @Column({ nullable: true })
  phone?: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  refreshToken?: string;

  @Column({ nullable: true })
  lastLoginAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  constructor(
    email: string,
    passwordHash: string,
    firstName: string,
    lastName: string,
    role: UserRole,
    clinicId?: string,
    phone?: string
  ) {
    super(undefined);
    this.email = email;
    this.passwordHash = passwordHash;
    this.firstName = firstName;
    this.lastName = lastName;
    this.role = role;
    this.clinicId = clinicId;
    this.phone = phone;
    this.isActive = true;

    // Add domain event
    this.addDomainEvent(new UserRegisteredEvent(
      this.id,
      this.email,
      this.role,
      this.clinicId
    ));
  }

  public updateRefreshToken(refreshToken: string): void {
    this.refreshToken = refreshToken;
    this.touch();
  }

  public updateLastLogin(): void {
    this.lastLoginAt = new Date();
    this.touch();
  }

  public deactivate(): void {
    this.isActive = false;
    this.refreshToken = null;
    this.touch();
  }

  public activate(): void {
    this.isActive = true;
    this.touch();
  }

  public updateProfile(firstName?: string, lastName?: string, phone?: string): void {
    if (firstName) this.firstName = firstName;
    if (lastName) this.lastName = lastName;
    if (phone) this.phone = phone;
    this.touch();
  }

  public getFullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}
