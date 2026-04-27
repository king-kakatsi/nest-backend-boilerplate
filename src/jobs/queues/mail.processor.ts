import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUE_NAMES, JOB_NAMES } from '../jobs.constants';
import { MailService } from '../../modules/mail/application/mail.service';

// _____________________________________________________________________________
// _______________________________ MAIL PROCESSOR ______________________________


/**
 * MailProcessor
 *
 * Infrastructure adapter (Consumer): handles asynchronous email delivery jobs 
 * from the 'mail' queue. This prevents heavy SMTP operations from blocking 
 * the main HTTP request loop.
 */
@Processor(QUEUE_NAMES.MAIL)
export class MailProcessor extends WorkerHost {
  private readonly logger = new Logger(MailProcessor.name);

  constructor(private readonly mailService: MailService) {
    super();
  }


  /**
   * process
   * 
   * Orchestrates job execution based on the job name.
   */
  async process(job: Job<any, any, string>): Promise<any> {
    this.logger.debug(`Processing job ${job.id} of type ${job.name}...`);

    switch (job.name) {
      case JOB_NAMES.MAIL.SEND_WELCOME:
        return this.mailService.sendWelcome(job.data.to, job.data.firstName);

      case JOB_NAMES.MAIL.SEND_VERIFICATION:
        return this.mailService.sendEmailVerification(job.data.to, job.data.verifyUrl);

      case JOB_NAMES.MAIL.SEND_PASSWORD_RESET:
        return this.mailService.sendPasswordReset(job.data.to, job.data.resetUrl);

      default:
        this.logger.warn(`Unknown job type: ${job.name}`);
        return;
    }
  }
}
