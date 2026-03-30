import { describe, it, expect } from 'vitest';
import { getActiveStep } from './useStepSync';
import { STEPS } from '../data/recipe';

describe('getActiveStep', () => {
  it('returns 0 at time 0', () => {
    expect(getActiveStep(0, STEPS)).toBe(0);
  });
  it('advances to step 1 at pihvi timestamp', () => {
    expect(getActiveStep(STEPS[1].timestamp, STEPS)).toBe(1);
  });
  it('advances to step 1 past pihvi timestamp', () => {
    expect(getActiveStep(STEPS[1].timestamp + 1, STEPS)).toBe(1);
  });
  it('returns last step at end of video', () => {
    expect(getActiveStep(9999, STEPS)).toBe(STEPS.length - 1);
  });
  it('does not advance before timestamp', () => {
    expect(getActiveStep(STEPS[1].timestamp - 0.1, STEPS)).toBe(0);
  });
});
