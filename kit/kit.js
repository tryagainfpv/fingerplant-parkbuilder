// The Fingerplant park kit: every piece you can build with, how it rides, and what a park file may hold.
// The builder and the game share this file, so what you build is exactly what you ride. Metres; x and z run along the floor, y is up.
const PI = Math.PI, cl = (x, a, b) => Math.max(a, Math.min(b, x)), has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const ext = (R, H) => Math.sqrt(R * R - (R - H) ** 2), quarter = (p, R, H) => p <= 0 ? 0 : p >= ext(R, H) ? H : R - Math.sqrt(R * R - p * p), RK = 1.25, AP = .02;

// ---------- what's in the box. Sizes are [label, smallest, largest, normal, step]; choices are [label, [names], normal]
const W = (a, b, n) => ['Width', a, b, n, .05], H = (a, b, n) => ['Height', a, b, n, .01], N = (a, b, n) => ['Length', a, b, n, .05], D = n => ['Deck', .02, .6, n, .02];
const TOP = ['On top', ['Nothing', 'Rail', 'Ledge'], 0];
export const KINDS = {
  quarter: { name: 'Quarter pipe', tab: 'Ramps', c: 'red', p: { w: W(.3, 3, .9), h: H(.08, .42, .24), d: D(.14) } },
  corner: { name: 'Corner', tab: 'Ramps', c: 'yellow', p: { h: H(.08, .42, .24), f: ['Roundness', .1, 1.2, .4, .05], d: D(.14) } },
  half: { name: 'Half pipe', tab: 'Ramps', c: 'blue', p: { w: W(.4, 3, 1.2), h: H(.08, .42, .24), g: ['Flat bottom', .2, 2, .6, .05], d: D(.14) } },
  bowl: { name: 'Bowl', tab: 'Ramps', c: 'blue', p: { l: N(1.4, 5, 2.4), w: W(1.3, 4, 1.8), h: H(.10, .30, .24), k: ['Ways in', ['None', 'Banks'], 1] } },
  spine: { name: 'Spine', tab: 'Ramps', c: 'orange', p: { w: W(.3, 3, 1.2), h: H(.08, .30, .20) } },
  kicker: { name: 'Kicker', tab: 'Ramps', c: 'orange', p: { l: N(.2, 1.2, .55), w: W(.15, 1.5, .5), h: H(.02, .20, .085) } },
  bank: { name: 'Bank', tab: 'Ramps', c: 'white', p: { l: N(.15, 1.5, .6), w: W(.15, 3, .8), h: H(.02, .42, .14), d: ['Deck', 0, .8, .15, .05] } },
  roller: { name: 'Rollers', tab: 'Ramps', c: 'yellow', p: { n: ['Bumps', 1, 6, 3, 1], w: W(.2, 2, .8), h: H(.02, .09, .05) } },
  funbox: { name: 'Fun box', tab: 'Shapes', c: 'blue', p: { l: N(.2, 2.5, .8), w: W(.2, 2, .8), h: H(.03, .24, .12), s: ['Ramp length', .15, 1.2, .5, .05], o: TOP } },
  pyramid: { name: 'Pyramid', tab: 'Shapes', c: 'red', p: { l: N(.8, 4, 2), w: W(.8, 4, 1.5), h: H(.04, .24, .14), s: ['Ramp length', .15, 1.2, .5, .05], o: TOP } },
  stairs: { name: 'Stairs', tab: 'Shapes', c: 'black', p: { n: ['Steps', 2, 10, 5, 1], w: W(.4, 2, 1), g: ['Top deck', .3, 3, 1.2, .05], o: ['On top', ['Nothing', 'Handrail', 'Hubbas', 'Both'], 1] } },
  platform: { name: 'Platform', tab: 'Shapes', c: 'white', p: { l: N(.1, 4, 1), w: W(.1, 4, .8), h: H(.02, .42, .12) } },
  rail: { name: 'Flat rail', tab: 'Grinds', c: 'yellow', p: { l: N(.3, 4, 1.4), h: H(.03, .10, .05) } },
  kink: { name: 'Kink rail', tab: 'Grinds', c: 'red', p: { l: N(.8, 4, 1.7), h: H(.05, .16, .09), e: ['Low end', .03, .10, .046, .01] } },
  rainbow: { name: 'Rainbow rail', tab: 'Grinds', c: 'blue', p: { l: N(.6, 3, 1.5), h: H(.06, .24, .14) } },
  ledge: { name: 'Ledge', tab: 'Grinds', c: 'orange', p: { l: N(.2, 4, 1.3), w: W(.05, .6, .15), h: H(.02, .12, .045) } },
  pad: { name: 'Manual pad', tab: 'Grinds', c: 'wood', p: { l: N(.3, 4, 1.2), w: W(.2, 1.5, .5), h: H(.015, .06, .03) } },
  curb: { name: 'Curb', tab: 'Grinds', c: 'white', p: { l: N(.3, 4, 1.8) } },
  table: { name: 'Picnic table', tab: 'Grinds', c: 'wood', p: {} },
  bench: { name: 'Bench', tab: 'Grinds', c: 'wood', p: { l: N(.4, 2, 1) } },
};
export const TABS = ['Ramps', 'Shapes', 'Grinds'];
export const COLORS = { red: '#d8302a', orange: '#ff7418', yellow: '#ffbe18', green: '#2f9e4f', teal: '#1b9aa0', blue: '#1c60d2', pink: '#ee5c9c', white: '#eceae2', black: '#24262c', wood: '#d2935a' };
export const FLOORS = { maple: 'Maple', birch: 'Birch', concrete: 'Concrete', slate: 'Slate' };
export const LIMITS = { bytes: 200000, pieces: 150, name: 28, by: 20, x: [2, 12], z: [2, 8] };

