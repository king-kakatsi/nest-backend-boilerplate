import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { ConfigService }                from '@nestjs/config';
import { EventEmitter2 }                from '@nestjs/event-emitter';
import * as bcrypt                      from 'bcryptjs';
import * as crypto                      from 'crypto';

import {
  IUserRepository,
  USER_REPOSITORY,
}                      from '../../../users/core/repositories/user.repository.interface';
import { PasswordResetRequestedEvent } from '../../../../modules/events/events/password-reset-requested.event';


// _____________________________________________________________________________
// __________________________ PASSWORD RESET USE CASES _________________________


/**
 * ForgotPasswordUseCase
 *
 * Generates a password reset token and sends the recovery email.
 * Returns a generic message to prevent user enumeration.
 */
@Injectable()
export class ForgotPasswordUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async execute(email: string): Promise<{ message: string }> {
    const message = 'If this email exists, a reset link has been sent';
    const user    = await this.userRepository.findByEmail(email);

    if (!user) return { message };

    const token     = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const expiry    = new Date(Date.now() + 60 * 60 * 1000); // 1h

    await this.userRepository.setPasswordResetToken(user.id, tokenHash, expiry);

    const clientUrl = this.configService.get<string>('app.clientUrl');
    const resetUrl  = `${clientUrl}/reset-password?token=${token}`;

    this.eventEmitter.emit('user.password_reset_requested', new PasswordResetRequestedEvent(user.email, resetUrl));

    return { message };
  }
}


/**
 * ResetPasswordUseCase
 *
 * Validates the reset token and updates the user's password.
 */
@Injectable()
export class ResetPasswordUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(token: string, newPassword: string): Promise<{ message: string }> {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const user      = await this.userRepository.findByPasswordResetToken(tokenHash);

    if (!user) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    if (!user.passwordResetExpiry || user.passwordResetExpiry < new Date()) {
      throw new BadRequestException('Reset token has expired');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await this.userRepository.updatePassword(user.id, passwordHash);
    await this.userRepository.clearPasswordResetToken(user.id);
    await this.userRepository.setRefreshToken(user.id, null);

    return { message: 'Password reset successfully' };
  }
}


// ______________________ END - PASSWORD RESET USE CASES _______________________
// _____________________________________________________________________________
