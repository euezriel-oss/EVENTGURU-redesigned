---
name: eventguru
description: Personally coordinated weddings and milestone events in Bacolod City — light, photo-led editorial design
colors:
  ink: "#1B1B1F"
  paper: "#FBF8F3"
  white: "#FDFDFD"
  pure-white: "#FFFFFF"
  cyan-vivid: "#02E8F7"
  red-vivid: "#F7031F"
  green-vivid: "#03F585"
  cyan-light: "#00798A"
  red-light: "#C4001A"
  green-light: "#007A45"
  cyan-tint: "#E0FAFC"
  red-tint: "#FDE6E9"
  green-tint: "#E0FBEC"
  teal-hover: "#006572"
  ink-secondary: "#48484F"
  ink-body: "#3F3F46"
  ink-note: "#34343B"
  ink-muted: "#55555D"
  paper-border: "#E2DED7"
  paper-rule: "#D9D4CC"
  green-border: "#B8DFC9"
  green-copy: "#35483D"
rounded:
  utility: "8px"
  control: "12px"
  icon: "14px"
  card: "20px"
  cta: "24px"
  pill: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  2xl: "32px"
  3xl: "48px"
---

# Design System: eventguru

> Status: direction contract + shipped Phase 4 decisions. The old dark-stage system is retired. Typography, photography, and the motion register below now describe the shipped CSS (`app/globals.css`, `app/(public)/`, `components/`); the remaining sections still bind every design decision. The document is regenerated in full after final verification.

## Overview

**Creative direction: warm, light, airy, editorial wedding-décor.** The owner's real event photography is the hero asset. The site is a light canvas (`#FBF8F3` paper, white surfaces) with generous spacing, a confident display typeface paired with a readable body face, soft warm neutrals, and the three brand hues used as small accents. There is no black header, no black hero band, and no black box behind the logo anywhere.

**Key characteristics:**
- Light surfaces throughout; photography leads the public pages.
- Live-text, nine-letter lowercase `eventguru` wordmark (`ev` cyan, `e` red, `nt` cyan, `guru` green) with the uppercase split tagline `E.L.A. WEDDING` / `& EVENT DECORS`. Never a raster logo.
- Two wordmark colorways (below). No other use of the vivid triad for small text.
- ONE token set in `tailwind.config.ts` (colors, type, radii, shadows, motion) shared by every page — the retired teal/sage/coral palette and the old `--eg-*` dual system are being consolidated into it.
- 12px control radius, 48px primary buttons, 44px minimum touch targets, visible accessible focus ring.

## Colors

### Wordmark colorways (binding)

- **Light colorway (default):** `ev`/`nt` = `#00798A` (cyan-light), `e` = `#C4001A` (red-light), `guru` = `#007A45` (green-light). Same three hues as the vivid original, deepened until the mark reads at ≥3:1 on paper and white (large display text). The tagline uses ink, not white. The wordmark background is always transparent.
- **Vivid colorway:** `#02E8F7` / `#F7031F` / `#03F585`, allowed ONLY where the surface is already naturally dark — e.g. over a darkened photograph. Never inside a drawn black rectangle, and never as the navbar/hero/footer default.

### Usage registers

- **Text-safe accents:** cyan-light `#00798A` (actions, focus), red-light `#C4001A` (destructive/unread), green-light `#007A45` (success/personal). These carry readable text and icons on light surfaces.
- **Vivid triad:** identity moments over dark photography, the 4px tricolor rule, and small decorative details only.
- **Tints:** `#E0FAFC` / `#FDE6E9` / `#E0FBEC` soft panels; warm neutral borders `#E2DED7` / `#D9D4CC`.
- **Neutrals:** ink `#1B1B1F` text on light; hierarchy `#48484F` / `#3F3F46` / `#34343B` / `#55555D`. Light placeholder/rule shades are warm: paper `#FBF8F3`, paper-shade `#F0EBE3`, paper-deep `#E6E0D6`.
- **Utility aliases (one token set, verified in `tailwind.config.ts`):** `teal`/`teal-light`/`teal-50` = cyan-light/cyan-tint, `sage*` = green-light/green-tint, `coral`/`coral-50` = red-light/red-tint, `charcoal` = ink. `gray-50`/`gray-100`/`gray-200` resolve to the warm paper shades above; `gray-300`–`900` remain Tailwind defaults for muted text. Every legacy class therefore renders a brand or warm-neutral value — no raw Tailwind teal, no cool-gray panels.

### Named Rules

