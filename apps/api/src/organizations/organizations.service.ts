import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateOrganizationDto } from './dto/update-organization.dto/update-organization.dto.js';
import { ForbiddenException } from '@nestjs/common';
import { UpdateMemberRoleDto } from './dto/update-member-role.dto/update-member-role.dto.js';
import { randomBytes, createHash } from 'crypto';
import { CreateInvitationDto } from './dto/create-invitation.dto/create-invitation.dto.js';
import { ConflictException } from '@nestjs/common';
import { OrganizationRole, Prisma } from '@prisma/client';

@Injectable()
export class OrganizationsService {
  constructor(private readonly prisma: PrismaService) {}

  async getCurrentOrganization(organizationId: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id: organizationId },
      select: {
        id: true,
        name: true,
        slug: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    return organization;
  }

  async updateOrganization(organizationId: string, dto: UpdateOrganizationDto,) {
        return this.prisma.organization.update({
            where: { id: organizationId },
            data: {
            name: dto.name,
        },
        select: {
        id: true,
        name: true,
        slug: true,
        createdAt: true,
        updatedAt: true,
        },
        });
    }

    async getOrganizationMembers(organizationId: string) {
        return this.prisma.membership.findMany({
            where: { organizationId },
            select: {
            id: true,
            role: true,
            createdAt: true,
            user: {
                select: {
                id: true,
                name: true,
                email: true,
                },
            },
            },
            orderBy: {
            createdAt: 'asc',
            },
        });
    }

    async updateMemberRole(
        organizationId: string,
        targetUserId: string,
        actorRole: OrganizationRole,
        dto: UpdateMemberRoleDto,
        ) {
        const membership = await this.prisma.membership.findUnique({
            where: {
            userId_organizationId: {
                userId: targetUserId,
                organizationId,
            },
            },
        });

        if (!membership) {
            throw new NotFoundException('Organization member not found');
        }

        if (dto.role === OrganizationRole.OWNER) {
            throw new ForbiddenException(
                'Owner role can only be assigned through ownership transfer',
            );
        }

        if (membership.role === OrganizationRole.OWNER) {
            throw new ForbiddenException('Owner role cannot be changed here');
        }

        if (
            actorRole === OrganizationRole.ADMIN &&
            (membership.role !== OrganizationRole.MEMBER)
        ) {
            throw new ForbiddenException(
            'Admins can only manage regular members',
            );
        }

        return this.prisma.membership.update({
            where: {
            userId_organizationId: {
                userId: targetUserId,
                organizationId,
            },
            },
            data: {
            role: dto.role,
            },
            select: {
            id: true,
            role: true,
            user: {
                select: {
                id: true,
                name: true,
                email: true,
                },
            },
            },
        });
    }

    async removeMember(
        organizationId: string,
        actorUserId: string,
        actorRole: OrganizationRole,
        targetUserId: string,
        ) {
        if (actorUserId === targetUserId) {
            throw new ForbiddenException('You cannot remove yourself');
        }

        const membership = await this.prisma.membership.findUnique({
            where: {
            userId_organizationId: {
                userId: targetUserId,
                organizationId,
            },
            },
        });

        if (!membership) {
            throw new NotFoundException('Organization member not found');
        }

        if (membership.role === OrganizationRole.OWNER) {
            throw new ForbiddenException('Organization owner cannot be removed');
        }

        if (
            actorRole === OrganizationRole.ADMIN &&
            membership.role !== OrganizationRole.MEMBER
        ) {
            throw new ForbiddenException(
            'Admins can only remove regular members',
            );
        }

        await this.prisma.membership.delete({
            where: {
            userId_organizationId: {
                userId: targetUserId,
                organizationId,
            },
            },
        });

        return {
            message: 'Organization member removed successfully',
        };
    }


