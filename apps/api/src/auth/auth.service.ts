import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { RegisterDto } from './dto/register.dto/register.dto.js';
import { LoginDto } from './dto/login.dto/login.dto.js';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

 async register(dto: RegisterDto) {
  const existingUser = await this.prisma.user.findUnique({
    where: { email: dto.email },
  });

  if (existingUser) {
    throw new ConflictException('Email already registered');
  }

  const hashedPassword = await bcrypt.hash(dto.password, 12);

  return this.prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash: hashedPassword,
      },
    });

    const slugBase = dto.organizationName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'organization';

    const organization = await tx.organization.create({
      data: {
        name: dto.organizationName,
        slug: `${slugBase}-${user.id.slice(0, 8)}`,
      },
    });

    const membership = await tx.membership.create({
      data: {
        userId: user.id,
        organizationId: organization.id,
        role: 'OWNER',
      },
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      organization,
      role: membership.role,
    };
  });
 }

    async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
        where: { email: dto.email },
        include: {
        memberships: {
            include: {
            organization: true,
            },
        },
        },
    });

    if (!user || !user.passwordHash) {
        throw new UnauthorizedException('Invalid email or password');
    }

    const passwordMatches = await bcrypt.compare(
        dto.password,
        user.passwordHash,
    );

    if (!passwordMatches) {
        throw new UnauthorizedException('Invalid email or password');
    }

    const membership = user.memberships[0];

    if (!membership) {
        throw new UnauthorizedException('No organization membership found');
    }

    const accessToken = await this.jwtService.signAsync({
        sub: user.id,
        email: user.email,
        organizationId: membership.organizationId,
        role: membership.role,
    });

    return {
        accessToken,
        user: {
        id: user.id,
        name: user.name,
        email: user.email,
        },
        organization: {
        id: membership.organization.id,
        name: membership.organization.name,
        slug: membership.organization.slug,
        role: membership.role,
        },
    };
    }
}