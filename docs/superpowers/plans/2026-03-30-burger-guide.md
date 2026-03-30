# Burger Guide Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Next.js demo app that plays a burger assembly video and simulates AI ingredient detection by auto-advancing a recipe panel at hardcoded video timestamps.

**Architecture:** Single-page Next.js App Router app. A `useStepSync` hook listens to `timeupdate` events on the video element and advances the active step when `currentTime` crosses each step's timestamp. Two sibling components (`VideoPlayer`, `RecipePanel`) share state from the hook via the parent page.

**Tech Stack:** Next.js 15 (App Router), TypeScript, Tailwind CSS, HTML5 Video API

---

## File Map

| File | Responsibility |
|------|---------------|
| `app/layout.tsx` | Dark background shell, metadata |
| `app/page.tsx` | Split layout, wires VideoPlayer + RecipePanel |
| `app/globals.css` | Tailwind directives + global resets |
| `components/VideoPlayer.tsx` | `<video>` element, AI status overlay, detected toast |
| `components/RecipePanel.tsx` | Hero card (current step) + scrollable steps list |
| `hooks/useStepSync.ts` | Core logic: video time → active step index + toast trigger |
| `data/recipe.ts` | Step definitions (name, image path, timestamp in seconds) |
| `public/assets/` | burger.mp4 + all 7 PNG ingredient images |
| `hooks/useStepSync.test.ts` | Unit tests for the step-advance logic |

---

## Task 1: Scaffold Next.js project

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.mjs` (all auto-generated)

- [ ] **Step 1: Initialise project**

Run in `c:/Users/riihi/Desktop/burgeri`:
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --no-src-dir --no-turbopack --import-alias "@/*"
```
When prompted, accept defaults. Answer `No` if asked to overwrite existing files.

- [ ] **Step 2: Verify dev server starts**

```bash
npm run dev
```
Expected: `ready on http://localhost:3000` with no errors.

- [ ] **Step 3: Commit scaffold**

```bash
git init
git add -A
git commit -m "feat: scaffold Next.js project"
```

---

## Task 2: Copy assets to public/

**Files:**
- Create: `public/assets/burger.mp4`
- Create: `public/assets/pohja.png`, `pihvi.png`, `juusto.png`, `tomaatti.png`, `salaatti.png`, `sipuli.png`, `kansi.png`

- [ ] **Step 1: Copy assets**

```bash
cp -r assets/* public/assets/ 2>/dev/null || mkdir -p public/assets && cp assets/* public/assets/
```

Verify:
```bash
ls public/assets/
```
Expected: `burger.mp4 pohja.png pihvi.png juusto.png tomaatti.png salaatti.png sipuli.png kansi.png`

- [ ] **Step 2: Commit**

```bash
git add public/assets/
git commit -m "feat: add burger assets to public"
```

---

## Task 3: Create recipe data

**Files:**
- Create: `data/recipe.ts`

- [ ] **Step 1: Create data file**

Create `data/recipe.ts`:

```ts
export interface BurgerStep {
  id: string;
  name: string;       // Finnish display name
  image: string;      // path relative to /public
  instruction: string;
  timestamp: number;  // seconds into video when this ingredient is placed
}

export const BURGER_NAME = "Big Mac Classic";

export const STEPS: BurgerStep[] = [
  {
    id: "pohja",
    name: "Pohja",
    image: "/assets/pohja.png",
    instruction: "Aseta pohja pöydälle",
    timestamp: 0,   // pre-placed at video start
  },
  {
    id: "pihvi",
    name: "Pihvi",
    image: "/assets/pihvi.png",
    instruction: "Laita pihvi pohjan päälle",
    timestamp: 5,   // placeholder — update in Task 8 after watching burger.mp4
  },
  {
    id: "juusto",
    name: "Juusto",
    image: "/assets/juusto.png",
    instruction: "Laita juustosiivu pihvin päälle",
    timestamp: 10,
  },
  {
    id: "tomaatti",
    name: "Tomaatti",
    image: "/assets/tomaatti.png",
    instruction: "Lisää tomaattiviipale",
    timestamp: 15,
  },
  {
    id: "salaatti",
    name: "Salaatti",
    image: "/assets/salaatti.png",
    instruction: "Lisää tuore salaatti",
    timestamp: 20,
  },
  {
    id: "sipuli",
    name: "Sipuli",
    image: "/assets/sipuli.png",
    instruction: "Lisää sipulirengas",
    timestamp: 25,
  },
  {
    id: "kansi",
    name: "Kansi",
    image: "/assets/kansi.png",
    instruction: "Sulje burgeri kannella",
    timestamp: 30,
  },
];
```

