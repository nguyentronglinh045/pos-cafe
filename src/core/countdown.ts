/**
 * Whole seconds left before `deadline`, rounded up; 0 only once it has passed. Both times are fractional
 * `performance.now()` readings, so `(now + 30000) - now` can come out slightly above 30000. Rounding to whole
 * milliseconds first keeps that error from adding a second.
 */
export const secondsUntil = (deadline: number, now: number): number =>
  now < deadline ? Math.max(1, Math.ceil(Math.round(deadline - now) / 1000)) : 0;
