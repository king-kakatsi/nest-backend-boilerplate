# Mail API Guide

## Overview
The Mail module provides a centralized service for sending emails across the application. It simplifies communication tasks like account verification, password resets, and transactional notifications by abstracting the complexities of external email providers.

## Use Cases
- Sending account verification links.
- Delivering password reset tokens.
- Dispatching administrative alerts or system notifications.

## Prerequisites
- A valid API key from a supported provider (SendGrid or Resend).
- The `MAIL_PROVIDER` environment variable set to your chosen strategy.

## Usage Instructions

### Step 1: Integrated Verification Email
**Functionality**: Automatically triggered during signup if enabled.

**Backend Process**:
```typescript
mailService.sendVerificationEmail(user.email, verificationToken);
```

**What happens**: The system selects the configured provider strategy, resolves the verification template, and dispatches the email asynchronously via the provider's API.

---

### Step 2: Manual Notification Dispatch
**Backend Service Call**: Use this within your custom modules to send notifications.

**Example Input**:
```json
{
  "to": "customer@example.com",
  "subject": "Order Shipped",
  "template": "shipping-confirmation",
  "context": {
    "orderId": "12345",
    "trackingLink": "https://..."
  }
}
```

## Data Flow Diagram
```mermaid
flowchart TD
    Trigger[Account Event / Manual Call] --> Service[MailService]
    Service --> Resolver[Template Resolver]
    Resolver --> Strategy{Configured Provider}
    Strategy -->|SendGrid| SG_API[SendGrid SDK]
    Strategy -->|Resend| RE_API[Resend SDK]
    SG_API --> Delivery[Email Delivered]
    RE_API --> Delivery
```

## Common Issues
- **Emails ending in Spam**: Ensure your domain is verified in the provider's dashboard (SPF/DKIM records).
- **Delivery Failures**: Check if your SMTP/API credentials are correct and if the `FROM_EMAIL` matches the verified sender in your provider account.
