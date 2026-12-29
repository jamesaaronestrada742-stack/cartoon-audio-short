// Voice-driven helpers, appended to SL by tools/setup.sh. VO = example/<story>/vo.json (prepended as a const).
// Story timing and lip-sync read the measured voice, so nothing is hardcoded to a script.
Object.assign(SL, (() => {
  const D = typeof VO !== 'undefined' ? VO : { total: 0, lines: [], amp: {} };
  const line = (i) => D.lines[i] || { f0: i * 60, f1: i * 60 + 50, role: 'NARRATOR' };
  const lineAt = (f) => D.lines.find((l) => f >= l.f0 && f <= l.f1) || null;
  const who = (f) => (lineAt(f) || {}).role || null;
  const level = (f, role) => { const a = (D.amp[role] || [])[f] || 0; return a < 0.14 ? 0 : a < 0.5 ? 1 : 2; };
  // mouth shape follows the real audio: closed / small o / wide open (variants made in cast_ext.js)
  const talk = (f, role, expr = 'neutral') => { const l = level(f, role); return l ? `${expr}~${l}` : expr; };
  const start = (i, off = 0) => line(i).f0 + off;
  return { VO: D, line, lineAt, who, level, talk, start, total: D.total };
})());
