// Day-cycle sky system, appended to SL by tools/setup.sh (after camrig.js). One ordered cycle:
//   sunrise -> day -> noon -> afternoon -> sunset -> night -> midnight -> (sunrise)
// A story declares a timeline  SKY = [{ f, phase, jump? }]  and exports  lightFor = (S, f) => SL.skyAt(f, SKY).
// Between two keys the sky, sun/moon position, light colour, shadow angle and fog tint glide through EVERY phase in between,
// always forward in time. A key with `jump: true` is an explicit time jump (new scene / "the next morning"): it snaps there
// and tools/polish_gates.mjs accepts that one snap. Any other abrupt atmosphere change fails the gate.
Object.assign(SL, (() => {
  const ORDER = ['sunrise', 'day', 'noon', 'afternoon', 'sunset', 'night', 'midnight'];
  const P = {
    sunrise:   { az: 205, el: 9,  hemi: 0.95, sunI: 2.0, sky: '#c9b6d8', ground: '#8a7058', sun: '#ffcf9a', fog: '#f3d2c0', fogNear: 14, fogFar: 70, skyTop: '#5f86c8', skyHor: '#ffd9b8', sat: 1.08, vig: 0.26, shadowExt: 12 },
    day:       { az: 122, el: 46, hemi: 1.15, sunI: 2.4, sky: '#c4d6f2', ground: '#9a8a62', sun: '#fff1dc', fog: '#d3e2ee', fogNear: 16, fogFar: 85, skyTop: '#2f86c8', skyHor: '#d3e6f2', sat: 1.1, vig: 0.2, shadowExt: 14 },
    noon:      { az: 80,  el: 70, hemi: 1.25, sunI: 2.6, sky: '#cfe2fa', ground: '#a09068', sun: '#fffaf0', fog: '#dcebf5', fogNear: 18, fogFar: 90, skyTop: '#2478c0', skyHor: '#d9ecf8', sat: 1.1, vig: 0.16, shadowExt: 14 },
    afternoon: { az: 52,  el: 36, hemi: 1.1, sunI: 2.5, sky: '#bccaee', ground: '#9a8058', sun: '#ffe2b4', fog: '#e6dcc8', fogNear: 16, fogFar: 84, skyTop: '#3a7ec0', skyHor: '#f0dcc0', sat: 1.1, vig: 0.22, shadowExt: 13 },
    sunset:    { az: 28,  el: 16, hemi: 1.0, sunI: 2.5, sky: '#a89cd0', ground: '#7a5440', sun: '#ffae68', fog: '#f0c0a0', fogNear: 16, fogFar: 80, skyTop: '#5f66ac', skyHor: '#ffb27a', sat: 1.12, vig: 0.3, shadowExt: 12 },
    night:     { az: -20, el: 36, hemi: 0.55, sunI: 1.0, sky: '#34406e', ground: '#242a44', sun: '#9fb4ff', fog: '#2a3354', fogNear: 12, fogFar: 60, skyTop: '#0c1230', skyHor: '#2c3a6a', sat: 0.95, vig: 0.4, shadowExt: 12 },
    midnight:  { az: -50, el: 58, hemi: 0.4, sunI: 0.8, sky: '#232c54', ground: '#171b30', sun: '#8fa4f0', fog: '#161c38', fogNear: 10, fogFar: 55, skyTop: '#050816', skyHor: '#162048', sat: 0.9, vig: 0.45, shadowExt: 12 },
  };
  const NUM = ['az', 'el', 'hemi', 'sunI', 'fogNear', 'fogFar', 'sat', 'vig', 'shadowExt'];
  const COL = ['sky', 'ground', 'sun', 'fog', 'skyTop', 'skyHor'];
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const hex = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const sm = (u) => u * u * (3 - 2 * u);
  const mix = (A, B, u) => {
    const o = {};
    for (const k of NUM) o[k] = A[k] + (B[k] - A[k]) * u;
    for (const k of COL) { const a = rgb(A[k]), b = rgb(B[k]); o[k] = hex(a.map((v, i) => v + (b[i] - v) * u)); }
    return o;
  };
  // position p on the cycle: 0 = sunrise ... 6 = midnight, 7 wraps back to sunrise (the sun azimuth keeps turning the same way)
  const at = (p) => {
    const n = ORDER.length; p = ((p % n) + n) % n;
    const i = Math.floor(p), j = (i + 1) % n, A = P[ORDER[i]];
    const B = j === 0 ? { ...P[ORDER[0]], az: P[ORDER[0]].az - 360 } : P[ORDER[j]];
    const o = mix(A, B, p - i); o.az = ((o.az % 360) + 360) % 360; return o;
  };
  const phaseLight = (name) => { const i = ORDER.indexOf(name); if (i < 0) throw new Error(`unknown sky phase "${name}" (use ${ORDER.join(', ')})`); return at(i); };
  const skyAt = (f, track) => {
    let i = 0; while (i + 1 < track.length && track[i + 1].f <= f) i++;
    const a = track[i], b = track[i + 1], ia = ORDER.indexOf(a.phase);
    if (ia < 0) throw new Error(`unknown sky phase "${a.phase}"`);
    if (!b || b.jump) return at(ia);
    const ib = ORDER.indexOf(b.phase);
    if (ib < 0) throw new Error(`unknown sky phase "${b.phase}"`);
    const steps = (ib - ia + ORDER.length) % ORDER.length;
    return at(ia + steps * sm(Math.max(0, Math.min(1, (f - a.f) / Math.max(1, b.f - a.f)))));
  };
  // warm/cool tint for character cards that follows the key light
  const tintAt = (f, track) => { const s = rgb(skyAt(f, track).sun); return hex(s.map((v) => 255 + (v - 255) * 0.45)); };
  return { SKY_ORDER: ORDER, phaseLight, skyAt, tintAt };
})());
