// Shot plan for "The Bread on the Bridge" (50 s, 30 fps, 2 parts).
// Part 0 = frames 0-899 (beats 1-7). Part 1 = frames 900-1499 (beats 8-10).
// Scene drawing code is written in Phase 3, one part at a time.
export const FPS = 30, TOTAL = 1500, DECK = 6;
export const SHOTS = [
  { id: 'dawn',     a: 0,    b: 119,  light: 'day' },     // beat 1  0.00-4.00
  { id: 'trap',     a: 120,  b: 209,  light: 'day' },     // beat 2  4.00-7.00
  { id: 'basket',   a: 210,  b: 329,  light: 'day' },     // beat 3  7.00-11.00
  { id: 'night',    a: 330,  b: 449,  light: 'night' },   // beat 4 11.00-15.00
  { id: 'grab',     a: 450,  b: 599,  light: 'night' },   // beat 5 15.00-20.00
  { id: 'springs',  a: 600,  b: 749,  light: 'night' },   // beat 6 20.00-25.00
  { id: 'lantern',  a: 750,  b: 899,  light: 'golden' },  // beat 7 25.00-30.00  (part 0 ends)
  { id: 'reveal',   a: 900,  b: 1079, light: 'golden' },  // beat 8 30.00-36.00
  { id: 'bite',     a: 1080, b: 1259, light: 'day' },     // beat 9 36.00-42.00
  { id: 'sunset',   a: 1260, b: 1499, light: 'sunset' },  // beat 10 42.00-50.00
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
