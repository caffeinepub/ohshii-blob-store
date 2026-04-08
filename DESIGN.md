# Design Brief

## Direction

Minimalist Admin Infrastructure — Dark-themed, data-centric dashboard for blockchain blob storage management with teal accent signifying technology.

## Tone

Utilitarian professional; every pixel serves information clarity and admin efficiency without corporate warmth or unnecessary ornamentation.

## Differentiation

Audit-trail-first design: Upload History is primary view, emphasizing transparency and provenance; canister registry as focused management surface with status badges as visual language.

## Color Palette

| Token          | OKLCH            | Role                    |
| -------------- | ---------------- | ----------------------- |
| background     | 0.13 0.008 280   | Primary surface, nearly black |
| foreground     | 0.93 0.012 280   | Text, high contrast     |
| card           | 0.165 0.01 280   | Elevated sections       |
| primary        | 0.7 0.18 190     | Teal accent, CTA        |
| accent         | 0.7 0.18 190     | Approved status, highlights |
| destructive    | 0.58 0.23 22     | Revoke/reject actions   |
| muted          | 0.22 0.015 280   | Secondary text, dividers |
| border         | 0.25 0.01 280    | Subtle grid lines       |

## Typography

- Display: Space Grotesk — admin headers, section titles
- Body: DM Sans — table text, form labels, UI copy
- Mono: JetBrains Mono — canister principals, hashes, technical IDs
- Scale: h1 `text-2xl font-bold tracking-tight`, h2 `text-lg font-semibold`, label `text-label`, body `text-sm`

## Elevation & Depth

Minimal shadow hierarchy: card surface slightly elevated via `shadow-card`, no layered depth; relies on color contrast and borders for visual structure.

## Structural Zones

| Zone    | Background         | Border              | Notes                                |
| ------- | ------------------ | ------------------- | ------------------------------------ |
| Header  | bg-card            | border-b border-border | Admin identity, navigation           |
| Content | bg-background      | —                   | Two-tab layout (Registry / History)  |
| Tables  | bg-card            | border border-border | Striped rows, hover highlight       |
| Footer  | bg-background      | —                   | Pagination, info density             |

## Spacing & Rhythm

12px base unit grid; tight density for data tables (6px vertical gutters), moderate spacing for form sections (16px); consistent 24px section gaps.

## Component Patterns

- Buttons: Solid teal primary, outlined secondary, destructive red; rounded 6px, no shadow, hover via `opacity-90`
- Cards: bg-card, subtle border, 6px radius, 12px padding
- Badges: Tight semantic colors (pending amber, approved teal, revoked grey); uppercase label style
- Tables: Striped rows (`bg-muted/20` alternate), hover highlight, fixed monospace for IDs

## Motion

- Entrance: Table rows fade-in staggered (100ms intervals)
- Hover: Button and row opacity transition 150ms ease-out
- Decorative: None; focus on clarity over delight

## Constraints

- No gradients or glow effects
- Monospace font reserved for principals, hashes, file paths only
- Information density prioritized over breathing room
- All actions reversible or require confirmation

## Signature Detail

Canister status badges use semantic color language (teal = approved/ready, amber = pending review, grey = revoked) creating instant visual parsing for admin workflow.

