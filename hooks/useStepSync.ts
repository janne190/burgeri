import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { BurgerStep } from '../data/recipe';

export function getActiveStep(currentTime: number, steps: BurgerStep[]): number {
  let active = 0;
  for (let i = 0; i < steps.length; i++) {
    if (currentTime >= steps[i].timestamp) active = i;
  }
  return active;
}

interface UseStepSyncResult {
  activeStep: number;
  detectedStep: number | null;
  videoRef: RefObject<HTMLVideoElement | null>;
}

export function useStepSync(steps: BurgerStep[]): UseStepSyncResult {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [detectedStep, setDetectedStep] = useState<number | null>(null);
  const prevStep = useRef(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let toastTimer: ReturnType<typeof setTimeout> | null = null;
    const handle = () => {
      const next = getActiveStep(video.currentTime, steps);
      if (next !== prevStep.current) {
        prevStep.current = next;
        setActiveStep(next);
        setDetectedStep(next);
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => setDetectedStep(null), 2000);
      }
    };
    video.addEventListener('timeupdate', handle);
    return () => {
      video.removeEventListener('timeupdate', handle);
      if (toastTimer) clearTimeout(toastTimer);
    };
  }, [steps]);

  return { activeStep, detectedStep, videoRef };
}