// ---------- the park file. It is plain data: names, numbers and nothing else. Anything we don't know is thrown away, and every number is pulled back into range.
const num = (v, a, b, d) => typeof v === 'number' && Number.isFinite(v) ? Math.round(cl(v, a, b) * 1000) / 1000 : d;
const words = (v, n) => typeof v === 'string' ? Array.from(v.slice(0, 400).normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}<>]/gu, '').replace(/\s+/g, ' ').trim()).slice(0, n).join('') : '';
export const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => (b % 36).toString(36)).join('');
export function cleanPiece(q, X = 12, Z = 8) {
  if (!q || typeof q !== 'object' || typeof q.t !== 'string' || !has(KINDS, q.t)) return null; const k = KINDS[q.t], o = { t: q.t, x: num(q.x, 0, X, X / 2), z: num(q.z, 0, Z, Z / 2), r: Math.round(((num(q.r, -3600, 3600, 0) % 360) + 360) % 360) % 360, c: typeof q.c === 'string' && has(COLORS, q.c) ? q.c : k.c };
  for (const f in k.p) { const d = k.p[f]; o[f] = Array.isArray(d[1]) ? Math.round(num(q[f], 0, d[1].length - 1, d[2])) : d[4] === 1 ? Math.round(num(q[f], d[1], d[2], d[3])) : num(q[f], d[1], d[2], d[3]); } return o;
}
export function cleanPark(j) {
  const X = num(j.size && j.size[0], ...LIMITS.x, 6), Z = num(j.size && j.size[1], ...LIMITS.z, 4), s = Array.isArray(j.start) ? j.start : [];
  return { fingerplant: 1, id: typeof j.id === 'string' && /^[a-z0-9]{6,24}$/.test(j.id) ? j.id : newId(), name: words(j.name, LIMITS.name) || 'My park', by: words(j.by, LIMITS.by), size: [X, Z], floor: typeof j.floor === 'string' && has(FLOORS, j.floor) ? j.floor : 'maple',
    start: [num(s[0], .1, X - .1, .4), num(s[1], .1, Z - .1, Z / 2), Math.round(num(s[2], -3600, 3600, 0)) % 360], pieces: (Array.isArray(j.pieces) ? j.pieces : []).slice(0, LIMITS.pieces).map(q => cleanPiece(q, X, Z)).filter(Boolean) };
}
// Text in, park out. Throws a plain sentence if it isn't one of ours.
export function readPark(text) {
  if (typeof text !== 'string' || text.length > LIMITS.bytes) throw Error('That file is too big to be a Fingerplant park.'); let j; try { j = JSON.parse(text); } catch { throw Error('This isn’t a Fingerplant park.'); }
  if (!j || typeof j !== 'object' || Array.isArray(j) || typeof j.fingerplant !== 'number' || !Array.isArray(j.pieces)) throw Error('This isn’t a Fingerplant park.'); if (j.fingerplant > 1) throw Error('This park was made with a newer version. Update the game to ride it.'); return cleanPark(j);
}
export const writePark = p => JSON.stringify(cleanPark(p));

