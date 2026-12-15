import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto/register.dto.js';
import { LoginDto } from './dto/login.dto/login.dto.js';
import { Get, UseGuards, Req } from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { Roles } from './decorators/roles.decorator.js';
import { RolesGuard } from './guards/roles.guard.js';
import { OrganizationGuard } from './guards/organization.guard.js';


@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('admin-test')
    @UseGuards(JwtAuthGuard, OrganizationGuard, RolesGuard)
    @Roles('OWNER', 'ADMIN')
    adminTest() {
    return {
        message: 'You have permission to access this endpoint  ',
        };
    }

  @Get('profile')
  @UseGuards(JwtAuthGuard, OrganizationGuard)
  getProfile(@Req() request: Request) {
    return (request as Request & {
        user: {
            sub: string;
            email: string;
            organizationId: string;
            role: 'OWNER' | 'ADMIN' | 'MEMBER';
            };
    }).user;
  }
}