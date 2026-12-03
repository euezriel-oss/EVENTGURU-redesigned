# Demonstration guide

This project includes a repeatable, additive demonstration dataset covering the public site, client workflows, owner operations, and the restricted sub-admin view.

## Fresh local setup

Requirements: Node.js 20+ and npm 10+.

```bash
npm ci
copy .env.example .env       # macOS/Linux: cp .env.example .env
npx prisma migrate deploy
npm run seed
npm run dev
```

Open `http://localhost:3000`.

Before seeding, fill the local `.env` using the temporary placeholders and variable names in `.env.example`. Never commit `.env` or paste its contents into documentation, logs, issues, or screenshots. `npm run seed` requires all three temporary-password variables.

### Seed safety and repeatability

- The seed uses fixed demo IDs and event dates and does not depend on the current day.
- It uses `upsert`; rerunning it does not create duplicate demo records.
- It contains **no table wipes or `deleteMany` calls**.
- Existing records, credentials, and settings are preserved. The seed does not reset an existing account's password or overwrite its configuration.
- Because existing records are preserved, rerunning the seed does not undo edits made during a demonstration. Use a new empty database for a pristine demonstration, not a destructive reset of the development database.
- Demo payments, receipts, messages, expenses, and ratings are fictional. They are not real financial or client records.

## Demo accounts

Passwords are intentionally not listed here. Use the corresponding temporary value from your local `.env`, originally copied from `.env.example`.

| Role | Sign-in email | Temporary-password variable | First-login behavior |
| --- | --- | --- | --- |
| Master admin | `e.eventguru@gmail.com` | `OWNER_TEMP_PASSWORD` | Password change required |
| Sub-admin | `demo-sub-admin@example.test` | `SUB_ADMIN_TEMP_PASSWORD` | Password change required |
| Client — Maria | `maria.demo@example.test` | `CLIENT_TEMP_PASSWORD` | Change the temporary password from the profile before real use |
| Client — John | `john.demo@example.test` | `CLIENT_TEMP_PASSWORD` | Same shared demo-client temporary password |
| Client — Anne | `anne.demo@example.test` | `CLIENT_TEMP_PASSWORD` | Same shared demo-client temporary password |

Use a unique local password after the first sign-in. Do not reuse a real account password for a demonstration.

## Fixed demo timeline

The data represents a snapshot around **15 January 2027**. Event dates are fixed rather than relative to the machine clock:

| Record | Client | State | Event date | What it demonstrates |
| --- | --- | --- | --- | --- |
| Brilliance package | Maria | Approved | 14 Feb 2027 | Agreed total, 30% confirmed down payment, outstanding balance, add-on, details-confirmed chat, preparation, and receipt |
| Radiance package | John | Completed | 5 Jan 2027 | Fully paid balance, two payments/receipts, public five-star rating, and owner reply |
| Sparkle package | Anne | Pending | 29 Jan 2027 | Unknown agreed total (`Not set`, not zero), open booking chat, and free pending withdrawal |
| Blooms package | Maria | Cancelled | 1 Mar 2027 | Pending-request withdrawal with no compensation |
| Radiance package | John | Cancelled with fee | 16 Mar 2027 | Approved-event compensation and pending cancellation-fee payment |
| Custom rustic-boho plan | Anne | Approved | 5 Feb 2027 | No package, custom decor wishes, agreed total, add-ons, preparation, expenses, and booking chat |

Anne also has a separate **inquiry thread** without a booking. The calendar includes two blocked dates. Inventory, preparation tasks, expenses, notifications, sub-admin alerts, and public/private rating examples are included.

The seed does not invent private proof/reference files. Upload a small test image through the owning client's real workflow when verifying private-file authorization.

## Suggested walkthrough

### 1. Public and registration

1. Visit Home, Packages, Gallery, About, and Contact at desktop and mobile widths.
2. Confirm package/add-on prices are not exposed while **Show package prices** is off.
3. Open a package and inspect availability. Pending requests do not block a date; approved events and blocked dates do.
4. Register a new test client with a unique example email and phone. Try the same email or phone again to verify the duplicate-account response.

### 2. Pending package request — Anne

1. Sign in as Anne and open the pending Sparkle booking.
2. Confirm the financial display says **Not set** for the unknown total and balance.
3. Open the booking chat and review Mr. E's message.
4. Open **Withdraw request**, review the calm no-charge explanation, then dismiss it with Escape. Focus should return to the trigger.
5. In a separate owner session, set an agreed total only after discussing details in chat. Approve the request and verify Anne's updated status.

### 3. Approved package and payments — Maria

1. Sign in as Maria and open the approved Brilliance booking.
2. Review the agreed total, confirmed paid amount, remaining balance, add-on, timeline, and receipt.
3. Submit a payment only with demonstration details. Cash-on-visit does not require proof; GCash/bank-transfer proof must be an allowed image within the size limit.
4. As the owner, confirm or reject the pending payment. Verify that confirmed payments update the balance and issue receipts, and overpayment is rejected.
5. Open **Cancel event** without submitting to review the compensation explanation. Use a disposable demo booking if actually testing cancellation.

### 4. Custom plan and private photos — Anne

1. Review Anne's approved custom plan: no package is required, and the agreed total is owner-set.
2. Create another custom request with decor wishes and a reference photo.
3. Confirm the photo URL uses `/api/files/reference/...`, not a public static path.
4. Verify the owner and owning client can open it; another client, a sub-admin, and an anonymous visitor cannot.
5. Reuse Anne's inquiry chat and confirm it remains separate from booking threads.

### 5. Owner operations

1. Review Dashboard, Bookings, Calendar, Payments, Receipts, Chat, Packages, Clients, Preparation, Inventory, Ratings, Reports, and Settings.
2. In Reports, compare bookings, payments, and schedule views. Weekly/monthly totals distinguish unknown revenue (`Not set`) from legitimate zero.
3. Apply a date filter and export CSV. At 360px, the results table scrolls inside its own labeled region rather than widening the page.
4. Send a site notification to the demo sub-admin. With SMTP blank, verify the local outbox fallback; see `EMAIL.md`.
5. Confirm the public homepage shows only the rating marked public.

### 6. Restricted sub-admin

1. Sign in as the demo sub-admin.
2. Confirm access is limited to the schedule/dashboard and notifications.
3. Verify no client financial details, private files, payment controls, owner settings, package controls, or sub-admin management are exposed.
4. Directly visiting owner APIs/pages must not turn the sub-admin into an owner-equivalent role.

## Verification commands

```bash
npm test          # isolated Vitest API suite; uses prisma/eventguru-test.db only
npm run test:visual  # isolated browser/axe audit; uses prisma/eventguru-visual.db only
npm run build     # production compile, lint, and type check
```

For a new Playwright installation, run `npx playwright install chromium` first. `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` may optionally point to an existing Chromium executable. Visual screenshots and `visual-audit.json` are written to `./screenshots`.

The API and visual suites delete only their own guarded test artifacts before setup. They never use the development database or private development uploads.
