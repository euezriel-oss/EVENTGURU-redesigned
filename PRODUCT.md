# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Couples and families planning weddings and milestone events in Bacolod City who want to explore eventguru's packages and request personally coordinated styling. Existing clients, the owner, and sub-admins also use role-specific workflows that must remain intact.

## Product Purpose

eventguru helps celebrants request and manage weddings, catering, and milestone celebrations coordinated and styled by Edson Lumajen Azuelo (Mr. E). The public site should show the real decor work, make the service clear, establish trust, and lead visitors toward booking or exploring packages.

## Positioning

Mr. E works personally with each celebrant, combining coordination and decor rather than presenting an anonymous event marketplace.

## Capabilities and Constraints

- Existing Next.js, Prisma, and SQLite product with public pages, authentication, bookings, chat, notifications, and role-specific owner/sub-admin/client workflows.
- Packages must not display prices.
- Business rules that must stay true: only 1 approved event per day; sub-admins see only date, venue, theme, guest count and client name (no phone, email, payments or chat); the cancellation fee default stays 2000 and is editable in Settings; real-time stays on 5-second polling (no SSE or websockets); the app runs on a laptop with SQLite.
- Never invent testimonials, awards, or metrics. Owner-confirmed numbers only; unconfirmed claims are removed or marked `TODO(owner)`.

## Brand Commitments

- Live-text lowercase `eventguru` wordmark — never a logo image file. Letter groups: `ev` cyan, `e` red, `nt` cyan, `guru` green, with the uppercase `E.L.A. WEDDING` / `& EVENT DECORS` tagline.
- **No black background behind the wordmark, anywhere.** The wordmark sits directly on the page surface (navbar, hero, footer, auth pages, loading, favicon, emails). No enclosing black rectangle.
- Two wordmark colorways: a **light-surface colorway** with the three brand hues deepened until clearly legible (at least 3:1 contrast, as it is large display text), and the **vivid colorway** (`#02E8F7`, `#F7031F`, `#03F585`) used only where the surface is already naturally dark, such as over a darkened photo — never inside a drawn black box.
- Typography is a design choice, self-hosted with `next/font` at build time (no runtime external font requests). Arial-everywhere is not required.
- The owner's real event photography (`public/images/gallery/`) is the primary visual asset. No stock photos, no AI-generated imagery.
- Colors stay soft and easy on the eyes; brand colors are accents, not big flat fills. Shadows, layered surfaces, editorial/asymmetric layouts, and uniform grids are all allowed where they serve the design.
- Animation is present but never disturbing, and always respects `prefers-reduced-motion`. Motion follows the `emil-design-eng` skill (see DESIGN.md "Motion & Interaction").
- The owner expects a plain-words reason for each design choice.

## Evidence on Hand

- Existing public-page content and contact details in `app/`, `components/Footer.tsx`, and `components/PublicRatings.tsx`.
- Real event photography prepared under `public/images/gallery/` (19 photos, 1600px JPEGs), with metadata in `lib/gallery.ts`. This photography leads the design.
- Existing package and rating components provide real product content; do not invent testimonials, performance metrics, or commercial claims.

## Product Principles

- Show the work: the decor photography is the strongest trust signal this business has.
- Make the next step obvious without pressuring the visitor.
- Let personal coordination and real service content carry trust.
- Keep expressive brand moments (landing, gallery, booking confirmation) separate from calm, task-focused staff workflows.
- Preserve existing behavior and permissions during visual work.

## Accessibility & Inclusion

Text contrast must meet WCAG AA, controls need visible keyboard focus and at least 44px touch targets, and reduced-motion preferences must remove movement and scaling (simple opacity or color changes at most). Availability information must never rely on color alone. Verify at 375px, 768px, and 1280px with no horizontal page scroll and no stuck hover states on touch.
