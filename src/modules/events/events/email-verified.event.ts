/**
 * EmailVerifiedEvent
 *
 * Domain Event: emitted when a user verifies their email address.
 */
export class EmailVerifiedEvent {
  constructor(public readonly userId: string) {}
}
