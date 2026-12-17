import { Controller, Get, Req, UseGuards, Post } from '@nestjs/common';
import type { Request } from 'express';
import { OrganizationsService } from './organizations.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { OrganizationGuard } from '../auth/guards/organization.guard.js';
import { Patch, Body } from '@nestjs/common';
import { UpdateOrganizationDto } from './dto/update-organization.dto/update-organization.dto.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Param } from '@nestjs/common';
import { UpdateMemberRoleDto } from './dto/update-member-role.dto/update-member-role.dto.js';
import { OrganizationRole } from '@prisma/client';
import { Delete } from '@nestjs/common';
import { CreateInvitationDto } from './dto/create-invitation.dto/create-invitation.dto.js';

interface AuthenticatedRequest extends Request {
  user: {
    sub: string;
    email: string;
    organizationId: string;
    role: string;
  };
}

@Controller('organizations')
@UseGuards(JwtAuthGuard, OrganizationGuard)
export class OrganizationsController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @Get('current')
  getCurrentOrganization(@Req() request: AuthenticatedRequest) {
    return this.organizationsService.getCurrentOrganization(
      request.user.organizationId,
    );
  }

  @Patch('current')
  @UseGuards(RolesGuard)
  @Roles('OWNER', 'ADMIN')
  updateOrganization(
  @Req() request: AuthenticatedRequest,
  @Body() dto: UpdateOrganizationDto,) {
    return this.organizationsService.updateOrganization(
        request.user.organizationId,
        dto,
    );
    }

    @Get('current/members')
    getOrganizationMembers(@Req() request: AuthenticatedRequest) {
    return this.organizationsService.getOrganizationMembers(
        request.user.organizationId,
    );
    }

    @Patch('current/members/:userId/role')
    @UseGuards(RolesGuard)
    @Roles('OWNER', 'ADMIN')
    updateMemberRole(
    @Req() request: AuthenticatedRequest,
    @Param('userId') userId: string,
    @Body() dto: UpdateMemberRoleDto,
    ) {
    return this.organizationsService.updateMemberRole(
        request.user.organizationId,
        userId,
        request.user.role as OrganizationRole,
        dto,
    );
    }

    @Delete('current/members/:userId')
    @UseGuards(RolesGuard)
    @Roles('OWNER', 'ADMIN')
    removeMember(
    @Req() request: AuthenticatedRequest,
    @Param('userId') userId: string,
    ) {
    return this.organizationsService.removeMember(
        request.user.organizationId,
        request.user.sub,
        request.user.role as OrganizationRole,
        userId,
    );
    }

    @Post('current/invitations')
    @UseGuards(RolesGuard)
    @Roles('OWNER', 'ADMIN')
    createInvitation(
    @Req() request: AuthenticatedRequest,
    @Body() dto: CreateInvitationDto,
    ) {
        return this.organizationsService.createInvitation(
            request.user.organizationId,
            request.user.sub,
            request.user.role as OrganizationRole,
            dto,
        );
    }

    @Get('current/invitations')
    @UseGuards(RolesGuard)
    @Roles('OWNER', 'ADMIN')
    getOrganizationInvitations(
    @Req() request: AuthenticatedRequest,
    ) {
        return this.organizationsService.getOrganizationInvitations(
            request.user.organizationId,
        );
    }

    @Delete('current/invitations/:invitationId')
    @UseGuards(RolesGuard)
    @Roles('OWNER', 'ADMIN')
    revokeInvitation(
    @Req() request: AuthenticatedRequest,
    @Param('invitationId') invitationId: string,
    ) {
        return this.organizationsService.revokeInvitation(
            request.user.organizationId,
            invitationId,
            request.user.role as OrganizationRole,
        );
    }
}