// ---------- pieces into parts. A part has its own frame: u runs the way it faces, v across it
const curve = (n, L, f) => Array.from({ length: n + 1 }, (_, i) => [L * i / n, f(i / n)]);
const lerpP = (P, u) => { if (u <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (u < P[i][0]) { const [a, b] = P[i - 1], [c, d] = P[i]; return b + (d - b) * (u - a) / (c - a); } return P[P.length - 1][1]; };
const stairs = q => { const h = q.n * .022, a = Math.max(.35, h * 4.2), run = .09, xb = a + q.g; return { h, a, run, xb, xe: xb + (q.n - 1) * run, L: xb + (q.n - 1) * run }; };
const bowl = q => { const E = q.h * 1.2247, d = .14, F = cl(.4, .06, Math.min(q.l, q.w) / 2 - E - d), b = q.k ? q.h * 3.25 : 0; return { E, d, F, S: F + E + d, b }; };
export function foot(q) { // the footprint: length the way it faces, then width
  const E = (q.h || 0) * 1.2247, d = q.d || 0; switch (q.t) {
    case 'quarter': return [AP + E + d, q.w]; case 'corner': return [q.f + E + d, q.f + E + d]; case 'half': return [2 * (AP + E + d) + q.g, q.w]; case 'bowl': return [q.l + 2 * bowl(q).b, q.w]; case 'spine': return [2 * (AP + E + .014), q.w];
    case 'kicker': return [q.l, q.w]; case 'bank': return [q.l + d, q.w]; case 'roller': return [q.n * .42, q.w]; case 'funbox': return [q.l + 2 * q.s, q.w]; case 'pyramid': return [q.l, q.w]; case 'stairs': return [stairs(q).L, q.w]; case 'curb': return [q.l, .10]; case 'table': return [.8, .466]; case 'bench': return [q.l, .18];
    case 'rail': case 'kink': case 'rainbow': return [q.l, .04]; default: return [q.l, q.w]; }
}
const isRail = t => t === 'rail' || t === 'kink' || t === 'rainbow';
export const name = q => KINDS[q.t].name;
// everything one piece is made of, standing at height y
export function expand(q, x0 = q.x, z0 = q.z, deg = q.r, y = 0) {
  const a = deg * PI / 180, CX = Math.cos(a), CZ = Math.sin(a), parts = [], tubes = [], edges = [], lips = [], wor = (u, v) => [x0 + u * CX - v * CZ, z0 + u * CZ + v * CX];
  const add = (t, u, v, r, L, W, o) => { const t0 = r * PI / 2, k = Math.round(Math.cos(t0)), s = Math.round(Math.sin(t0)), cx = CX * k - CZ * s, cz = CZ * k + CX * s, [x, z] = wor(u, v), hx = Math.abs(cx) * L / 2 + Math.abs(cz) * W / 2, hz = Math.abs(cz) * L / 2 + Math.abs(cx) * W / 2;
    const p = { t, x, z, cx, cz, L, W, y, c: q.c, lu: u, lv: v, lr: r, x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, ...o }; p.loc = (X, Z) => [(X - x) * cx + (Z - z) * cz + L / 2, -(X - x) * cz + (Z - z) * cx + W / 2]; p.wor = (u, v) => [x + (u - L / 2) * cx - (v - W / 2) * cz, z + (u - L / 2) * cz + (v - W / 2) * cx];
    p.inn = (X, Z, e = 0) => { const [u, v] = p.loc(X, Z); return u >= -e && u <= L + e && v >= -e && v <= W + e; }; if (p.prof) p.f ||= u => lerpP(p.prof, u); p.at ||= u => p.f(cl(u, 0, L)); p.h = (X, Z) => { const [u, v] = p.loc(X, Z); return y + p.at(cl(u, 0, L), cl(v, 0, W)); }; parts.push(p); return p; };
  const box = (u, v, L, W, H, o = {}) => add('box', u, v, 0, L, W, { H, prof: [[0, H], [L, H]], ...o });
  const prof = (P, W, o = {}, v = 0, u0 = null) => { const L = P[P.length - 1][0]; return add('prof', u0 === null ? 0 : u0 + L / 2, v, 0, L, W, { prof: P, H: Math.max(...P.map(p => p[1])), ...o }); };
  const edge = (u0, v0, u1, v1, y0, y1, nu, nv, nm) => { const A = wor(u0, v0), B = wor(u1, v1), n = [nu * CX - nv * CZ, nu * CZ + nv * CX]; edges.push({ a: [A[0], y + y0, A[1]], b: [B[0], y + y1, B[1]], n, name: nm }); };
  const sides = (p, nm, ends) => { const e = .003, u0 = p.lu - p.L / 2, u1 = p.lu + p.L / 2, v0 = p.lv - p.W / 2, v1 = p.lv + p.W / 2, h = p.H + .001 + (p.dy || 0); edge(u0 + .005, v0 + e, u1 - .005, v0 + e, h, h, 0, -1, nm); edge(u0 + .005, v1 - e, u1 - .005, v1 - e, h, h, 0, 1, nm); if (ends) { edge(u0 + e, v0 + .005, u0 + e, v1 - .005, h, h, -1, 0, nm); edge(u1 - e, v0 + .005, u1 - e, v1 - .005, h, h, 1, 0, nm); } };
  const tube = (P, v, nm, c = q.c) => tubes.push({ name: nm, c, loc: P.map(([u, h]) => [u, h, v]), pts: P.map(([u, h]) => { const [X, Z] = wor(u, v); return [X, y + h, Z]; }) });
  const LY = .0065, lip = (nm, P, closed) => lips.push({ name: nm, closed: !!closed, loc: P, q: P.map(([u, v, h, nu, nv]) => { const [X, Z] = wor(u, v); return [X, y + h + LY, Z, nu * CX - nv * CZ, nu * CZ + nv * CX]; }) });
  const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  // a quarter pipe rising toward quarter turn r; u v is the middle of its footprint
  const qp = (u, v, r, W, H, dk, o = {}) => { const R = H * RK, E = ext(R, H), L = AP + E + dk, P = [[0, 0], [AP, 0]]; for (let i = 1; i <= 18; i++) { const a = i / 18 * Math.acos((R - H) / R); P.push([AP + R * Math.sin(a), R - R * Math.cos(a)]); } P.push([L, H]);
    const p = add('prof', u, v, r, L, W, { R, H, E, dk, prof: P, smooth: 1, ...o }); p.f = u => quarter(u - AP, R, H); p.curve = (X, Z) => { const u = p.loc(X, Z)[0] - AP; return u > -.02 && u < E + .02; }; p.ramp = (X, Z) => { const d = AP + E - p.loc(X, Z)[0]; return d > -.03 && d < E ? { n: [-p.cx, -p.cz], depth: d, out: o.spine ? .075 : dk >= .08 ? .10 : 0, top: y + H, ...(o.spine ? { spine: true } : dk >= .08 ? { lazy: true } : {}) } : null; };
    const [c, s] = DIR[r], l = AP + E - L / 2, at = w => [u + l * c - w * s, v + l * s + w * c, H, -c, -s]; if (!o.nolip) lip(o.spine ? 'spine' : 'coping', [at(-W / 2 + .004), at(W / 2 - .004)]); return p; };
  // the inside corner of a bowl; the curve is centred on its low corner and it opens toward quarter turn r
  const corner = (u, v, r, F, H, dk, o = {}) => { const R = H * RK, E = ext(R, H), S = F + E + dk, d = (a, b) => Math.hypot(Math.max(0, a), Math.max(0, b)) - F, p = add('corner', u, v, r, S, S, { R, H, E, F, dk, at: (a, b) => quarter(d(a, b), R, H), ...o });
    p.curve = (X, Z) => { const q = d(...p.loc(X, Z)); return q > -.02 && q < E + .02; }; p.ramp = (X, Z) => { const [a, b] = p.loc(X, Z), q = E - d(a, b); if (q < -.03 || q > E) return null; const l = Math.hypot(a, b) || 1, i = -a / l, k = -b / l; return { n: [i * p.cx - k * p.cz, i * p.cz + k * p.cx], depth: q, out: dk >= .08 ? .10 : 0, lazy: dk >= .08, round: true, top: y + H }; }; return p; };
  const arcs = (u, v, r, a0, a1, H, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n, c = Math.cos(a), s = Math.sin(a); return [u + r * c, v + r * s, H, -c, -s]; });
  const onTop = (l, h) => { if (q.o === 2) { const p = box(0, 0, l * .84, .15, .042, { dy: h, c: 'white', strip: 1 }), f = p.at; p.at = u => h + f(u); p.y0 = h; sides(p, 'ledge'); } };
  const [L, Wd] = foot(q), h = q.h;
  switch (q.t) {
    case 'quarter': qp(0, 0, 0, q.w, h, q.d); break;
    case 'corner': { const E = h * 1.2247; corner(0, 0, 0, q.f, h, q.d); lip('coping', arcs(-L / 2, -L / 2, q.f + E, .004, PI / 2 - .004, h)); break; }
    case 'half': { const l = AP + h * 1.2247 + q.d, m = (q.g + l) / 2; qp(m, 0, 0, q.w, h, q.d); qp(-m, 0, 2, q.w, h, q.d); break; }
    case 'bowl': { const { E, d, F, S, b } = bowl(q), a = q.l / 2 - S, c = q.w / 2 - S, k = F + E, i = S / 2, l = AP + E + d; corner(a + i, c + i, 0, F, h, d); corner(-a - i, c + i, 1, F, h, d); corner(-a - i, -c - i, 2, F, h, d); corner(a + i, -c - i, 3, F, h, d); const o = { nolip: 1 };
      if (a > .001) { qp(0, q.w / 2 - l / 2, 1, 2 * a, h, d, { ...o, c: 'white' }); qp(0, -q.w / 2 + l / 2, 3, 2 * a, h, d, { ...o, c: 'white' }); } if (c > .001) { qp(q.l / 2 - l / 2, 0, 0, 2 * c, h, d, { ...o, c: 'white' }); qp(-q.l / 2 + l / 2, 0, 2, 2 * c, h, d, { ...o, c: 'white' }); }
      lip('bowl', [...arcs(a, c, k, 0, PI / 2, h), ...arcs(-a, c, k, PI / 2, PI, h), ...arcs(-a, -c, k, PI, 1.5 * PI, h), ...arcs(a, -c, k, 1.5 * PI, 2 * PI, h)], true); if (b) { const w = Math.min(q.w * .6, 1.4); prof([[0, 0], [b, h]], w, {}, 0, -L / 2); prof([[0, h], [b, 0]], w, {}, 0, q.l / 2); } break; }
    case 'spine': { const l = AP + h * 1.2247 + .014; qp(-l / 2, 0, 0, q.w, h, .014, { spine: 1 }); qp(l / 2, 0, 2, q.w, h, .014, { spine: 1 }); break; }
    case 'kicker': prof(curve(14, q.l, t => h * Math.pow(t, 1.55)), q.w, { smooth: 1 }); break;
    case 'bank': prof(q.d ? [[0, 0], [q.l, h], [L, h]] : [[0, 0], [q.l, h]], q.w); break;
    case 'roller': prof(curve(16 * q.n, L, t => h * Math.sin(PI * q.n * t) ** 2), q.w, { smooth: 1 }); break;
    case 'funbox': { prof([[0, 0], [q.s, h], [q.s + q.l, h], [L, 0]], q.w); const m = q.l / 2; if (q.o === 1) tube([[-m - q.s + .06, .055], [-m, h + .052], [m, h + .052], [m + q.s - .06, .055]], 0, 'fun box rail', 'yellow'); onTop(q.l, h); break; }
    case 'pyramid': { const s = Math.min(q.s, Math.min(q.l, q.w) / 2 - .05), m = q.l / 2; add('pyr', 0, 0, 0, L, Wd, { H: h, b: s, at: (u, v) => h * cl(Math.min(u, L - u, v, Wd - v) / s, 0, 1) }); if (q.o === 1) tube([[-m + s * .4, h * .4 + .055], [-m + s + .02, h + .055], [m - s - .02, h + .055], [m - s * .4, h * .4 + .055]], 0, 'pyramid rail', 'yellow'); onTop(q.l - 2 * s, h); break; }
    case 'stairs': { const s = stairs(q), P = [[0, 0], [s.a, s.h], [s.xb, s.h]], o = -L / 2; for (let i = 1; i <= q.n; i++) { const u = s.xb + (i - 1) * s.run, y = s.h * (1 - i / q.n); P.push([u + 1e-4, y]); if (i < q.n) P.push([u + s.run, y]); } prof(P, q.w, { t: 'prof', steps: 1 }); const b = o + s.xb, e = o + s.xe;
      if (q.o & 1) tube([[b - .22, s.h + .058], [b - .02, s.h + .058], [e + .02, .058], [e + .20, .058]], 0, 'handrail', 'yellow'); if (q.o & 2) { const Q = [[0, s.h + .042], [.24, s.h + .042], [.24 + e - b + .05, .046], [.24 + e - b + .19, .046]]; for (const v of [-q.w / 2 + .045, q.w / 2 - .045]) { prof(Q, .085, { c: 'wood', strip: 1 }, v, b - .24); for (const s of [-1, 1]) for (let i = 1; i < Q.length; i++) edge(b - .24 + Q[i - 1][0], v + s * .0395, b - .24 + Q[i][0], v + s * .0395, Q[i - 1][1] + .001, Q[i][1] + .001, 0, s, 'hubba'); } } break; }
    case 'platform': sides(box(0, 0, q.l, q.w, h), 'platform', 1); break;
    case 'ledge': sides(box(0, 0, q.l, q.w, h, { strip: 1 }), 'ledge', q.w > .2); break;
    case 'pad': sides(box(0, 0, q.l, q.w, h, { strip: 1 }), 'manual pad', 1); break;
    case 'curb': sides(box(0, 0, q.l, .10, .028), 'curb'); break;
    case 'bench': sides(box(0, 0, q.l, .18, .062, { slab: .012 }), 'bench'); break;
    case 'table': sides(box(0, 0, .8, .25, .072, { slab: .010 }), 'picnic table'); for (const s of [-1, 1]) sides(box(0, s * .195, .8, .076, .038, { slab: .009 }), 'bench'); break;
    case 'rail': tube([[-L / 2, h], [L / 2, h]], 0, 'flat rail'); break;
    case 'kink': { const m = L / 2, k = Math.min(.45, L * .3); tube([[-m, h], [-m + L * .42, h], [-m + L * .42 + k, Math.min(q.e, h)], [m, Math.min(q.e, h)]], 0, 'kink rail'); break; }
    case 'rainbow': tube(curve(12, L, t => .045 + (h - .045) * Math.sin(PI * t)).map(([u, y]) => [u - L / 2, y]), 0, 'rainbow rail'); break;
  }
  return { q, y, parts, tubes, edges, lips };
}