> **Important:** The timestamps (5, 10, 15...) are placeholders. After Task 7, watch `public/assets/burger.mp4` and update them to match the real video.

- [ ] **Step 2: Commit**

```bash
git add data/recipe.ts
git commit -m "feat: add burger recipe data with placeholder timestamps"
```

---

## Task 4: Create useStepSync hook (with tests)

**Files:**
- Create: `hooks/useStepSync.ts`
- Create: `hooks/useStepSync.test.ts`

- [ ] **Step 1: Install Vitest for testing**

```bash
npm install -D vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom
```

Add to `package.json` scripts:
```json
"test": "vitest run",
"test:watch": "vitest"
```

Add `vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    environment: 'jsdom',
  },
});
```

- [ ] **Step 2: Write failing tests**

Create `hooks/useStepSync.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { getActiveStep } from './useStepSync';
import { STEPS } from '../data/recipe';

describe('getActiveStep', () => {
  it('returns 0 at time 0 (pohja pre-placed)', () => {
    expect(getActiveStep(0, STEPS)).toBe(0);
  });

  it('advances to step 1 when video reaches pihvi timestamp', () => {
    expect(getActiveStep(STEPS[1].timestamp, STEPS)).toBe(1);
  });

  it('advances to step 1 when video is past pihvi timestamp', () => {
    expect(getActiveStep(STEPS[1].timestamp + 1, STEPS)).toBe(1);
  });

  it('returns last step at end of video', () => {
    expect(getActiveStep(9999, STEPS)).toBe(STEPS.length - 1);
  });

  it('does not advance before a timestamp is reached', () => {
    expect(getActiveStep(STEPS[1].timestamp - 0.1, STEPS)).toBe(0);
  });
});
```

- [ ] **Step 3: Run tests — verify they fail**

```bash
npm test
```
Expected: FAIL — `getActiveStep` not found.

- [ ] **Step 4: Implement hook**

Create `hooks/useStepSync.ts`:

```ts
import { useEffect, useRef, useState } from 'react';
import { BurgerStep } from '../data/recipe';

/**
 * Pure function — exported for testing.
 * Returns the index of the latest step whose timestamp <= currentTime.
 */
export function getActiveStep(currentTime: number, steps: BurgerStep[]): number {
  let active = 0;
  for (let i = 0; i < steps.length; i++) {
    if (currentTime >= steps[i].timestamp) {
      active = i;
    }
  }
  return active;
}

interface UseStepSyncResult {
  activeStep: number;
  detectedStep: number | null; // set for 2s when a new step is detected
  videoRef: React.RefObject<HTMLVideoElement | null>;
}

export function useStepSync(steps: BurgerStep[]): UseStepSyncResult {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [detectedStep, setDetectedStep] = useState<number | null>(null);
  const prevStep = useRef(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      const next = getActiveStep(video.currentTime, steps);
      if (next !== prevStep.current) {
        prevStep.current = next;
        setActiveStep(next);
        setDetectedStep(next);
        setTimeout(() => setDetectedStep(null), 2000);
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    return () => video.removeEventListener('timeupdate', handleTimeUpdate);
  }, [steps]);

  return { activeStep, detectedStep, videoRef };
}
```

- [ ] **Step 5: Run tests — verify they pass**

```bash
npm test
```
Expected: 5 tests PASS.

- [ ] **Step 6: Commit**

```bash
git add hooks/ vitest.config.ts package.json
git commit -m "feat: add useStepSync hook with tests"
```

---

## Task 5: Create VideoPlayer component

**Files:**
- Create: `components/VideoPlayer.tsx`

- [ ] **Step 1: Create component**

Create `components/VideoPlayer.tsx`:

