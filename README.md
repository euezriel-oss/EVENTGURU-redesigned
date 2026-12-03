# eventguru

Event management for **E.L.A. Wedding & Event Decors**, built with Next.js 15, TypeScript, Prisma, SQLite, and Tailwind CSS.

## Quick start

Requirements: Node.js 20+ and npm 10+.

```bash
npm install
cp .env.example .env       # Windows: copy .env.example .env
npx prisma migrate deploy
npm run seed
npm run dev
```

Open `http://localhost:3000`. Fill in the local `.env` values before starting; never commit that file. Temporary login passwords are documented as placeholders in `.env.example` and must be changed at first login. No real account password is stored in this README.

## Roles

- **MASTER_ADMIN** — Mr. E's full administration portal: packages, bookings, agreed totals, payments, receipts, reports, clients, preparation, inventory, settings, ratings, chat, and sub-admin management.
- **SUB_ADMIN** — a limited event-schedule and notification view for coordination staff. It is not an owner-equivalent role.
- **CLIENT** — package and custom-plan requests, availability, booking status, cancellation agreement, payments, receipts, chat, schedule, notifications, profile, and ratings.

Role checks are enforced by the middleware and API handlers; hiding a link is not treated as authorization.

## Core workflow

1. A client registers and checks the availability calendar.
2. The client accepts the cancellation agreement and submits either a package request or a custom plan.
3. Pending requests do not reserve a date. Mr. E approves one event per date; competing requests are marked unavailable and notified.
4. Mr. E discusses details in chat and sets the booking's **agreed total**. Package prices are not calculated for the client.
5. The client submits a payment and proof. Mr. E confirms or rejects it; confirmed payments update the balance and issue receipts.
6. Booking edits create change-log entries and client notifications. Preparation, schedule, completion, and ratings continue from the same booking.

## Business rules

- **One approved event per day.** Owner-blocked dates and past dates cannot be booked.
- Package and add-on prices are hidden by default. The Settings switch **“Show package prices”** defaults to OFF; public pages contain no hard-coded package prices.
- A booking total is `null` until Mr. E sets the agreed total. It is not derived from a package or add-on estimate.
- Clients must accept the cancellation agreement before requesting an event.
- Cancelling a pending request is free. Cancelling an approved event uses the editable cancellation compensation in Settings (default **2000**) unless Mr. E waives it with a reason.
- Payments require an approved booking and an agreed total. Pending and confirmed payments count toward overpayment prevention.
- Receipts, ratings, notifications, chat, and sub-admin alerts remain attached to their related account or booking.

## Included modules

- Public home, packages, gallery, about, contact, login, and registration
- Package and fully custom event requests with reference photos
- Availability calendar and owner-blocked dates
- Booking approval/rejection, detail editing, status timeline, cancellation, and completion
- GCash, bank-transfer, and cash-on-visit payment submissions
- Payment confirmation, receipts, and balance tracking
- Booking chat and notifications
- Client ratings with owner replies and homepage visibility controls
- Master-admin reports, client directory, preparation tasks, inventory, and expenses
- Sub-admin event views, in-app alerts, and email-outbox support
- Owner-managed sub-admin accounts and settings

## Useful commands

```bash
npm run dev          # development server
npm run build        # production build and type check
npm run lint         # ESLint
npm test             # isolated API tests (test SQLite database only)
npm run test:visual  # isolated Playwright/axe checks and screenshots
npm run seed         # add the deterministic demo records without deleting data
npm run migrate      # apply/create a local Prisma migration during development
npm run migrate:deploy # apply committed migrations on a fresh/deployed database
npm run migrate-uploads # move legacy public uploads to authorized private files
```

`npm run seed` is additive and non-destructive: fixed demo IDs prevent duplicates, while existing records, credentials, and settings are preserved. See `DEMO.md` for accounts, the fixed timeline, and a complete walkthrough. Use a new empty database for a pristine demonstration; do not reset the development database.

## Project map

```text
app/                 Next.js pages and API route handlers
components/          Shared portal, booking, calendar, chat, and report UI
lib/                 Sessions, Prisma, settings, uploads, mail, and helpers
prisma/schema.prisma Three roles and 20 data models
prisma/migrations/   Versioned SQLite migrations
prisma/seed.ts       Demonstration data
public/              Public brand and gallery assets
PLAN.md              Current implementation plan and verification checklist
DESIGN.md            Visual system and accessibility rules
DEMO.md              Deterministic demo accounts and guided workflows
EMAIL.md             SMTP delivery and local outbox behavior
tests/               Isolated Vitest API suites
scripts/visual-check.mjs Isolated responsive and accessibility browser audit
screenshots/         Generated visual verification screenshots and report
```

## Configuration and privacy

Copy `.env.example` to `.env` and provide the database URL, session secret, application URL, and temporary account passwords. Optional SMTP configuration is documented in `EMAIL.md` when email delivery is enabled.

Payment proofs, chat photos, and custom-plan reference photos are private user data. They are stored in `private-uploads/` and served through `/api/files/<kind>/<filename>` only to Mr. E or the owning client; sub-admins and anonymous visitors cannot open them. Package and gallery imagery remains public. Run `npm run migrate-uploads` once after upgrading an existing installation to move legacy files and rewrite their database URLs.

## Design

The interface uses warm linen (`#FAF7F2`), teal, sage, charcoal, Cormorant Garamond headings, and Nunito body text. Coral is reserved for items requiring action. Motion is subtle and respects `prefers-reduced-motion`; layouts target 360px, 768px, and 1280px and wider.

## Contact

eventguru — E.L.A. Wedding & Event Decors  
Bacolod City, Negros Occidental, Philippines  
0977 186 2707 · e.eventguru@gmail.com
