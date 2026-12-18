import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { GITHUB_EVENTS_QUEUE } from './github.constants.js';

@Processor(GITHUB_EVENTS_QUEUE)
export class GithubProcessor extends WorkerHost {
  private readonly logger = new Logger(GithubProcessor.name);

  async process(job: Job): Promise<void> {
    this.logger.log(`Processing GitHub event job: ${job.id}`);

    // Event-specific processing will be implemented next.
  }
}