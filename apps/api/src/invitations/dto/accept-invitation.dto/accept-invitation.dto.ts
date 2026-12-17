import { IsString, Matches } from 'class-validator';

export class AcceptInvitationDto {
  @IsString()
  @Matches(/^[a-f0-9]{64}$/, {
    message: 'Invalid invitation token format',
  })
  token: string;
}