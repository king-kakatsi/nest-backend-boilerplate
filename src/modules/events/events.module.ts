import { Global, Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { UserEventsListener } from './listeners/user-events.listener';
import { JobsModule } from '../../jobs/jobs.module';

/**
 * EventsModule
 *
 * Infrastructure module: provides the global event bus for the application.
 * Uses @nestjs/event-emitter (EventEmitter2) for in-process decoupling.
 */
@Global()
@Module({
  imports: [
    EventEmitterModule.forRoot({
      // Global settings
      wildcard: true,
      delimiter: '.',
      newListener: false,
      removeListener: false,
      maxListeners: 10,
      verboseMemoryLeak: false,
      ignoreErrors: false,
    }),
    JobsModule, // Required for listeners that push to queues
  ],
  providers: [UserEventsListener],
  exports: [EventEmitterModule],
})
export class EventsModule {}