// ---------- a whole park, ready to ride
export function makeKit(park) {
  const [X1, Z1] = park.size, B = 5, NB = Math.ceil(X1 * B), MB = Math.ceil(Z1 * B), BIN = Array.from({ length: NB * MB }, () => []), PARTS = [], SETS = new Array(park.pieces.length), RAILS = [], TUBES = [];
  const at = (x, z) => BIN[Math.floor(cl(z, 0, Z1 - 1e-6) * B) * NB + Math.floor(cl(x, 0, X1 - 1e-6) * B)], height = (x, z) => { let y = 0; for (const p of at(x, z)) if (p.inn(x, z)) { const h = p.h(x, z); if (h > y) y = h; } return y; };
  // big things go down first; anything smaller that sits wholly on a flat top is lifted onto it
  const area = q => { const [a, b] = foot(q); return isRail(q.t) ? 0 : a * b; }; for (const i of park.pieces.map((_, i) => i).sort((a, b) => area(park.pieces[b]) - area(park.pieces[a]) || a - b)) {
    const q = park.pieces[i], [L, W] = foot(q), a = q.r * PI / 180, c = Math.cos(a), s = Math.sin(a), m = L / 2 - .012, n = W / 2 - .006, S = (isRail(q.t) ? [[-m, 0], [m, 0]] : [-1, 0, 1].flatMap(i => [-1, 0, 1].map(k => [i * m, k * n]))).map(([u, v]) => height(q.x + u * c - v * s, q.z + u * s + v * c)), lo = Math.min(...S), hi = Math.max(...S), e = expand(q, q.x, q.z, q.r, hi - lo < .002 && lo > .005 ? lo : 0);
    SETS[i] = e; for (const p of e.parts) { PARTS.push(p); for (let i = Math.max(0, Math.floor((p.x0 - .04) * B)); i <= Math.min(NB - 1, Math.floor((p.x1 + .04) * B)); i++) for (let j = Math.max(0, Math.floor((p.z0 - .04) * B)); j <= Math.min(MB - 1, Math.floor((p.z1 + .04) * B)); j++) BIN[j * NB + i].push(p); } TUBES.push(...e.tubes); }
  for (const t of TUBES) for (let i = 1; i < t.pts.length; i++) RAILS.push([...t.pts[i - 1], ...t.pts[i], t.name]);
  // an edge only counts where there's a drop beside it
  for (const e of SETS.flatMap(s => s.edges)) { const { a, b, n } = e, K = 24, g = k => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k); let from = -1; for (let i = 0; i <= K; i++) { const p = i < K ? g((i + .5) / K) : null, X = p && p[0] + n[0] * .02, Z = p && p[2] + n[1] * .02, open = p && height(X, Z) < p[1] - .012; if (open && from < 0) from = i; if (!open && from >= 0) { if (i - from > 1) RAILS.push([...g(from / K), ...g(i / K), e.name]); from = -1; } } }
  const top = (x, z) => { let b = null, y = -1; for (const p of at(x, z)) if (p.curve && p.inn(x, z, .022)) { const h = p.h(x, z); if (h > y && p.curve(x, z)) { y = h; b = p; } } return b; };
  const isCurve = (x, z) => { const p = top(x, z); return !!p && height(x, z) < p.y + p.H + .02; }, rampAt = (x, z) => { let b = null; for (const p of at(x, z)) if (p.ramp && p.inn(x, z, .03)) { const r = p.ramp(x, z); if (r && (!b || Math.abs(r.depth) < Math.abs(b.depth))) b = r; } return b; };
  return { X1, Z1, PARTS, SETS, RAILS, TUBES, LIPS: joinLips(SETS.flatMap(s => s.lips)), height, isCurve, rampAt, at };
}
// lips that meet end to end become one long lip, so a grind carries on round the corner
function joinLips(list) {
  const out = [], open = list.filter(l => !l.closed).map(l => ({ name: l.name, q: l.q.slice() })); for (const l of list) if (l.closed) out.push(path(l.name, l.q, true));
  const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < .025 && a[3] * b[3] + a[4] * b[4] > .9; while (open.length) { const l = open.pop(); let go = true, shut = false; while (go) { go = false; for (let i = 0; i < open.length; i++) { const o = open[i].q, e = l.q[l.q.length - 1], s = l.q[0]; if (near(e, o[0])) l.q.push(...o); else if (near(e, o[o.length - 1])) l.q.push(...o.slice().reverse()); else if (near(s, o[o.length - 1])) l.q.unshift(...o); else if (near(s, o[0])) l.q.unshift(...o.slice().reverse()); else continue; open.splice(i, 1); go = true; break; } } if (l.q.length > 4 && near(l.q[0], l.q[l.q.length - 1])) shut = true; out.push(path(l.name, l.q, shut)); } return out;
}
function path(name, q, closed) { if (closed) q = [...q, q[0]]; const S = [0]; for (let i = 1; i < q.length; i++) S.push(S[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][2] - q[i - 1][2])); const L = S[S.length - 1];
  return { L, name, closed, o: 0, q, near: (x, z) => { let m = 1e9, r = 0; for (let i = 0; i + 1 < q.length; i++) { const ax = q[i][0], az = q[i][2], bx = q[i + 1][0] - ax, bz = q[i + 1][2] - az, l2 = bx * bx + bz * bz || 1e-9, t = cl(((x - ax) * bx + (z - az) * bz) / l2, 0, 1), e = (ax + bx * t - x) ** 2 + (az + bz * t - z) ** 2; if (e < m) { m = e; r = S[i] + t * (S[i + 1] - S[i]); } } return r; },
    at: s => { s = closed ? ((s % L) + L) % L : cl(s, 0, L - 1e-6); let i = 0; while (i < q.length - 2 && S[i + 1] <= s) i++; const l = S[i + 1] - S[i] || 1e-6, f = (s - S[i]) / l, a = q[i], b = q[i + 1], g = k => a[k] + (b[k] - a[k]) * f, ix = g(3), iz = g(4), n = Math.hypot(ix, iz) || 1; return { x: g(0), y: g(1), z: g(2), tx: (b[0] - a[0]) / l, tz: (b[2] - a[2]) / l, ix: ix / n, iz: iz / n }; } }; }
