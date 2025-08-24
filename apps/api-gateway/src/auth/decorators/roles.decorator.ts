import { SetMetadata } from '@nestjs/common';
import { UserRole } from '@aesthetic-clinic-crm/shared/domain';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
