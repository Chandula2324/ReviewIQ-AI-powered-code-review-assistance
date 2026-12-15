
import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

export type OrganizationRole = 'OWNER' | 'ADMIN' | 'MEMBER';

export const Roles = (...roles: OrganizationRole[]) =>
  SetMetadata(ROLES_KEY, roles);
