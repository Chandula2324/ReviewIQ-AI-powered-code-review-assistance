import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { GithubController } from './github.controller.js';
import { GithubService } from './github.service.js';
import { GithubProcessor } from './github.processor.js';
import { GITHUB_EVENTS_QUEUE } from './github.constants.js';

@Module({
  imports: [
    BullModule.registerQueue({
      name: GITHUB_EVENTS_QUEUE,
    }),
  ],
  controllers: [GithubController],
  providers: [GithubService, GithubProcessor],
  exports: [GithubService],
})
export class GithubModule {}