// Ride warnings. Not a verdict, just the things that usually spoil a park, worked out from how fast the board rolls and how high it pops.
import { foot, KINDS, isRail } from './kit/kit.js?v=2612241503';
const POP = .11, V = 1.1, G = 2.55, RUN = .35;
export function check(park, kit) {
  const out = [], { height, X1, Z1, SETS } = kit, say = (i, text, x, z) => { const q = i < 0 ? { x: park.start[0], z: park.start[1] } : park.pieces[i]; x ??= q.x; z ??= q.z; out.push({ i, text, x, z, y: height(x, z) }); };
  const off = (x, z) => x < .01 || z < .01 || x > X1 - .01 || z > Z1 - .01;
  // is there a clear run from this spot? returns how far you get before a step too tall to roll over, or the edge
  const clear = (x, z, dx, dz, far, y0 = null) => { let y = y0 ?? height(x, z); for (let d = 0; d <= far; d += .01) { const X = x + dx * d, Z = z + dz * d; if (off(X, Z)) return d; const h = height(X, Z); if (h - y > .05) return d; y = h; } return far; };
  park.pieces.forEach((q, i) => {
    const [L, W] = foot(q), a = q.r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), at = (u, v = 0) => [q.x + u * c - v * s, q.z + u * s + v * c], y = SETS[i].y, nm = KINDS[q.t].name.toLowerCase();
    if (q.t === 'kicker' || (q.t === 'bank' && q.d < .06)) { // fly it
      const t = Math.atan(q.t === 'kicker' ? q.h * 1.55 / q.l : q.h / q.l), vx = V * Math.cos(t), vy = V * Math.sin(t); let hit = 0, prev = 0; for (let T = .02; T < 1.6; T += .01) { const [X, Z] = at(L / 2 + vx * T), Y = y + q.h + vy * T - G * T * T / 2; if (off(X, Z)) { hit = 2; break; } const h = height(X, Z); if (h > Y) { if (h - Y > .05 && h - prev > .05) hit = 1; break; } prev = h; } const [X, Z] = at(L / 2); if (hit === 2) say(i, 'This kicker sends you off the edge of the park.', X, Z); else if (hit) say(i, 'You’ll hit a wall after this ' + nm + '. Move the landing closer or clear some space.', X, Z);
    }
    if (q.t === 'stairs' && clear(...at(L / 2 + .02), c, s, .45, 0) < .45) say(i, 'There’s not much room to land at the bottom of these stairs.', ...at(L / 2));
    if (['rail', 'drail', 'down', 'kink', 'dkink', 'rainbow', 'ledge', 'slant', 'hubba', 'stack', 'curb', 'bench', 'table', 'pad', 'planter'].includes(q.t) && !q.up) {
      const long = L >= W ? 1 : 0, e = (long ? L : W) / 2 + .015, ends = [-1, 1].map(k => { const [X, Z] = long ? at(k * e) : at(0, k * e), dx = (long ? c : -s) * k, dz = (long ? s : c) * k; return { x: X, z: Z, run: off(X, Z) ? 0 : clear(X, Z, dx, dz, RUN), g: height(X, Z) }; }); if (ends[0].run < RUN - .05 && ends[1].run < RUN - .05) say(i, 'There’s no room to roll up to this ' + nm + ' from either end.');
      else if (isRail(q.t)) { const t = SETS[i].tubes[0].pts, h = Math.min(t[0][1] - ends[0].g, t[t.length - 1][1] - ends[1].g); if (h > POP) say(i, 'This rail is too high to hop onto. Lower it, or put something in front to jump from.'); if (t.some(([X, Y, Z]) => height(X, Z) > Y - .006)) say(i, 'Part of this rail is buried in another piece.'); }
    }
    if (['quarter', 'ext', 'channel'].includes(q.t)) { const [X, Z] = at(-L / 2 - .01); if (off(X, Z) || clear(X, Z, -c, -s, .4) < .4) say(i, 'There’s no room to ride into this quarter pipe.', X, Z); }
  });
  // two big pieces pushed through each other
  const big = park.pieces.map((q, i) => ({ q, i, f: foot(q) })).filter(o => o.f[1] > .06 && !o.q.up && KINDS[o.q.t].tab !== 'Scenery'); for (let a = 0; a < big.length; a++) for (let b = a + 1; b < big.length; b++) { let [A, B] = [big[a], big[b]]; if (A.f[0] * A.f[1] > B.f[0] * B.f[1]) [A, B] = [B, A]; if (SETS[A.i].y > 0 || Math.hypot(A.q.x - B.q.x, A.q.z - B.q.z) > (Math.hypot(...A.f) + Math.hypot(...B.f)) / 2) continue; const r = A.q.r * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); let n = 0; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const u = ((i + .5) / 8 - .5) * A.f[0], v = ((j + .5) / 8 - .5) * A.f[1], X = A.q.x + u * c - v * s, Z = A.q.z + u * s + v * c; if (SETS[A.i].parts.some(p => p.inn(X, Z) && p.h(X, Z) > .012) && SETS[B.i].parts.some(p => p.inn(X, Z) && p.h(X, Z) > .012)) n++; } if (n > 14) say(A.i, 'This ' + KINDS[A.q.t].name.toLowerCase() + ' is pushed through a ' + KINDS[B.q.t].name.toLowerCase() + '.'); }
  const [x, z, r] = park.start, a = r * Math.PI / 180; if ([[0, 0], [.05, 0], [-.05, 0], [0, .03], [0, -.03]].some(([u, v]) => Math.abs(height(x + u * Math.cos(a) - v * Math.sin(a), z + u * Math.sin(a) + v * Math.cos(a)) - height(x, z)) > .012)) say(-1, 'The start spot isn’t on flat ground.'); else if (clear(x, z, Math.cos(a), Math.sin(a), .3) < .3) say(-1, 'You start facing a wall. Turn the start spot around.');
  return out;
}
