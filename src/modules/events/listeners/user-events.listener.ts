import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

import { UserRegisteredEvent }          from '../events/user-registered.event';
import { EmailVerifiedEvent }           from '../events/email-verified.event';
import { PasswordResetRequestedEvent }  from '../events/password-reset-requested.event';
import { QUEUE_NAMES, JOB_NAMES } from '../../../jobs/jobs.constants';

// _____________________________________________________________________________
// ___________________________ USER EVENTS LISTENER ____________________________


/**
 * UserEventsListener
 *
 * Infrastructure adapter: listens to domain events and converts them into 
 * background jobs. This decouples the core logic from the queue infrastructure.
 */
@Injectable()
export class UserEventsListener {
  private readonly logger = new Logger(UserEventsListener.name);

  constructor(
    @InjectQueue(QUEUE_NAMES.MAIL)
    private readonly mailQueue: Queue
  ) {}


  /**
   * onUserRegistered
   * 
   * When a user registers, we queue a welcome email.
   */
  @OnEvent('user.registered')
  async onUserRegistered(event: UserRegisteredEvent) {
    this.logger.log(`Event 'user.registered' received for: ${event.user.email}`);

    await this.mailQueue.add(JOB_NAMES.MAIL.SEND_WELCOME, {
      to: event.user.email,
      firstName: event.user.firstName,
    });
  }


  /**
   * onUserNeedsVerification
   * 
   * When a verification email is requested, we queue it.
   */
  @OnEvent('user.needs_verification')
  async onUserNeedsVerification(payload: { email: string; verifyUrl: string }) {
    this.logger.log(`Event 'user.needs_verification' received for: ${payload.email}`);

    await this.mailQueue.add(JOB_NAMES.MAIL.SEND_VERIFICATION, {
      to: payload.email,
      verifyUrl: payload.verifyUrl,
    });
  }


  /**
   * onEmailVerified
   * 
   * Hook for post-verification logic (e.g. badge, initial notification).
   */
  @OnEvent('user.email_verified')
  onEmailVerified(event: EmailVerifiedEvent) {
    this.logger.log(`Event 'user.email_verified' received for userId: ${event.userId}`);
    // Future: push notification or audit log
  }


  /**
   * onPasswordResetRequested
   */
  @OnEvent('user.password_reset_requested')
  async onPasswordResetRequested(event: PasswordResetRequestedEvent) {
    this.logger.log(`Event 'user.password_reset_requested' received for: ${event.email}`);

    await this.mailQueue.add(JOB_NAMES.MAIL.SEND_PASSWORD_RESET, {
      to: event.email,
      resetUrl: event.resetUrl,
    });
  }
}
