# Burger Guide — Design Spec
**Date:** 2026-03-30
**Status:** Approved
**Purpose:** Demo for job interview (tonight)

---

## Overview

A smart burger assembly guide that plays a pre-recorded video and simulates AI ingredient detection. Shows a step-by-step recipe panel that auto-advances when the video reaches hardcoded timestamps — giving the impression of real-time AI vision detection.

The real-world version would replace hardcoded timestamps with live camera + Claude Vision API.

---

## Context

- **Target device:** Tablet-style screen mounted on wall, camera pointing down at work surface
- **Demo scope:** Pre-recorded video (`assets/burger.mp4`), no live camera
- **Audience:** Job interview stakeholders
- **Language:** Finnish

---

## Burger Recipe

Steps in order (using existing PNG assets):

| # | Key | Name (FI) | Asset |
|---|-----|-----------|-------|
| 1 | pohja | Pohja | `assets/pohja.png` |
| 2 | pihvi | Pihvi | `assets/pihvi.png` |
| 3 | juusto | Juusto | `assets/juusto.png` |
| 4 | tomaatti | Tomaatti | `assets/tomaatti.png` |
| 5 | salaatti | Salaatti | `assets/salaatti.png` |
| 6 | sipuli | Sipuli | `assets/sipuli.png` |
| 7 | kansi | Kansi | `assets/kansi.png` |

> **Note:** The video starts with `pohja` already on the table (not an empty surface). Step 1 is pre-completed on load.

---

## Architecture

Single Next.js app, no backend, no database.

```
app/
  page.tsx                 ← root page, split layout
  layout.tsx               ← minimal shell, dark bg
  components/
    VideoPlayer.tsx        ← HTML5 video + AI status overlay + detected toast
    RecipePanel.tsx        ← current step hero + scrollable steps list
  data/
    recipe.ts              ← step definitions + timestamps (seconds)
  hooks/
    useStepSync.ts         ← syncs video currentTime → active step index
public/
  assets/                  ← symlink or copy of /assets (burger.mp4 + PNGs)
```

---

## Core Logic: useStepSync

```ts
// Listens to video timeupdate events
// When currentTime crosses a step's timestamp → advances activeStep
// Triggers a 2s "detected" toast animation
```

Steps array has a `timestamp: number` (seconds). The hook keeps the video element ref and returns:
- `activeStep: number` — current step index (0-based)
- `detectedStep: number | null` — step just detected (for toast), cleared after 2s

The video starts with `pohja` already placed, so `activeStep` starts at 0 (pohja shown as completed, pihvi highlighted as next).

---

## UI Layout

### Top bar
- App title + burger name
- AI status badge (pulsing green dot + "AI analysoi kuvaa...")

### Main area (CSS grid, two columns)

**Left — VideoPlayer:**
- Full `<video>` element playing `burger.mp4`
- Bottom-left overlay: "Havaitsee muutoksia..." (pulsing dot)
- Center overlay: detected toast — appears for 2s when step advances
  - Ingredient image, "X havaittu!", "Siirtymässä seuraavaan..."

**Right — RecipePanel (340px fixed):**
- Hero card at top: large ingredient image + "Lisää [X]" + bouncing arrow
- Scrollable steps list below:
  - **Done** steps: dimmed, checkmark
  - **Active** step: green highlight border, full opacity
  - **Upcoming** steps: slightly dimmed

---

## Timestamps

Timestamps must be extracted by watching `burger.mp4` and noting when each ingredient is placed (in seconds). Placeholder values used until confirmed:

| Step | Ingredient | Timestamp (s) — placeholder |
|------|-----------|------------------------------|
| 1 | pohja | 0 (pre-placed) |
| 2 | pihvi | 5 |
| 3 | juusto | 10 |
| 4 | tomaatti | 15 |
| 5 | salaatti | 20 |
| 6 | sipuli | 25 |
| 7 | kansi | 30 |

These are easily adjusted in `data/recipe.ts` after watching the video.

---

## Styling

- Dark theme (`#0a0a0a` background)
- Accent: green (`#22c55e`) for active/detected states
- Amber (`#f59e0b`) for burger name
- Tailwind CSS utility classes
- Tablet-optimised touch targets (min 48px)

---

## Video Autoplay

The `<video>` element must have `muted` + `autoPlay` attributes — browsers block autoplay for videos with audio. Since this is a demo kiosk (not a regular page load), muted autoplay is acceptable. If the video has audio, user can unmute manually.

---

## Out of Scope (for this demo)

- Live camera feed
- Real Claude Vision API calls
- Multiple burger recipes
- User authentication
- Backend/database
- Deployment

---

## Success Criteria

- [ ] Video plays in the browser
- [ ] Steps auto-advance at correct video timestamps
- [ ] "AI havaittu" toast appears on each step change
- [ ] Recipe panel correctly shows done/active/upcoming states
- [ ] Ingredient images (PNGs) visible in recipe panel
- [ ] Looks polished on a tablet-sized screen