**The Light Surface Rule.** The wordmark and all page chrome sit directly on light page surfaces. No `#0A0A0F` (or any near-black) backgrounds behind the logo, navbar, hero, footer, loading screen, or favicon. Dark areas may only be real photographs (or a photo's darkening overlay).

**The Two Registers Rule.** Anything a person must read or click uses the text-safe register. The vivid register is for identity and ambience only.

## Typography

Arial-everywhere is retired. Type is chosen deliberately for a wedding/event-decor brand, echoing the wordmark's rounded lowercase letterforms:

- **Chosen faces (shipped):** `Playfair_Display` (weights 400–700) is `--font-display` for headings and the wordmark; `Source_Sans_3` (weights 300–700) is `--font-sans` for body and UI. Both load through `next/font/google` in `app/layout.tsx`, self-hosted at build time with `display: 'swap'` — no runtime external font or stylesheet requests. Playfair supplies the editorial wedding register; Source Sans keeps portal tables, forms, and small labels highly legible.
- Body copy targets 16–17px with 1.6 line-height; headings use `text-wrap: balance`.
- The wordmark keeps its live-text per-letter spans, `role="img"` + `aria-label="eventguru"`, `aria-hidden` tagline, and the 0.625rem (10px) tagline floor; it renders in Playfair Display, whose high-contrast serif letterforms give the lowercase mark its editorial character.
- Money and counts use tabular numbers so values never jiggle.

## Layout & Imagery

- Editorial compositions are welcome: asymmetric grids, layered surfaces, and uniform grids are all allowed where they serve the content. The old "never a card grid" and "asymmetric-only" constraints are removed.
- Photography: the 19 real photos in `public/images/gallery/` (metadata in `lib/gallery.ts`), rendered through `components/EditorialImage.tsx` (`next/image`, correct `sizes`, blur placeholders, AVIF/WebP), `priority` on the hero only. No stock or AI-generated imagery.
- **Landing hero (shipped):** full-bleed owner photograph (`long-banquet-table-tall-florals-candelabra.jpg`) under a dark gradient overlay, with the vivid wordmark colorway — the sanctioned "vivid only over dark photography" case. Copy and CTAs sit on the photo in light text; the ambient brand glows remain as subtle screen-blended accents. Responsive height `clamp(36rem, 78svh, 48rem)`.
- **Landing gallery preview (shipped):** an asymmetric three-photo editorial section ("Real celebrations, styled by Mr. E.") linking to `/gallery`, with factual image-title captions from `lib/gallery.ts` — real work, no fabricated proof.
- Verification widths: 375px, 768px, 1280px. No horizontal page scroll; wide tables scroll inside labeled local regions.

## Elevation & Depth

Shadows are allowed wherever they help: soft layered card elevation, floating panels, photo treatments. The old flat-content-only rule is removed. Keep shadows soft and warm-neutral, never harsh black.

## Shapes

Controls 12px radius, icon plates 14px, cards 20px, CTA panels 24px, badges/dots full pills. Radii on nested elements stay consistent (child radius = parent radius − padding where they nest). The tricolor rule remains a 4px full-width cyan/red/green gradient bar, always `aria-hidden`.

**Signature motif — the tricolor thread.** The 4px cyan/red/green rule recurs as the site's editorial thread: between landing sections, and as the top edge of the shared footer. It is the one place the vivid triad touches light surfaces, as pure decoration at 4px height — never text, never a control.

## Motion & Interaction

**Source of truth: the `emil-design-eng` skill (`.agents/skills/emil-design-eng/SKILL.md`).** Load it before writing any animation or interactive component, and again during polish passes. This section is the project's contract so review hooks never "correct" motion back to nothing — motion is a designed part of this system.

**Conflict order (binding):**
1. The user's requirements and `prefers-reduced-motion` win over every skill.
2. `emil-design-eng` decides motion details (easing, durations, enter/exit behavior); where another skill disagrees on a motion detail, `emil-design-eng` wins and the decision is recorded here.
3. Route changes use `app/template.tsx` + the `route-enter` keyframe (decision below); `emil-design-eng` handles everything inside a page.

**Rules:**
- **Purpose test:** every animation answers "what does this help the user understand or feel?" Staff-repeated actions (rows, tabs, filters, sorting) get little or no animation; public marketing and first-time client moments get the expressive motion.
- **Speed:** UI feedback roughly 150–250ms; large editorial reveals on public pages may be slower and calmer.
- **Easing tokens:** one strong ease-out for entrances and one ease-in-out for on-screen movement, defined once as CSS variables + Tailwind tokens. No default `ease`, no `linear` for UI motion.
- **Press feedback:** buttons and tappable cards scale down subtly on `:active`.
- **Never animate from nothing:** entrances start slightly scaled and faded, never `scale(0)`. Popovers/menus scale from their trigger with the right `transform-origin`; modals stay centered.
- **Cheap properties only:** `transform`, `opacity` (and `clip-path` where it fits). Never `transition: all`; list exact properties; no animating layout properties on frequent interactions.
- **Gentle capped stagger** on lists/gallery reveals; **asymmetric timing** (exit faster than enter); **interruptible** CSS transitions for interactive elements.
- **Hover is not touch:** hover-only effects gated behind `@media (hover: hover) and (pointer: fine)`.
- **Reduced motion:** `prefers-reduced-motion: reduce` removes movement and scaling; simple opacity/color changes at most. Nothing may stay hidden waiting for an animation.
- **Polish:** tabular numerals for money/counts, no layout shift on status-chip changes, optical icon alignment, consistent nested radii.
- Each animated component gets a line in this file (what it animates, why, how long) during the Phase 4 polish pass.

**Shipped motion register:**

| Component | What animates | Why | Duration / easing |
|---|---|---|---|
| `Wordmark` (`animate`) | Per-letter rise-and-fade entrance, staggered | Identity moment; the name assembles once, never on re-render loops | `--duration-slow` (440ms), `--ease-out-strong` |
| Hero photograph | Slow scale drift 1.02 → 1.07, alternating | Ambient life behind the headline, never distracting from the CTA | 24s, ease-in-out, infinite alternate |
| Hero glows (cyan/red/green) | Positional drift, screen-blended at 0.16 opacity | Brand ambience over dark photography only | 25s, `--ease-in-out-strong`, infinite |
| Hero pause/play toggle | Pauses glow + photo drift (`animation-play-state`) | User control over continuous motion (WCAG 2.2.2) | Background/color transitions 200ms |
| Buttons (`eg-button`) | Hover color/border, subtle press scale on `:active` | Tactile feedback on the primary actions | `--duration-base` (200ms), `--ease-out-strong` |
| Gallery preview tiles | Image zoom on hover, fine pointers only | Signals the tile is a link to the gallery | 500ms, `--ease-out-strong` |
| `Dialog` | Backdrop fade; panel scale-from-slightly-small + fade, centered | Focus arrives somewhere deliberate, never from `scale(0)` | 200ms in / faster out, `--ease-out-strong` |
| Toasts | Enter slide+fade, faster exit | Feedback confirms the action, then gets out of the way | 200ms in / 150ms out |
| `StatusTimeline` | Step-dot background/border/ring color transitions | Status change reads as a change of state, not a jump | `--duration-fast` (150ms), color/shadow only |
| `soft-fade` | Simple opacity fade for static reveals | Calm entrance without movement | 450ms ease-out |
| Route changes (`app/template.tsx`) | Page fades in and settles up 8px on navigation | Confirms the page changed without delaying the next task | `--duration-base` (200ms), `--ease-out-strong` |

**Route-transition decision:** shipped the template-based enter animation instead of the React `ViewTransition` API. Next 15 App Router needs experimental configuration for view-transition navigations, and the portals poll every 5 seconds — a shared-element/cross-fade layer would add moving parts where staff just want the next screen. One 200ms settle, no exit phase (navigation is never held for animation), disabled entirely under reduced motion.

Reduced motion (`prefers-reduced-motion: reduce`) disables every keyframed animation above — photo drift, glows, wordmark letters, dialog/toast movement, gallery zoom — leaving at most simple opacity/color changes; nothing stays hidden waiting for an animation. The hero pause control is independent of the OS setting, so motion-sensitive users without the OS flag can still stop the ambience.

## Do's and Don'ts

### Do:
- **Do** render the wordmark as live lowercase text on the light page surface, transparent background, with the exact nine-letter grouping and the light colorway (vivid only over naturally dark photography).
- **Do** lead public pages with the owner's real photography.
- **Do** keep buttons at 48px minimum height, 12px radius, token-based transitions, visible focus ring, 44px touch targets below 1024px.
- **Do** use the single Tailwind token set (colors, type, radii, shadows, motion) everywhere — no per-page hex drift.
- **Do** design every animation per `emil-design-eng` and respect reduced motion.
- **Do** keep expressive brand moments separate from task-focused staff workflows.

### Don't:
- **Don't** put any black or near-black box behind the logo, navbar, hero, footer, loading screen, or favicon.
- **Don't** use a raster logo image anywhere; the wordmark is live text.
- **Don't** use stock photos, external hotlinked images, AI-generated imagery, or runtime-loaded external fonts.
- **Don't** use vivid cyan/red/green for small text on light surfaces.
- **Don't** show package prices.
- **Don't** invent testimonials, awards, or metrics.

### Preserved guidance for untouched surfaces
- **Workflow timeline:** the six-step booking flow remains: Inquiry / Request Sent, Approved, Down Payment Confirmed (30%, GCash/bank/cash), Preparation, Event Day, Completed.
- **Package surfaces:** the four-tier sequence (Blooms / Sparkle / Radiance / Brilliance) still escalates from minimal to richest, within the no-price rule. The earlier sage/coral/serif tokens and optional-pricing setting are superseded.
- **Accessibility baseline:** WCAG AA contrast, visible keyboard focus, 44px touch targets, reduced-motion support, no horizontal document overflow, dialog focus trap/Escape/trigger restoration, availability never conveyed by color alone, and Lucide React as the only icon library (no emoji icons).
