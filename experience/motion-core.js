(function (root) {
  'use strict';
  const clamp = value => Math.max(0, Math.min(1, value));
  const progress = (now, start, duration) => clamp((now - start) / Math.max(1, duration));
  const ease = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
  const follow = (current, target, elapsed) => current + (target - current) * (1 - Math.exp(-Math.max(0, elapsed) / 85));
  const api = { clamp, progress, ease, follow };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ExperienceMotion = api;
})(typeof window === 'object' ? window : globalThis);
