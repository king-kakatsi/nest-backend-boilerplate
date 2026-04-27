import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { ConfigService }                from '@nestjs/config';
import { EventEmitter2 }                from '@nestjs/event-emitter';
import * as crypto                      from 'crypto';

import {
  IUserRepository,
  USER_REPOSITORY,
}                      from '../../../users/core/repositories/user.repository.interface';



// _____________________________________________________________________________
// __________________________ EMAIL VERIFICATION USE CASES _____________________


/**
 * SendVerificationEmailUseCase
 *
 * Generates a verification token and dispatches the email to the user.
 */
@Injectable()
export class SendVerificationEmailUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async execute(userId: string, email: string): Promise<void> {
    const token     = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const expiry    = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    await this.userRepository.setEmailVerificationToken(userId, tokenHash, expiry);

    // Note: Here we could emit a specific verification event, but for now
    // we'll use a direct internal flow or a generic notification event.
    // To follow the same pattern as register:
    const prefix    = this.configService.get<string>('app.prefix');
    const version   = this.configService.get<string>('app.version').replace('v', '');
    const appUrl    = this.configService.get<string>('app.url');
    const verifyUrl = `${appUrl}/${prefix}/v${version}/auth/verify-email?token=${token}`;

    // Normally we'd have a 'user.verification_requested' event
    // this.eventEmitter.emit('user.verification_requested', { email, verifyUrl });
    
    // For now, let's keep it consistent:
    this.eventEmitter.emit('user.needs_verification', { email, verifyUrl });
  }
}


/**
 * VerifyEmailUseCase
 *
 * Validates the token and marks the user's email as verified.
 */
@Injectable()
export class VerifyEmailUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(token: string): Promise<{ message: string }> {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const user      = await this.userRepository.findByEmailVerificationToken(tokenHash);

    if (!user) {
      throw new BadRequestException('Invalid or expired verification token');
    }

    if (!user.emailVerificationExpiry || user.emailVerificationExpiry < new Date()) {
      throw new BadRequestException('Verification token has expired');
    }

    await this.userRepository.markEmailVerified(user.id);
    await this.userRepository.clearEmailVerificationToken(user.id);

    return { message: 'Email verified successfully' };
  }
}


// ____________________ END - EMAIL VERIFICATION USE CASES _____________________
// _____________________________________________________________________________
