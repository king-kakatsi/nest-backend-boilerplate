/**
 * QUEUE_NAMES
 *
 * List of available BullMQ queues in the application.
 */
export const QUEUE_NAMES = {
  MAIL: 'mail_queue',
  NOTIFICATIONS: 'notifications_queue',
} as const;


/**
 * JOB_NAMES
 *
 * List of specific job types processed within the queues.
 */
export const JOB_NAMES = {
  MAIL: {
    SEND_WELCOME: 'send_welcome_email',
    SEND_VERIFICATION: 'send_verification_email',
    SEND_PASSWORD_RESET: 'send_password_reset_email',
  },
  NOTIFICATIONS: {
    SEND_PUSH: 'send_push_notification',
    SEND_WEBHOOK: 'send_webhook_event',
  },
} as const;
