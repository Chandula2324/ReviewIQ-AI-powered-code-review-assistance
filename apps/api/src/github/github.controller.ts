import {
  Controller,
  Post,
  Headers,
  Req,
  UnauthorizedException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import {
  GITHUB_EVENTS_QUEUE,
  PROCESS_GITHUB_EVENT,
} from './github.constants.js';

@Controller('webhooks/github')
export class GithubController {
  constructor(
    private readonly configService: ConfigService,
    @InjectQueue(GITHUB_EVENTS_QUEUE)
    private readonly githubEventsQueue: Queue,
  ) {}

  @Post()
  async handleWebhook(
    @Headers('x-hub-signature-256') signature: string,
    @Headers('x-github-event') event: string,
    @Headers('x-github-delivery') deliveryId: string,
    @Req() request: RawBodyRequest<Request>,
  ) {
    const secret = this.configService.getOrThrow<string>(
      'GITHUB_WEBHOOK_SECRET',
    );

    const rawBody = request.rawBody;

    if (!signature || !rawBody || !deliveryId || !event) {
      throw new BadRequestException('Missing required webhook headers or body');
    }

    const expectedSignature =
      'sha256=' +
      createHmac('sha256', secret).update(rawBody).digest('hex');

    const received = Buffer.from(signature);
    const expected = Buffer.from(expectedSignature);

    if (
      received.length !== expected.length ||
      !timingSafeEqual(received, expected)
    ) {
      throw new UnauthorizedException('Invalid GitHub webhook signature');
    }

    const supportedEvents = ['installation', 'pull_request'];

    if (!supportedEvents.includes(event)) {
      return { received: true, ignored: true, event };
    }

    await this.githubEventsQueue.add(
      PROCESS_GITHUB_EVENT,
      {
        deliveryId,
        event,
        payload: request.body,
      },
      {
        jobId: deliveryId,
        attempts: 5,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        removeOnComplete: 1000,
        removeOnFail: 5000,
      },
    );

    return { received: true, queued: true, event, deliveryId };
  }
}
