import {
  Controller,
  Post,
  Body,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { InvitationsService } from './invitations.service.js';
import { AcceptInvitationDto } from './dto/accept-invitation.dto/accept-invitation.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

interface AuthenticatedRequest extends Request {
  user: {
    sub: string;
    email: string;
  };
}

@Controller('invitations')
@UseGuards(JwtAuthGuard)
export class InvitationsController {
  constructor(
    private readonly invitationsService: InvitationsService,
  ) {}

  @Post('accept')
  acceptInvitation(
    @Req() request: AuthenticatedRequest,
    @Body() dto: AcceptInvitationDto,
  ) {
    return this.invitationsService.acceptInvitation(
      request.user.sub,
      request.user.email,
      dto,
    );
  }
}