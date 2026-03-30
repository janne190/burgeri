'use client';

import { BURGER_NAME, STEPS } from '@/data/recipe';
import { VideoPlayer } from '@/components/VideoPlayer';
import { RecipePanel } from '@/components/RecipePanel';
import { useStepSync } from '@/hooks/useStepSync';

export default function Home() {
  const { activeStep, detectedStep, videoRef } = useStepSync(STEPS);

  return (
    <div className="flex h-screen flex-col overflow-hidden">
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
      <main className="flex flex-1 overflow-hidden">
        <div className="flex-1 overflow-hidden">
          <VideoPlayer videoRef={videoRef} detectedStep={detectedStep} steps={STEPS} />
        </div>
        <RecipePanel steps={STEPS} activeStep={activeStep} />
      </main>
    </div>
  );
}
