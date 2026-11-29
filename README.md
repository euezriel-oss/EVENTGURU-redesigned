# eventguru - E.L.A. Wedding & Event Decors

## Complete Event Management System for Mr. E

A full-stack Next.js application for managing wedding and event coordination services in Bacolod City, Philippines. Built for Edson Lumajen Azuelo (Mr. E), owner of eventguru - E.L.A. Wedding & Event Decors.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+ and npm 10+
- Git (optional)

### Installation & First Run

```bash
# 1. Install dependencies
npm install

# 2. Run database migrations
npx prisma migrate dev

# 3. Seed initial data
npm run seed

# 4. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔐 Test Accounts

### Owner Account (Mr. E)
- **Email**: `e.eventguru@gmail.com`
- **Password**: `EventGuru2024!`
- **Role**: Full administrative access
- **First Login**: You will be prompted to change the temporary password

### Sample Client Accounts
- **Email**: `client1@example.com` | **Password**: `Client123!`
- **Email**: `client2@example.com` | **Password**: `Client123!`
- **Email**: `client3@example.com` | **Password**: `Client123!`

---

## 📦 Packages & Pricing

### Four All-Inclusive Tiers (100 guests base)

1. **Blooms** (Civil Wedding) - ₱105,000
2. **Sparkle** (Church Wedding) - ₱160,000
3. **Radiance** (Church Wedding) - ₱195,000
4. **Brilliance** (Church Wedding) - ₱305,000
   - Full church floral décor, 3-layer cake, photo/video, LED wall, perfume bar, bridal car, gown/suit entourage, 5 coordinators, and more!

### Add-On Services
- Floral Arrangement: ₱5,000
- Professional Photographer: ₱8,000
- Master of Ceremonies: ₱3,000
- Sound System & DJ: ₱6,000
- Professional Lighting: ₱4,000
- Videography Service: ₱7,000

---

## 🎯 Core Features

### Client Portal
- **Browse & Customize Packages**: Adjust guest count, select add-ons, see live price estimate
- **Submit Booking Requests**: Choose date, venue, theme, notes
- **6-Step Status Timeline**: Request Sent → Approved → Down Payment → Preparation → Event Day → Completed
- **Payment Submission**: GCash, Bank Transfer, or Cash on Visit with reference tracking
- **Change History Log**: Track all event detail updates made by Mr. E
- **Real-time Notifications**: Get notified when Mr. E approves bookings or updates details
- **Event Schedule Calendar**: View your upcoming events

### Owner Administration Panel (Mr. E)
- **Dashboard Overview**: Pending approvals, unpaid balances, next 5 events, monthly sales
- **Booking Management**: Approve/reject requests, edit event details (auto-creates change log + notification)
- **Payment Confirmation**: Verify GCash/bank transfers submitted by clients
- **Event Calendar**: Month view + list view of all scheduled events
- **Reports**: Booking, Event Schedule, Payment, Status reports with date filters and CSV export
- **Client Directory**: Searchable list with booking history
- **Preparation Checklists**: Tasks per event (assigned person, due date, done checkbox)
- **Inventory & Expenses**: Track materials, quantities reserved, event expenses
- **System Settings**: Max events per day (default: 2), Down payment % (default: 30%)

---

## 🛡️ Business Rules & Validations

### Booking Workflow
1. Client registers → browses packages → customizes → submits booking
2. System checks: date conflict (max 2 events/day), duplicate email/phone
3. Owner approves → client pays 30% down payment → owner confirms
4. Owner can edit details anytime → creates change log → client notified
5. Timeline advances through 6 steps to completion

### Payment Rules
- Down payment: 30% of total (adjustable in settings)
- Client cannot overpay remaining balance
- Payments pending verification until owner confirms
- Balance updates automatically on confirmation

### Schedule Conflicts
- Maximum 2 events per day (adjustable in settings)
- Booking submission blocked if date is full
- Owner can override via settings

### Security
- Role-based access control (OWNER vs CLIENT)
- Secure session cookies with HMAC-SHA256 signing
- Server-side validation on all forms
- Unique email and phone constraints

---

## 🎨 Design System

### Color Palette
- **Background**: `#FAF7F2` (Warm linen)
- **Teal**: `#5FB8C4` (light) / `#2F7F8A` (deep) - Primary brand color from logo
- **Sage Green**: `#8FB596` (light) / `#5F8A66` (deep) - Secondary from logo
- **Coral**: `#D9776B` - Reserved for actions requiring attention (<5% screen usage)
- **Text**: `#2E3A3B` (charcoal) / `#6B7778` (secondary)

### Typography
- **Headings**: Cormorant Garamond (serif) - elegant, wedding-appropriate
- **Body & UI**: Nunito (rounded sans) - friendly, approachable like Mr. E

### Accessibility
- WCAG AA compliant contrast ratios
- Keyboard navigation support
- Focus rings on interactive elements
- `prefers-reduced-motion` respected

### Responsive Design
- Mobile-first (360px → 4K displays)
- Sticky navigation
- Touch-friendly buttons
- Collapsible mobile menu

---

## 📁 Project Structure

