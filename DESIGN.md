# DESIGN.md - Design System & Rationale for eventguru

## 1. BRAND ESSENCE & PHILOSOPHY
- **Identity**: eventguru is the creative expression of Edson Lumajen Azuelo ("Mr. E"), an event coordinator and stylist in Bacolod City who handles every detail personally.
- **The Core Goal**: Helping celebrants create an event that is **"seamless and worthy"**.
- **The Emotional Tone**: Calm, reassuring, elegant, yet approachable. Clients are often overwhelmed by wedding planning; eventguru's interface should lower their blood pressure, not raise it.

## 2. COLOR PALETTE & RATIONALE
- **Background: #FAF7F2 (Linen)**: Warm off-white reminiscent of textured tablecloths in a styled reception hall. It eliminates the sterile, clinical feeling of pure #FFFFFF and creates warmth.
- **Surfaces/Cards: #FFFFFF with soft shadows (`box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06)`)**: Clean card surfaces elevate content without hard borders, evoking delicate place settings.
- **Soft Teal (#5FB8C4) & Deep Teal (#2F7F8A)**: Derived directly from the cyan letters in the "eventguru" wordmark. Deep teal provides WCAG AA compliant text and primary interactive buttons; soft teal is used for calm accents, soft borders, and hover states.
- **Sage Green (#8FB596) & Deep Sage (#5F8A66)**: Derived from the green leaf/wordmark element. Represents natural foliage, floral styling, growth, and tranquility.
- **Muted Coral (#D9776B)**: Derived from the small red accent on the "e" in the logo.
  - **Strict rule**: Used in less than 5% of any screen.
  - **Purpose**: Exclusively for items requiring immediate user action (pending approvals, unpaid balances, errors, deadline alerts). When coral appears, the user immediately knows attention is required.
- **Charcoal Text (#2E3A3B)**: Deep, warm charcoal providing 11.5:1 contrast against #FAF7F2 (far exceeding WCAG AAA 7:1 requirements).
- **Secondary Text (#6B7778)**: Muted slate-charcoal for timestamps, helper text, and secondary details (exceeds WCAG AA 4.5:1).

## 3. TYPOGRAPHY
- **Headings: Cormorant Garamond (Serif)**:
  - *Why*: Represents the timeless romance, craftsmanship, and bespoke elegance of wedding styling. Evokes luxury invitation stationery.
- **Body & UI: Nunito (Rounded Sans-Serif)**:
  - *Why*: Directly echoes the friendly, rounded lowercase letters of the "eventguru" wordmark. It communicates Mr. E's warm, approachable personality—someone who listens and says "yes" to personal touches.

## 4. PACKAGE ESCALATION DESIGN
The four signature packages escalate visually to mirror their names and tiers:
1. **Blooms (₱105,000 - Civil)**: Minimalist clean card, subtle single petal/leaf accent line art. Light and unpretentious.
2. **Sparkle (₱160,000 - Church)**: Delicate stippled dot accents and subtle shimmering border highlights.
3. **Radiance (₱195,000 - Church)**: Soft concentric glow rings in the background header, elevated badge.
4. **Brilliance (₱305,000 - Church)**: Deep rich teal-to-sage gradient header banner, layered soft glassmorphism card ornaments, prominent luxury styling.

## 5. USER WORKFLOW & TIMELINE
The 6-step booking timeline directly mirrors Mr. E's real-world operational steps:
1. **Inquiry / Request Sent**: Client submits initial booking request.
2. **Approved**: Mr. E reviews date, capacity, and approves.
3. **Down Payment Confirmed**: Client submits 30% down payment (GCash/bank/cash) and Mr. E confirms receipt.
4. **Preparation**: Checklist active, decor reserved, mockups finalized.
5. **Event Day**: On-site execution and coordination.
6. **Completed**: Event closed, balance settled.

## 6. MOTION & ACCESSIBILITY
- **Micro-interactions only**: 200ms to 400ms duration with `cubic-bezier(0.16, 1, 0.3, 1)` ease-out.
- **Zero layout shifts, zero jarring bounces**.
- **Prefers-reduced-motion**: Strictly respected across all components.
- **Mobile responsiveness**: Optimized from 360px up to 4K displays.
- **Icons**: Lucide React only (no emojis as UI icons).
