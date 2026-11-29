# eventguru - Complete Project Plan

## 1. DATA MODEL (Prisma Schema)

### Core Tables

**User**
- id (String, PK)
- email (String, unique)
- phone (String, unique)
- passwordHash (String)
- role (enum: OWNER, CLIENT)
- firstName (String)
- lastName (String)
- mustChangePassword (Boolean, default: false)
- createdAt (DateTime)
- updatedAt (DateTime)

**EventPackage**
- id (String, PK)
- name (String) - Blooms, Sparkle, Radiance, Brilliance
- eventType (enum: CIVIL, CHURCH, OTHER)
- basePrice (Decimal)
- baseGuestCount (Int, default: 100)
- inclusions (Json) - array of strings, marked as [PLACEHOLDER]
- photoUrl (String, nullable)
- isActive (Boolean, default: true)
- createdAt (DateTime)
- updatedAt (DateTime)

**AddOn**
- id (String, PK)
- name (String) - floral, photographer, MC, etc.
- price (Decimal)
- unit (String) - "per person", "per event", "hourly", etc.
- createdAt (DateTime)
- updatedAt (DateTime)

**Booking**
- id (String, PK)
- clientId (String, FK -> User)
- packageId (String, FK -> EventPackage)
- eventType (String)
- eventDate (DateTime)
- venue (String)
- expectedGuestCount (Int)
- preferredTheme (String)
- budget (Decimal)
- notes (String)
- status (enum: PENDING, APPROVED, REJECTED, COMPLETED, CANCELLED)
- statusTimeline (Json) - tracks steps: RequestSent, Approved, DownPaymentConfirmed, Preparation, EventDay, Completed
- totalPrice (Decimal, calculated)
- amountPaid (Decimal, default: 0, confirmed payments only)
- remainingBalance (Decimal, calculated)
- rejectionReason (String, nullable)
- createdAt (DateTime)
- updatedAt (DateTime)

**BookingAddOn** (junction table)
- id (String, PK)
- bookingId (String, FK -> Booking)
- addOnId (String, FK -> AddOn)
- quantity (Int, default: 1)

**Payment**
- id (String, PK)
- bookingId (String, FK -> Booking)
- amount (Decimal)
- method (enum: GCASH, BANK_TRANSFER, CASH_ON_VISIT)
- referenceNumber (String)
- proofImageUrl (String, nullable)
- status (enum: PENDING_CONFIRMATION, CONFIRMED, REJECTED)
- rejectionReason (String, nullable)
- createdAt (DateTime)
- updatedAt (DateTime)

**BookingChangeLog**
- id (String, PK)
- bookingId (String, FK -> Booking)
- userId (String, FK -> User) - who made the change
- fieldName (String) - which field changed
- oldValue (String)
- newValue (String)
- changeDescription (String) - human-readable summary
- createdAt (DateTime)

**Notification**
- id (String, PK)
- clientId (String, FK -> User)
- message (String)
- isRead (Boolean, default: false)
- createdAt (DateTime)

**PreparationTask** (for section 3F)
- id (String, PK)
- bookingId (String, FK -> Booking)
- task (String)
- assignedPerson (String, nullable)
- dueDate (DateTime)
- isDone (Boolean, default: false)
- createdAt (DateTime)
- updatedAt (DateTime)

**InventoryItem** (for section 3F)
- id (String, PK)
- name (String)
- quantityAvailable (Int)
- quantityReserved (Int, default: 0)
- createdAt (DateTime)
- updatedAt (DateTime)

**BookingExpense** (for section 3F)
- id (String, PK)
- bookingId (String, FK -> Booking)
- description (String)
- amount (Decimal)
- createdAt (DateTime)

**Setting**
- id (String, PK)
- key (String, unique) - "MAX_EVENTS_PER_DAY", "DOWN_PAYMENT_PERCENTAGE"
- value (String)
- updatedAt (DateTime)

---

## 2. ROUTE STRUCTURE (Next.js App Router)

### Public Routes
- `/` - Home
- `/packages` - Browse packages
- `/packages/[id]` - Package detail + customize
- `/about` - About/Story
- `/gallery` - Gallery
- `/contact` - Contact
- `/login` - Login
- `/register` - Register

