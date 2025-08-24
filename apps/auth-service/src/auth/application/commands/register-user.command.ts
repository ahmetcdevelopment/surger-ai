import { UserRole } from '@aesthetic-clinic-crm/shared/domain';

export class RegisterUserCommand {
  constructor(
    public readonly email: string,
    public readonly password: string,
    public readonly firstName: string,
    public readonly lastName: string,
    public readonly role: UserRole,
    public readonly clinicId?: string,
    public readonly phone?: string,
  ) {}
}
