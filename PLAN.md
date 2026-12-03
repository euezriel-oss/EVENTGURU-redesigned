# eventguru — Implementation Plan

This document tracks the existing Next.js 15 + Prisma + SQLite system. It supersedes the original two-role, price-led build plan.

## 1. Established architecture

- **Frontend:** Next.js App Router, React 19, TypeScript, Tailwind CSS, Lucide icons, and restrained Framer Motion/CSS transitions.
- **Persistence:** Prisma ORM with SQLite and versioned migrations. Existing data must be preserved during review work.
- **Authentication:** signed session cookies, middleware route protection, and API-level ownership/role checks.
- **Roles:** `MASTER_ADMIN`, `SUB_ADMIN`, and `CLIENT`.
- **Design:** `DESIGN.md` defines the linen/teal/sage palette, typography, motion, and accessibility requirements.

## 2. Data model

The Prisma schema contains 20 models grouped by responsibility:

- Identity: `User`, `Setting`.
- Catalog: `EventPackage`, `AddOn`.
- Events: `Booking`, `BookingAddOn`, `BlockedDate`, `BookingChangeLog`, `CancellationAgreement`.
- Money: `Payment`, `Receipt`, `BookingExpense`.
- Communication: `ChatThread`, `ChatMessage`, `Notification`, `SubAdminNotification`, `EmailOutbox`.
- Delivery and feedback: `PreparationTask`, `InventoryItem`, `Rating`.

Nullable booking `totalPrice` and `remainingBalance` values mean **Not set**, not zero. Package `basePrice` and add-on `price` are nullable and hidden unless the owner enables **Show package prices** (default OFF). Public pages must not contain hard-coded package prices.

## 3. Role scope

### Client

Register; browse packages; check availability; submit package or custom requests; accept the cancellation agreement; upload private reference/payment images; use booking chat; follow status and change history; pay; download receipts; view personal schedule and notifications; cancel; and rate completed events.

### Master admin

Manage all client features on behalf of the business plus packages, add-ons, bookings, agreed totals, approvals, blocked dates, payments, receipts, reports, clients, preparation, inventory, expenses, ratings, chat, sub-admins, notifications, and settings.

### Sub-admin

Read the limited event information needed for coordination and receive sub-admin notifications. Do not expose client contact details, budgets, notes, payments, receipts, or owner-only mutations. Schedule responses are limited to approved/completed events and explicitly selected fields.

## 4. Booking and payment rules

1. There is exactly **one approved event per date**; the setting is not an owner override.
2. Past dates and owner-blocked dates are unavailable. Pending requests do not hold dates.
3. Approval uses a conflict check. Competing pending requests become `DATE_UNAVAILABLE` and their clients are notified.
4. The cancellation agreement is required. Its version and compensation amount are recorded with the booking.
5. Pending cancellation is free. Approved cancellation becomes `CANCELLED_WITH_FEE`, releases the date, and uses the editable Settings fee (default 2000). The owner may waive it with a reason.
6. Payments require an approved booking and an agreed total. Pending and confirmed payments count when preventing overpayment.
7. Confirmed payments update balances and create sequential receipts. Reports distinguish unset totals from numeric zero.
8. Owner booking updates write change logs and notify the client. Completion enables the client's rating flow.

## 5. Application areas

### Public

`/`, `/packages`, `/packages/[id]`, `/about`, `/gallery`, `/contact`, `/login`, `/register`.

### Client portal

Dashboard, package/custom booking forms, bookings and details, payments, schedule, chat, receipts, notifications, and profile.

### Master-admin portal

Dashboard, packages, bookings and details, payments, calendar, chat, clients, preparation, inventory/expenses, reports, receipts, ratings, sub-admins, notifications, and settings.

### Sub-admin portal

Dashboard, schedule, limited event details, and notifications. No data-changing controls.

### API groups

Authentication, packages, add-ons, availability, blocked dates, bookings and lifecycle actions, payments and confirmation, receipts, chat, ratings, notifications, schedule, reports, owner operations, settings, sub-admin management, and sub-admin notifications.

## 6. Review-and-finish sequence

1. **Safety net:** preserve the baseline, run build and lint, fix only concrete failures.
2. **Rule cleanup:** remove public/hard-coded prices, lock seed data to one event daily, remove real passwords, and align documentation.
3. **Privacy:** move sensitive uploads outside `public`, authorize file streaming, and enforce sub-admin field/route restrictions.
4. **Missing features:** public approved ratings, one general inquiry thread per client, and Manila-time weekly reports with nullable-total handling.
5. **Polling:** one shared notification/chat-count poll, visibility pausing, and a separate open-chat refresh only.
6. **Automated verification:** Vitest API tests on a separate SQLite database covering workflows, conflicts, cancellation, payments, authorization, private files, hidden prices, and duplicate registration.
7. **Design verification:** responsive checks at 360/768/1280, reduced motion, contrast, calm cancellation UI, and Playwright screenshots.
8. **Demo readiness:** deterministic demo seed, demo script, SMTP/outbox guide, and fresh-clone setup verification.

## 7. Verification checklist

- [ ] Build and lint pass.
- [ ] Package and custom-plan end-to-end flows pass.
- [ ] One-event, blocked-date, past-date, and competing-request rules pass.
- [ ] Cancellation fee, payment, confirmation, and waiver rules pass.
- [ ] Payment preconditions and pending-payment overpayment protection pass.
- [ ] Anonymous/client/sub-admin/master-admin permission matrices pass for every API route.
- [ ] Clients cannot access another client's booking, chat, receipt, or private upload.
- [ ] Hidden-price responses never expose package/add-on prices.
- [ ] Duplicate email and phone registration are rejected.
- [ ] No horizontal page overflow at 360px, 768px, or 1280px; data tables scroll locally.
- [ ] Motion is 200–400ms, gentle, and disabled for reduced-motion users.
- [ ] Seed creates a complete demonstration without package prices or real credentials in documentation.

## 8. Environment and seed safety

Copy `.env.example` to `.env`; do not print or commit `.env`. Temporary login passwords come from the example placeholders and must be changed on first login. Run schema changes through Prisma migrations. Use a separate test database for automated tests and never reset the development database during testing.