```tsx
'use client';

import React from 'react';
import { BurgerStep } from '@/data/recipe';

interface VideoPlayerProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  detectedStep: number | null;
  steps: BurgerStep[];
}

export function VideoPlayer({ videoRef, detectedStep, steps }: VideoPlayerProps) {
  const detected = detectedStep !== null ? steps[detectedStep] : null;

  return (
    <div className="relative flex items-center justify-center bg-black h-full p-4">
      <video
        ref={videoRef}
        src="/assets/burger.mp4"
        className="w-full max-w-2xl rounded-xl border border-neutral-800"
        autoPlay
        muted
        playsInline
      />

      {/* AI status overlay — bottom left of video */}
      <div className="absolute bottom-8 left-8 flex items-center gap-2 rounded-full border border-green-900/50 bg-black/80 px-3 py-1.5 text-xs text-green-400">
        <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
        Havaitsee muutoksia...
      </div>

      {/* Detected toast — center of video, appears for 2s */}
      {detected && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="rounded-2xl border-2 border-green-500 bg-black/90 px-8 py-6 text-center animate-in fade-in zoom-in duration-300">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={detected.image}
              alt={detected.name}
              className="mx-auto mb-3 h-16 w-16 rounded-lg object-cover"
            />
            <p className="text-lg font-bold text-green-400">{detected.name} havaittu!</p>
            <p className="mt-1 text-xs text-neutral-500">Siirtymässä seuraavaan vaiheeseen...</p>
          </div>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Verify no TypeScript errors**

```bash
npx tsc --noEmit
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/VideoPlayer.tsx
git commit -m "feat: add VideoPlayer component with AI overlay"
```

---

## Task 6: Create RecipePanel component

**Files:**
- Create: `components/RecipePanel.tsx`

- [ ] **Step 1: Create component**

Create `components/RecipePanel.tsx`:

```tsx
'use client';

import React from 'react';
import { BurgerStep } from '@/data/recipe';

interface RecipePanelProps {
  steps: BurgerStep[];
  activeStep: number;
}

