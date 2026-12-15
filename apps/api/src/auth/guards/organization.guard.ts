
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { Request } from 'express';

interface OrganizationRequest extends Request {
  user?: {
    sub: string;
    email: string;
    organizationId: string;
    role: 'OWNER' | 'ADMIN' | 'MEMBER';
  };
}

@Injectable()
export class OrganizationGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<OrganizationRequest>();

    const user = request.user;

    if (!user?.sub || !user.organizationId) {
      throw new UnauthorizedException('Organization context is missing');
    }

    const membership = await this.prisma.membership.findUnique({
      where: {
        userId_organizationId: {
          userId: user.sub,
          organizationId: user.organizationId,
        },
      },
    });

    if (!membership) {
      throw new ForbiddenException(
        'You are not a member of this organization',
      );
    }

    user.role = membership.role;

    return true;
  }
}
