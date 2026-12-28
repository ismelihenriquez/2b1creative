(function (root) {
  'use strict';
  const clamp = value => Math.max(0, Math.min(1, Number(value) || 0));
  const smooth = value => { const p = clamp(value); return p * p * (3 - 2 * p); };
  const mix = (a, b, p) => a + (b - a) * p;
  function sample(value, mobile = false) {
    const p = clamp(value);
    // The entrance is z=8. Both routes cross it into the same room.
    const split = .59;
    const t = smooth(p < split ? p / split : (p - split) / (1 - split));
    const from = p < split ? [mobile ? .6 : 2.4, 3.1, mobile ? 22 : 27] : [.1, 2.65, 10.2];
    const to = p < split ? [.1, 2.65, 10.2] : [0, 2.65, mobile ? 5.6 : 2.8];
    return {
      progress: p,
      position: from.map((n, index) => mix(n, to[index], t)),
      door: smooth((p - .22) / .4),
      intro: 1 - smooth(p / .22),
      chapter: p < .32 ? 'Outside the studio' : p < .78 ? 'Through the entrance' : 'Inside the project gallery',
      inside: p >= .83
    };
  }
  const api = { clamp, smooth, sample };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.StudioJourney = api;
})(typeof window === 'object' ? window : globalThis);
