'use client';

import { RefObject } from 'react';
import { BurgerStep } from '@/data/recipe';

interface VideoPlayerProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  detectedStep: number | null;
  steps: BurgerStep[];
}

export function VideoPlayer({ videoRef, detectedStep, steps }: VideoPlayerProps) {
  const detected = detectedStep !== null ? steps[detectedStep] : null;

  return (
    <div className="relative flex h-full items-center justify-center bg-black p-4">
      <video
        ref={videoRef}
        src="/assets/burger.mp4"
        className="w-full max-w-2xl rounded-xl border border-neutral-800"
        autoPlay
        muted
        loop
        playsInline
      />

      {/* AI status overlay */}
      <div className="absolute bottom-8 left-8 flex items-center gap-2 rounded-full border border-green-900/50 bg-black/80 px-3 py-1.5 text-xs text-green-400">
        <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
        Havaitsee muutoksia...
      </div>

      {/* Detected toast */}
      {detected && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="rounded-2xl border-2 border-green-500 bg-black/90 px-8 py-6 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={detected.image} alt={detected.name} className="mx-auto mb-3 h-16 w-16 rounded-lg object-cover" />
            <p className="text-lg font-bold text-green-400">{detected.name} havaittu!</p>
            <p className="mt-1 text-xs text-neutral-500">Siirtymässä seuraavaan vaiheeseen...</p>
          </div>
        </div>
      )}
    </div>
  );
}