    async createInvitation(
        organizationId: string,
        inviterUserId: string,
        inviterRole: OrganizationRole,
        dto: CreateInvitationDto,
        ) {
        const email = dto.email.trim().toLowerCase();
        const role = dto.role ?? OrganizationRole.MEMBER;

        // Admins can only invite regular members.
        if (
            inviterRole === OrganizationRole.ADMIN &&
            role !== OrganizationRole.MEMBER
            ) {
            throw new ForbiddenException(
            'Admins can only invite regular members',
            );
        }

        // Check whether the invitee is already a member.
        const existingUser = await this.prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            const membership = await this.prisma.membership.findUnique({
            where: {
                userId_organizationId: {
                userId: existingUser.id,
                organizationId,
                },
            },
            });

            if (membership) {
            throw new ConflictException(
                'User is already an organization member',
            );
            }
        }

        const now = new Date();

        // Mark previously expired pending invitations.
        await this.prisma.invitation.updateMany({
            where: {
            organizationId,
            email,
            status: 'PENDING',
            expiresAt: { lte: now },
            },
            data: { status: 'EXPIRED' },
        });

        // Prevent duplicate active invitations.
        const pendingInvitation = await this.prisma.invitation.findFirst({
            where: {
            organizationId,
            email,
            status: 'PENDING',
            expiresAt: { gt: now },
            },
        });

        if (pendingInvitation) {
            throw new ConflictException(
            'An active invitation already exists for this email',
            );
        }

        // Generate a secure random token and store only its hash.
        const invitationToken = randomBytes(32).toString('hex');
        const tokenHash = createHash('sha256')
            .update(invitationToken)
            .digest('hex');

        const expiresAt = new Date(
            now.getTime() + 7 * 24 * 60 * 60 * 1000,
        );

        let invitation;

        try {
            invitation = await this.prisma.invitation.create({
                data: {
                email,
                role,
                tokenHash,
                expiresAt,
                organizationId,
                invitedById: inviterUserId,
                },
                select: {
                id: true,
                email: true,
                role: true,
                status: true,
                expiresAt: true,
                createdAt: true,
                },
            });
            } catch (error) {
            if (
                error instanceof Prisma.PrismaClientKnownRequestError &&
                error.code === 'P2002'
            ) {
                throw new ConflictException(
                'An active invitation already exists for this email',
                );
            }

            throw error;
        }

        return {
            invitation,
            ...(process.env.NODE_ENV !== 'production'
            ? { invitationToken }
            : {}),
        };
    }

    async getOrganizationInvitations(organizationId: string) {
        const now = new Date();

        // Update invitations that have passed their expiration date.
        await this.prisma.invitation.updateMany({
            where: {
            organizationId,
            status: 'PENDING',
            expiresAt: { lte: now },
            },
            data: { status: 'EXPIRED' },
        });

        return this.prisma.invitation.findMany({
            where: { organizationId },
            select: {
            id: true,
            email: true,
            role: true,
            status: true,
            expiresAt: true,
            createdAt: true,
            invitedBy: {
                select: {
                id: true,
                name: true,
                email: true,
                },
            },
            },
            orderBy: { createdAt: 'desc' },
        });
        }

        async revokeInvitation(
        organizationId: string,
        invitationId: string,
        actorRole: OrganizationRole,
        ) {
        const invitation = await this.prisma.invitation.findFirst({
            where: {
            id: invitationId,
            organizationId,
            status: 'PENDING',
            expiresAt: { gt: new Date() },
            },
        });

        if (!invitation) {
            throw new NotFoundException(
            'Active invitation not found',
            );
        }

        if (
            actorRole === OrganizationRole.ADMIN &&
            invitation.role !== OrganizationRole.MEMBER
        ) {
            throw new ForbiddenException(
            'Admins can only revoke member invitations',
            );
        }

        return this.prisma.invitation.update({
            where: { id: invitationId },
            data: { status: 'REVOKED' },
            select: {
            id: true,
            email: true,
            role: true,
            status: true,
            },
        });
    }

}