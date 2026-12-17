
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AcceptInvitationDto } from './dto/accept-invitation.dto/accept-invitation.dto.js';
import { createHash } from 'crypto';

@Injectable()
export class InvitationsService {
  constructor(private readonly prisma: PrismaService) {}

  async acceptInvitation(
    userId: string,
    userEmail: string,
    dto: AcceptInvitationDto,
  ) {
    const tokenHash = createHash('sha256')
      .update(dto.token)
      .digest('hex');

    const invitation = await this.prisma.invitation.findUnique({
      where: { tokenHash },
    });

    if (!invitation) {
      throw new NotFoundException('Invitation not found');
    }

    if (invitation.email.toLowerCase() !== userEmail.toLowerCase()) {
      throw new ForbiddenException(
        'This invitation belongs to another email address',
      );
    }

    if (invitation.status !== 'PENDING') {
      throw new ConflictException(
        'This invitation is no longer active',
      );
    }

    const now = new Date();

    if (invitation.expiresAt <= now) {
      await this.prisma.invitation.updateMany({
        where: {
          id: invitation.id,
          status: 'PENDING',
        },
        data: { status: 'EXPIRED' },
      });

      throw new ConflictException('This invitation has expired');
    }

    return this.prisma.$transaction(async (tx) => {
      const existingMembership = await tx.membership.findUnique({
        where: {
          userId_organizationId: {
            userId,
            organizationId: invitation.organizationId,
          },
        },
      });

      if (existingMembership) {
        throw new ConflictException(
          'You are already a member of this organization',
        );
      }

      // Claim the invitation to prevent concurrent acceptance.
      const claimTime = new Date();
      const claimed = await tx.invitation.updateMany({
        where: {
          id: invitation.id,
          status: 'PENDING',
          expiresAt: { gt: claimTime },
        },
        data: { status: 'ACCEPTED' },
      });

      if (claimed.count !== 1) {
        throw new ConflictException(
          'This invitation is no longer available',
        );
      }

      const membership = await tx.membership.create({
        data: {
          userId,
          organizationId: invitation.organizationId,
          role: invitation.role,
        },
        select: {
          id: true,
          role: true,
          organization: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      });

      return {
        message: 'Invitation accepted successfully',
        membership,
      };
    });
  }
}