### Client Portal Routes (`/client/*`)
- `/client/dashboard` - Dashboard
- `/client/packages/customize/[id]` - Customize & submit booking
- `/client/bookings` - My bookings (list with timeline)
- `/client/bookings/[id]` - Booking detail (payments, change history)
- `/client/payment/[bookingId]` - Make payment
- `/client/schedule` - My events calendar
- `/client/notifications` - Notifications
- `/client/profile` - Profile settings

### Owner Panel Routes (`/owner/*`)
- `/owner/dashboard` - Dashboard (pending approvals, unpaid, next 5 events, this month's total)
- `/owner/packages` - Packages CRUD
- `/owner/add-ons` - Add-ons CRUD
- `/owner/bookings` - All bookings
- `/owner/bookings/[id]` - Booking detail (approve/reject, edit details)
- `/owner/payments` - Payments to confirm
- `/owner/calendar` - Month calendar + list view
- `/owner/clients` - Searchable client list with history
- `/owner/preparation` - Preparation checklists
- `/owner/inventory` - Inventory & expenses
- `/owner/reports` - Reports (booking, schedule, payment, status)
- `/owner/settings` - Settings (max events/day, down payment %, etc.)

### API Routes (`/api/*`)
- Auth: `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/me`
- Packages: `/packages`, `/packages/[id]`
- AddOns: `/add-ons`
- Bookings: `/bookings`, `/bookings/[id]`, `/bookings/[id]/approve`, `/bookings/[id]/reject`, `/bookings/[id]/update`
- Payments: `/payments`, `/payments/[id]/confirm`, `/payments/[id]/reject`
- Schedule: `/schedule` (returns events for calendar)
- Reports: `/reports/bookings`, `/reports/schedule`, `/reports/payments`, `/reports/status`
- Notifications: `/notifications`, `/notifications/[id]/read`
- Clients: `/clients`, `/clients/[id]`
- Preparation: `/preparation`, `/preparation/[id]`
- Inventory: `/inventory`, `/expenses`
- Settings: `/settings`

---

## 3. BUILD ORDER (8 Phases)

### Phase 1: Database + Auth + Roles (Day 1)
1. Create Prisma schema with all tables
2. Create SQLite database
3. Seed initial data (owner, 4 packages, 6 add-ons, 3 sample clients, 5 sample bookings with payments)
4. Auth setup: register, login, session management
5. Middleware: role-based access control (OWNER vs CLIENT)
6. Force password change on first login for owner
7. Test: register as client, login as owner, verify roles block access

### Phase 2: Package Management (Day 1-2)
1. Owner: create, read, update, delete packages
2. Owner: create, read, update, delete add-ons
3. Admin panel for packages and add-ons (mark placeholders)
4. Client: browse packages with cards (4 escalating visual designs)
5. Client: open package detail, see inclusions
6. Test: owner creates package, client browses, customization form works

### Phase 3: Booking Management (Day 2-3)
1. Client: customize package form (guest count, add-ons, theme, notes)
2. Live price calculator
3. Submit booking form (event type, date, venue, guest count, theme, budget, notes)
4. Booking status: PENDING, APPROVED, REJECTED, COMPLETED, CANCELLED
5. Owner: approve/reject booking with reason
6. Owner: edit booking details → triggers change log + notification
7. Prevent duplicate clients (unique email, phone)
8. Schedule conflict check (max events per day)
9. Test: client submits, owner approves, client sees status updated

### Phase 4: Payment Management (Day 3)
1. Payment form: method (GCash, bank transfer, cash on visit), amount, reference, proof image
2. Payment status: PENDING_CONFIRMATION, CONFIRMED, REJECTED
3. Owner: confirm/reject payment with reason
4. Calculate remaining balance automatically
5. Down payment percentage setting (default 30%)
6. Prevent overpayment
7. Show Paid / Partial / Unpaid labels
8. Test: client pays down payment, owner confirms, balance updates

### Phase 5: Schedule + Calendar (Day 4)
1. Owner: month calendar view (color by status), list view with filters
2. Client: same but only their own events
3. Click event to open booking detail
4. Prevent booking when max events/day reached
5. Test: calendar displays correctly, conflicts blocked

### Phase 6: Reports (Day 4-5)
1. Booking report (date range, status filter, totals, CSV export, print layout)
2. Event schedule report
3. Payment report (summary, weekly/monthly sales)
4. Booking status report
5. Each report: filters, totals row, CSV export, print layout with logo header
6. Test: all 4 reports work, CSV exports correctly, print layout clean

### Phase 7: Extras from Section 3F (Day 5)
1. Searchable client list with booking history
2. Preparation checklist per booking (task, assigned person, due date, done checkbox)
3. Materials/decor inventory (item, quantity available, quantity reserved)
4. Expenses per event
5. Materials report
6. Test: client list searchable, preparation tasks tracked, inventory updates

### Phase 8: Design Polish + Animation (Day 5-6)
1. Apply design system (colors, typography, spacing)
2. Responsive layouts (360px, 768px, 1280px)
3. Subtle animations (fade-in, slide-up on scroll, card hover, button press, status timeline)
4. Mobile-first navigation (sidebar collapse on mobile)
5. WCAG AA contrast check
6. Respect prefers-reduced-motion
7. Test: all widths, animations smooth, accessibility OK

---

## 4. TESTING CHECKLIST (End-to-End)

✓ Client registers  
✓ Client browses packages  
✓ Client customizes package (guest count, add-ons, theme)  
✓ Client submits booking  
✓ Owner approves booking  
✓ Client pays down payment  
✓ Owner confirms payment  
✓ Client sees status and balance updated  
✓ Owner updates event details  
✓ Client receives notification  
✓ Both see event on schedule  
✓ Owner generates all 4 reports and exports one as CSV  
✓ Client cannot open owner pages  
✓ Second booking on full date is blocked  
✓ Duplicate email/phone rejected  
✓ Site looks right at 360px, 768px, 1280px widths  

---

## 5. TECH STACK

- **Framework**: Next.js 15+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: Prisma ORM + SQLite
- **Auth**: NextAuth.js or custom sessions with secure cookies
- **Animation**: Framer Motion (with prefers-reduced-motion support)
- **Icons**: Lucide React
- **UI Components**: Custom components with Tailwind
- **Fonts**: Cormorant Garamond (headings), Nunito (body)
- **Image upload**: Simple file upload (store in /public/uploads)

---

## 6. ENV VARIABLES & SEED DATA

**Required ENV Variables:**
```
DATABASE_URL=file:./prisma/dev.db
NEXTAUTH_SECRET=<random string>
OWNER_TEMP_PASSWORD=<temporary password>
```

**Seed Data (prisma/seed.ts):**
- Owner account: e.eventguru@gmail.com / {OWNER_TEMP_PASSWORD}
- 4 packages with [PLACEHOLDER] inclusions
- 6 add-ons (floral, photographer, MC, sound system, lighting, videography)
- 3 sample clients with realistic data
- 5 sample bookings in different statuses (PENDING, APPROVED, PENDING_PAYMENT, COMPLETED)
- 3 payments (1 pending, 1 confirmed, 1 rejected)
- 2 settings: MAX_EVENTS_PER_DAY=2, DOWN_PAYMENT_PERCENTAGE=30

---

## 7. DESIGN PRINCIPLES (See DESIGN.md)

- **Palette**: Warm off-white background (#FAF7F2), teal (#5FB8C4, #2F7F8A), sage (#8FB596, #5F8A66), muted coral (#D9776B)
- **Typography**: Cormorant Garamond (headings) + Nunito (body/UI)
- **Spacing**: Generous white space, mobile-first
- **Animations**: 200-400ms, ease-out, respect prefers-reduced-motion
- **Package cards**: Escalating visual richness (Blooms simple, Sparkle dots, Radiance rings, Brilliance gradient)
- **Status timeline**: Mirrors real Mr. E workflow (inquiry → approval → down payment → prep → event day → done)
- **Owner dashboard**: Calendar + pending items first, dense but readable
- **Coral usage**: Only for actions needed (pending payment, approval, errors)

---

## 8. README CONTENTS

- Install: `npm install && npx prisma migrate dev && npm run seed && npm run dev`
- Owner account: e.eventguru@gmail.com / {OWNER_TEMP_PASSWORD}
- Client test accounts seeded with bookings
- Settings page: adjust max events/day, down payment %, edit all packages/add-ons
- Support: 0977 186 2707 | e.eventguru@gmail.com
