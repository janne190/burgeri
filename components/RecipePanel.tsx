'use client';

import { BurgerStep } from '@/data/recipe';

interface RecipePanelProps {
  steps: BurgerStep[];
  activeStep: number;
}

export function RecipePanel({ steps, activeStep }: RecipePanelProps) {
  const nextIndex = activeStep + 1;
  const next = steps[nextIndex];
  const isComplete = activeStep === steps.length - 1;

  return (
    <div className="flex h-full w-[340px] flex-shrink-0 flex-col border-l border-neutral-800 bg-neutral-950">

      {/* Hero — shows what to add NEXT */}
      {isComplete ? (
        <div className="m-3 flex items-center justify-center gap-3 rounded-xl border border-green-900/30 bg-neutral-900 p-6">
          <span className="text-3xl">🍔</span>
          <div>
            <p className="text-xs uppercase tracking-widest text-neutral-500">Valmis!</p>
            <h2 className="text-xl font-extrabold text-white">Burgeri koossa</h2>
          </div>
        </div>
      ) : (
        <div className="m-3 flex items-center gap-4 rounded-xl border border-green-900/30 bg-neutral-900 p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={next.image} alt={next.name} className="h-16 w-16 flex-shrink-0 rounded-lg border border-green-900/40 object-cover" />
          <div className="flex-1">
            <p className="text-xs uppercase tracking-widest text-neutral-500">Seuraavaksi</p>
            <h2 className="text-xl font-extrabold text-white">{next.name}</h2>
            <p className="mt-0.5 text-xs text-green-400">{next.instruction}</p>
          </div>
          <span className="animate-bounce text-2xl text-green-400">↑</span>
        </div>
      )}

      {/* Counter */}
      <div className="px-4 pb-2">
        <p className="text-xs uppercase tracking-widest text-neutral-600">
          Vaihe <span className="text-lg font-bold text-amber-400">{activeStep + 1}</span> / {steps.length}
        </p>
      </div>

      {/* Steps list */}
      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {steps.map((step, i) => {
          const isDone = i <= activeStep;
          const isActive = i === nextIndex && !isComplete;
          return (
            <div
              key={step.id}
              className={[
                'mb-1 flex items-center gap-3 rounded-lg border px-3 py-2.5 transition-all duration-300',
                isDone ? 'border-transparent opacity-30' :
                isActive ? 'border-green-900/50 bg-green-950/30' :
                'border-transparent opacity-60',
              ].join(' ')}
            >
              <div className={[
                'flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold',
                isDone ? 'bg-green-950 text-green-400' :
                isActive ? 'bg-green-400 text-black' :
                'bg-neutral-800 text-neutral-600',
              ].join(' ')}>
                {isDone ? '✓' : i + 1}
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={step.image} alt={step.name} className={['h-10 w-10 flex-shrink-0 rounded-md object-cover', isDone ? 'grayscale' : ''].join(' ')} />
              <p className={['flex-1 text-sm font-semibold', isActive ? 'text-white' : 'text-neutral-300'].join(' ')}>
                {step.name}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
