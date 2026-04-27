import { UserEntity } from '../../users/core/entities/user.entity';

/**
 * UserRegisteredEvent
 *
 * Domain Event: emitted when a new user successfully completes registration.
 */
export class UserRegisteredEvent {
  constructor(public readonly user: UserEntity) {}
}
