---
name: "imgpxlai — Dark-First AI Image SaaS Design System"
description: "Precision dark-first design system for imgpxlai, pairing deep zinc surfaces with selective purple-to-indigo gradients, crisp 1px borders, Space Grotesk headlines, and Inter UI typography."
---

## Overview

**imgpxlai** is a modern, dark-first AI image editing SaaS platform built for content creators, graphic designers, photographers, digital marketers, e-commerce sellers, freelancers, and small businesses. Inspired by the precision and restraint of Linear, Vercel, Raycast, and Adobe Firefly, the interface prioritizes the image canvas and editing controls while keeping chrome minimal, fast, and spacious.

The visual language balances deep zinc neutral surfaces (`#09090B` through `#202024`) with selective purple-to-indigo accents (`#8B5CF6` to `#6366F1`) reserved for primary CTAs, active tool indicators, and key brand moments. Crisp `1px` borders (`#27272A`), generous whitespace, and clear typographic hierarchy replace heavy shadows, excessive glassmorphism, and decorative clutter.

## Colors

The color system anchors on deep zinc neutrals for low-glare, color-accurate image editing, paired with vibrant violet-indigo brand accents and a cyan highlight for AI-assisted precision.

- **Surfaces:** Four stepped neutral layers (`primary-bg` `#09090B`, `secondary-bg` `#111113`, `card-bg` `#18181B`, `elevated-surface` `#202024`) separate canvas, sidebar, cards, and popovers without heavy drop shadows.
- **Brand & Accents:** `primary-purple` (`#8B5CF6`) and `secondary-indigo` (`#6366F1`) power primary gradient actions and active states; `primary` (`#6D3BD7`) provides an accessible WCAG AA fill for solid white-text buttons; `accent-cyan` (`#22D3EE`) highlights AI processing states and precision indicators.
- **Text & Borders:** `primary-text` (`#FAFAFA`), `secondary-text` (`#A1A1AA`), and `muted-text` (`#71717A`) establish clear hierarchy over dark surfaces, framed by `border` (`#27272A`).
- **Semantic Status:** `success` (`#22C55E`), `warning` (`#F59E0B`), and `error` (`#EF4444`) communicate processing, credit, and payment states exclusively.

```yaml
colors:
  primary-bg: "#09090B"
  secondary-bg: "#111113"
  card-bg: "#18181B"
  elevated-surface: "#202024"
  surface: "#09090B"
  on-surface: "#FAFAFA"
  surface-container-low: "#111113"
  surface-container: "#18181B"
  surface-container-high: "#202024"
  on-surface-variant: "#A1A1AA"
  primary-purple: "#8B5CF6"
  secondary-indigo: "#6366F1"
  accent-cyan: "#22D3EE"
  on-accent-cyan: "#001F25"
  primary: "#6D3BD7"
  on-primary: "#FAFAFA"
  primary-container: "#23005C"
  on-primary-container: "#E9DDFF"
  secondary: "#494BD6"
  on-secondary: "#FAFAFA"
  secondary-container: "#1000A9"
  on-secondary-container: "#E1E0FF"
  primary-text: "#FAFAFA"
  secondary-text: "#A1A1AA"
  muted-text: "#71717A"
  border: "#27272A"
  outline: "#27272A"
  outline-variant: "#3F3F46"
  success: "#22C55E"
  on-success: "#052E16"
  warning: "#F59E0B"
  on-warning: "#451A03"
  error: "#EF4444"
  on-error: "#1C1C1C"
```

## Typography

**Space Grotesk** delivers geometric, technical authority for display and section headings, while **Inter** ensures crisp legibility across dense toolbars, settings panels, and data tables. Tabular numerals (`tabular-nums`) are applied to all credit counts, file sizes, dimensions, and pricing figures.

```yaml
typography:
  display-xl:
    fontFamily: "Space Grotesk"
    fontSize: 56px
    fontWeight: 700
    lineHeight: 62px
    letterSpacing: -1.5px
  display-xl-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.75px
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 50px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.75px
  headline-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.4px
  headline-sm:
    fontFamily: "Space Grotesk"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
```

## Layout & Spacing

Marketing and landing views use a centered **Fixed-Max-Width Grid** (`1280px` max width, `24px`–`32px` page margins) with generous vertical section rhythm (`64px`–`96px`). Application views (Dashboard, Unified Editor, Library) use a **Fluid Full-Viewport Shell** with a collapsible `240px` left sidebar or compact `56px` tool rail, `300px` contextual inspector panel, and a central canvas area that maximizes image workspace.

Spacing follows a strict `4px` base grid (`4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`, `64px`).

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
  section: 64px
```

## Elevation & Depth

Hierarchy is achieved through **tonal surface stepping** and **1px hairline borders** (`#27272A`) rather than heavy drop shadows or frosted glass.

- **Base Canvas (`#09090B`):** Deepest layer for page backgrounds and the image editor stage.
- **Chrome & Sidebars (`#111113`):** Persistent navigation bars, sidebars, and tool rails.
- **Cards & Panels (`#18181B`):** Content cards, pricing tiers, and right-hand inspector panels with `1px solid #27272A`.
- **Interactive & Elevated (`#202024`):** Hover states, dropdown menus, tooltips, and modal dialogs with subtle border brightening (`#3F3F46`) and restrained ambient shadow (`0 16px 40px -12px rgba(0, 0, 0, 0.6)`).
- **Do's and Don'ts:** Do NOT use excessive glassmorphism (`backdrop-blur`), neon glow blobs, or oversized decorative gradients. Use purple-to-indigo gradients selectively on primary CTA buttons, active brand marks, and featured highlights.

## Shapes

Corner radii are crisp and technical: `8px` (`DEFAULT`) for buttons, inputs, and compact controls; `12px` (`md`) for tool cards and preview frames; `16px` (`lg`) for modals, upload dropzones, and hero comparison containers; and `9999px` (`full`) for status badges, pills, and avatars. When nesting a rounded preview inside a padded card, step the inner radius down by `4px` to maintain concentric alignment.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, immediate, and functional—never decorative. Button hovers and tool switches resolve in `120ms`, panel reveals and dropdowns in `180ms`, and modal entrances in `220ms` with smooth deceleration. Only `transform`, `opacity`, and `color`/`border-color` are animated. Respect `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.4, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, confident, and helpful—like a fast creative tool, never salesy or buzzword-heavy.
- **Capitalisation:** Sentence case for body copy, descriptions, and tooltips; Title Case for navigation items, tool names, and primary CTAs.
- **Action Labels:** Use specific verb-object phrases (`Start Editing for Free`, `Remove Background`, `Download PNG`, `Buy Credits`).
- **Numbers & Credits:** Always display credit costs explicitly (`1 credit`) and use `tabular-nums` for dimensions (`1080 × 1080`), file sizes (`1.4 MB`), and INR pricing (`₹299`).
- **Error & Empty States:** Reassure users immediately when AI processing fails (e.g., confirming no credits were consumed) and provide a clear single retry or upload action.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