```
eventguru/
├── app/
│   ├── page.tsx                          # Home page (hero, features, CTA)
│   ├── login/page.tsx                    # Login
│   ├── register/page.tsx                 # Client registration
│   ├── packages/
│   │   ├── page.tsx                      # Browse all packages
│   │   └── [id]/page.tsx                 # Customize & book package
│   ├── client/
│   │   ├── dashboard/page.tsx            # Client dashboard
│   │   ├── bookings/
│   │   │   ├── page.tsx                  # List bookings
│   │   │   └── [id]/page.tsx             # Booking detail + timeline + payments
│   │   ├── payment/[bookingId]/page.tsx  # Submit payment
│   │   └── schedule/page.tsx             # My events calendar
│   ├── owner/
│   │   ├── dashboard/page.tsx            # Owner dashboard (pending items, sales)
│   │   ├── bookings/page.tsx             # Manage all bookings
│   │   ├── payments/page.tsx             # Confirm payments
│   │   ├── calendar/page.tsx             # Event calendar
│   │   ├── reports/page.tsx              # Financial & operational reports
│   │   ├── clients/page.tsx              # Client directory
│   │   ├── preparation/page.tsx          # Checklists per event
│   │   ├── inventory/page.tsx            # Materials & expenses
│   │   └── settings/page.tsx             # System settings
│   └── api/
│       ├── auth/                         # register, login, logout, me
│       ├── packages/                     # GET packages
│       ├── add-ons/                      # GET add-ons
│       ├── bookings/                     # POST create, GET list
│       │   └── [id]/
│       │       ├── approve/              # POST approve booking
│       │       ├── reject/               # POST reject booking
│       │       └── update/               # PATCH update details
│       ├── payments/                     # POST submit payment
│       │   └── [id]/
│       │       ├── confirm/              # POST confirm payment
│       │       └── reject/               # POST reject payment
│       └── owner/dashboard/              # GET owner stats
├── components/
│   ├── Navbar.tsx                        # Responsive nav with role-aware links
│   ├── Footer.tsx                        # Footer with business info + logo
│   └── StatusTimeline.tsx                # 6-step booking progress timeline
├── lib/
│   ├── prisma.ts                         # Prisma client singleton
│   ├── session.ts                        # Secure session management
│   └── utils.ts                          # Formatting utilities
├── prisma/
│   ├── schema.prisma                     # Database schema (11 tables)
│   └── seed.ts                           # Initial data (owner, packages, clients, bookings)
├── public/
│   └── logo.png                          # Official eventguru logo (untouched)
├── PLAN.md                               # Build plan & phases
├── DESIGN.md                             # Design rationale & principles
└── README.md                             # This file
```

---

## 🗄️ Database Schema

### 11 Tables (SQLite)
1. **User** - Accounts (OWNER, CLIENT)
2. **EventPackage** - 4 signature packages
3. **AddOn** - Optional services
4. **Booking** - Event requests & approvals
5. **BookingAddOn** - Junction (booking ↔ add-ons)
6. **Payment** - Payment submissions & confirmations
7. **BookingChangeLog** - Audit trail (who, when, what changed)
8. **Notification** - In-app alerts for clients
9. **PreparationTask** - Per-event checklists
10. **InventoryItem** - Materials tracking
11. **Setting** - System configuration (max events/day, down payment %)

---

## 🔧 Configuration

### Environment Variables (`.env`)
```env
DATABASE_URL="file:./prisma/dev.db"
NEXTAUTH_SECRET="eventguru-secure-secret-key-2026-11-12"
NEXTAUTH_URL="http://localhost:3000"
OWNER_TEMP_PASSWORD="EventGuru2024!"
```

### System Settings (Editable via Owner Panel)
- **MAX_EVENTS_PER_DAY**: Default `2`
- **DOWN_PAYMENT_PERCENTAGE**: Default `30` (30%)

---

## 📞 Business Contact Information

**eventguru - E.L.A. Wedding & Event Decors**  
Owner: Edson Lumajen Azuelo (Mr. E)  
Address: 715 B.S. Aquino Dr., Brgy. Villamonte, Bacolod City, Negros Occidental, Philippines  
Phone: 0977 186 2707  
Email: e.eventguru@gmail.com  
Facebook: "Mr. E - The EventGuru Coordinator & Stylist"

---

## 🧪 Testing the Complete Flow

Run this end-to-end test:

1. **Register as client** → Browse packages → Customize Brilliance package → Submit booking for future date
2. **Login as owner** (e.eventguru@gmail.com) → Dashboard shows 1 pending approval
3. **Approve booking** → Client receives notification
4. **Login as client** → Dashboard shows approved booking → Click "Make Payment"
5. **Submit down payment** (30% via GCash with reference) → Owner receives pending payment
6. **Login as owner** → Confirm payment → Client's balance updates
7. **Edit event details** (change venue) → Client receives change notification
8. **Both check calendar** → Event appears on schedule
9. **Owner generates all 4 reports** → Export one as CSV

---

## 🚢 Deployment Checklist

Before deploying to production:

1. [ ] Change `NEXTAUTH_SECRET` to a secure random string (`openssl rand -base64 32`)
2. [ ] Change `OWNER_TEMP_PASSWORD` to a strong password
3. [ ] Force owner to change password on first login (already implemented)
4. [ ] Update `.env` with production database URL
5. [ ] Run `npx prisma migrate deploy` on production
6. [ ] Set up automatic backups for SQLite database
7. [ ] Configure HTTPS/SSL certificates
8. [ ] Test all forms at 360px, 768px, 1280px widths
9. [ ] Review and update placeholder package inclusions
10. [ ] Replace placeholder add-on prices with real pricing
11. [ ] Add real gallery images to `/public/gallery/`
12. [ ] Test payment workflow with real GCash/bank accounts

---

## 📄 License

Proprietary software built for eventguru - E.L.A. Wedding & Event Decors.  
© 2026 Edson Lumajen Azuelo. All rights reserved.

---

## 💡 Support

For technical support or feature requests, contact the development team.  
For event booking inquiries, contact Mr. E directly at 0977 186 2707 or e.eventguru@gmail.com.
