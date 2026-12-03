# Email delivery

eventguru sends operational email through `lib/email.ts`. In-app notifications continue to work whether or not SMTP is configured.

## Demonstration-safe default

Leave the SMTP settings blank in `.env` for local demonstrations. When SMTP is incomplete:

- No external email is sent.
- The message is saved in `EmailOutbox` with `PENDING` status.
- The recipient, subject, and plain-text body are printed to the local server console.
- The sending function reports that delivery did not occur; the related in-app workflow is not rolled back.

Use only demonstration recipients when testing locally. Server logs may contain message content, so do not share production logs publicly.

## SMTP configuration

Copy `.env.example` to `.env`, then provide the values supplied by your email provider:

| Variable | Purpose | Typical value |
| --- | --- | --- |
| `SMTP_HOST` | SMTP server hostname | Provider-specific |
| `SMTP_PORT` | SMTP submission port | `587` for STARTTLS, `465` for implicit TLS |
| `SMTP_SECURE` | Use implicit TLS | `false` for port 587, `true` for port 465 |
| `SMTP_USER` | SMTP login / sending account | Provider-specific |
| `SMTP_PASS` | SMTP password or app password | Provider-specific; never commit it |
| `SMTP_FROM` | Display name and authorized sender address | Provider-specific |

All of `SMTP_HOST`, `SMTP_USER`, and `SMTP_PASS` must be present before the app attempts SMTP delivery. If any is missing, the app uses the local outbox fallback instead.

For Gmail and similar providers, use an app-specific password where required rather than the account's normal sign-in password. Configure SPF, DKIM, and DMARC with the provider/domain owner for production delivery; those DNS steps are outside this application.

## Delivery records and failures

- Successful delivery creates an `EmailOutbox` row with `SENT` status and a sent timestamp.
- An SMTP error creates a `FAILED` row with the provider error and returns `false` to the caller.
- A successful row means the SMTP server accepted the message, not that the recipient opened it.
- There is no automatic background retry worker. Review failed rows and resend through the relevant owner workflow after correcting the provider configuration.
- Sub-admin message logs distinguish emailed messages from outbox-only messages.

## Verification

1. Start with SMTP blank and trigger a non-destructive owner-to-demo-sub-admin message. Confirm the in-app notification and `PENDING` outbox row; confirm no external delivery is claimed.
2. Configure a provider-approved test mailbox and restart the server.
3. Send to that test mailbox, then confirm the `SENT` outbox row and actual receipt, including spam-folder checks.
4. Intentionally use an invalid test configuration only in a disposable environment; confirm the app records `FAILED` without losing the in-app notification.

Never place SMTP credentials, real account passwords, or the contents of `.env` in source control, screenshots, documentation, issue reports, or test fixtures.
