/**
 * PasswordResetRequestedEvent
 *
 * Domain Event: emitted when a user requests a password reset.
 */
export class PasswordResetRequestedEvent {
  constructor(
    public readonly email: string,
    public readonly resetUrl: string,
  ) {}
}
