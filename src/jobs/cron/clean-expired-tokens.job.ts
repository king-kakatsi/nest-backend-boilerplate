import { Injectable, Logger, Inject } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { IUserRepository, USER_REPOSITORY } from '../../modules/users/core/repositories/user.repository.interface';

// _____________________________________________________________________________
// __________________________ CLEAN EXPIRED TOKENS JOB _________________________


/**
 * CleanExpiredTokensJob
 *
 * Infrastructure - Scheduled task: Runs periodically to cleanup expired 
 * security tokens from the database.
 */
@Injectable()
export class CleanExpiredTokensJob {
  private readonly logger = new Logger(CleanExpiredTokensJob.name);

  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository
  ) {}


  /**
   * handle
   * 
   * Executes every day at 2 AM.
   */
  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  async handle() {
    this.logger.log('Running scheduled job: CleanExpiredTokensJob...');
    
    // In a real implementation, we would call a repository method like:
    // await this.userRepository.clearExpiredTokens(new Date());
    
    this.logger.log('CleanExpiredTokensJob completed.');
  }
}