export function RecipePanel({ steps, activeStep }: RecipePanelProps) {
  const current = steps[activeStep];
  const nextStep = steps[activeStep + 1];

  return (
    <div className="flex h-full w-[340px] flex-shrink-0 flex-col border-l border-neutral-800 bg-neutral-950">

      {/* Hero — current step */}
      <div className="m-3 flex items-center gap-4 rounded-xl border border-green-900/30 bg-gradient-to-br from-green-950/40 to-neutral-900 p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current.image}
          alt={current.name}
          className="h-16 w-16 flex-shrink-0 rounded-lg border border-green-900/40 object-cover"
        />
        <div className="flex-1">
          <p className="text-xs uppercase tracking-widest text-neutral-500">Seuraavaksi</p>
          <h2 className="text-xl font-extrabold text-white">{current.name}</h2>
          <p className="mt-0.5 text-xs text-green-400">{current.instruction}</p>
        </div>
        <span className="animate-bounce text-2xl text-green-400">↑</span>
      </div>

      {/* Step counter */}
      <div className="px-4 pb-2">
        <p className="text-xs uppercase tracking-widest text-neutral-600">
          Vaihe <span className="text-lg font-bold text-amber-400">{activeStep + 1}</span> / {steps.length}
        </p>
      </div>

      {/* Steps list */}
      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {steps.map((step, i) => {
          const isDone = i < activeStep;
          const isActive = i === activeStep;

          return (
            <div
              key={step.id}
              className={[
                'flex items-center gap-3 rounded-lg border px-3 py-2.5 mb-1 transition-all duration-300',
                isDone
                  ? 'border-transparent opacity-30'
                  : isActive
                  ? 'border-green-900/50 bg-green-950/30 shadow-[0_0_20px_rgba(34,197,94,0.05)]'
                  : 'border-transparent opacity-60',
              ].join(' ')}
            >
              {/* Step number / check */}
              <div
                className={[
                  'flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold',
                  isDone
                    ? 'bg-green-950 text-green-400'
                    : isActive
                    ? 'bg-green-400 text-black'
                    : 'bg-neutral-800 text-neutral-600',
                ].join(' ')}
              >
                {isDone ? '✓' : i + 1}
              </div>

              {/* Image */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={step.image}
                alt={step.name}
                className={['h-10 w-10 flex-shrink-0 rounded-md object-cover', isDone ? 'grayscale' : ''].join(' ')}
              />

              {/* Text */}
              <div className="flex-1">
                <p className={['text-sm font-semibold', isActive ? 'text-white' : 'text-neutral-300'].join(' ')}>
                  {step.name}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify no TypeScript errors**

```bash
npx tsc --noEmit
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/RecipePanel.tsx
git commit -m "feat: add RecipePanel component"
```

---

## Task 7: Wire up main page

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/page.tsx`
- Modify: `app/globals.css`

- [ ] **Step 1: Update layout.tsx**

Replace contents of `app/layout.tsx`:

```tsx
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Burger Guide',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fi">
      <body className="bg-neutral-950 text-neutral-100 antialiased">{children}</body>
    </html>
  );
}
```

- [ ] **Step 2: Update globals.css**

Replace contents of `app/globals.css`:

```css
@import "tailwindcss";
```

- [ ] **Step 3: Update page.tsx**

Replace contents of `app/page.tsx`:

```tsx
'use client';

import { BURGER_NAME, STEPS } from '@/data/recipe';
import { VideoPlayer } from '@/components/VideoPlayer';
import { RecipePanel } from '@/components/RecipePanel';
import { useStepSync } from '@/hooks/useStepSync';

export default function Home() {
  const { activeStep, detectedStep, videoRef } = useStepSync(STEPS);

  return (
    <div className="flex h-screen flex-col overflow-hidden">

      {/* Top bar */}
      <header className="flex flex-shrink-0 items-center justify-between border-b border-neutral-800 bg-neutral-900 px-5 py-3">
        <div>
          <p className="text-sm font-bold text-white">🍔 Burger Guide</p>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-400">{BURGER_NAME}</p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-green-900/50 bg-green-950/30 px-3 py-1.5 text-xs text-green-400">
          <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
          AI analysoi kuvaa...
        </div>
      </header>

      {/* Main split layout */}
      <main className="flex flex-1 overflow-hidden">
        <div className="flex-1 overflow-hidden">
          <VideoPlayer
            videoRef={videoRef}
            detectedStep={detectedStep}
            steps={STEPS}
          />
        </div>
        <RecipePanel steps={STEPS} activeStep={activeStep} />
      </main>
    </div>
  );
}
```

- [ ] **Step 4: Start dev server and verify visually**

```bash
npm run dev
```

Open http://localhost:3000. Verify:
- Video plays automatically (muted)
- Recipe panel shows on the right with "Pohja" as active step
- Top bar shows "AI analysoi kuvaa..." with pulsing dot
- When video reaches ~5s, "Pihvi havaittu!" toast appears and recipe panel advances

- [ ] **Step 5: Commit**

```bash
git add app/
git commit -m "feat: wire up main page with video + recipe panel"
```

---

## Task 8: Calibrate timestamps

**Files:**
- Modify: `data/recipe.ts`

- [ ] **Step 1: Watch the video and note timestamps**

Open `public/assets/burger.mp4` in a video player. Note the seconds when each ingredient is placed on the surface:

| Ingredient | Time (s) |
|-----------|----------|
| pihvi | ??? |
| juusto | ??? |
| tomaatti | ??? |
| salaatti | ??? |
| sipuli | ??? |
| kansi | ??? |

- [ ] **Step 2: Update timestamps in data/recipe.ts**

Replace the placeholder `timestamp` values with the real ones observed.

- [ ] **Step 3: Verify in browser**

Run `npm run dev`, watch the video, confirm each "X havaittu!" toast appears at exactly the right moment.

- [ ] **Step 4: Commit**

```bash
git add data/recipe.ts
git commit -m "feat: calibrate timestamps to match burger.mp4"
```

---

## Task 9: Final polish check

- [ ] **Step 1: Test on tablet viewport**

In browser DevTools, set viewport to 1024×768 (landscape tablet). Verify layout doesn't break.

- [ ] **Step 2: Verify all images load**

Open http://localhost:3000 and check no broken images in the recipe panel.

- [ ] **Step 3: Run tests one final time**

```bash
npm test
```
Expected: all tests PASS.

- [ ] **Step 4: Final commit**

```bash
git add -A
git commit -m "feat: burger guide demo complete"
```
