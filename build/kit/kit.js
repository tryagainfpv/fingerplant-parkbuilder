// The Fingerplant park kit: every piece you can build with, how it rides, and what a park file may hold.
// The builder and the game share this file, so what you build is exactly what you ride. Metres; x and z run along the floor, y is up.
const PI = Math.PI, cl = (x, a, b) => Math.max(a, Math.min(b, x)), has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const ext = (R, H) => Math.sqrt(R * R - (R - H) ** 2), quarter = (p, R, H) => p <= 0 ? 0 : p >= ext(R, H) ? H : R - Math.sqrt(R * R - p * p), RK = 1.25, AP = .02;

// ---------- what's in the box. Sizes are [label, smallest, largest, normal, step]; choices are [label, [names], normal]
const W = (a, b, n) => ['Width', a, b, n, .05], H = (a, b, n) => ['Height', a, b, n, .01], N = (a, b, n) => ['Length', a, b, n, .05], D = n => ['Deck', .02, .6, n, .02];
const TOP = ['On top', ['Nothing', 'Rail', 'Ledge'], 0], BAR = ['Bar', ['Round', 'Square'], 0], S = (a, b, n, t = 'Slope length') => [t, a, b, n, .05], E = (a, b, n) => ['Low end', a, b, n, .01], LEAN = ['One end up', 0, .40, 0, .005], LH = H(.03, .42, .12), LS = S(.15, 1.5, .5);
export const KINDS = {
  quarter: { name: 'Quarter pipe', tab: 'Ramps', c: 'red', p: { w: W(.3, 3, .9), h: H(.08, .42, .24), d: D(.14) } },
  ext: { name: 'Extension', tab: 'Ramps', c: 'red', p: { w: W(.8, 3, 1.6), h: H(.08, .32, .20), e: ['Extra height', .02, .12, .06, .01], g: ['Tall part', .3, 2, .6, .05], d: D(.14) } },
  channel: { name: 'Channel gap', tab: 'Ramps', c: 'blue', p: { w: W(.9, 3, 1.8), h: H(.08, .36, .22), g: ['Channel', .15, .8, .35, .05], d: D(.16) } },
  half: { name: 'Half pipe', tab: 'Ramps', c: 'blue', p: { w: W(.4, 3, 1.2), h: H(.08, .42, .24), g: ['Flat bottom', .2, 2, .6, .05], d: D(.14) } },
  dhalf: { name: 'Spine mini', tab: 'Ramps', c: 'teal', p: { w: W(.4, 3, 1.2), h: H(.08, .30, .20), g: ['Flat bottom', .3, 1.5, .55, .05], d: D(.14) } },
  spine: { name: 'Spine', tab: 'Ramps', c: 'orange', p: { w: W(.3, 3, 1.2), h: H(.08, .30, .20) } },
  rollin: { name: 'Roll-in', tab: 'Ramps', c: 'yellow', p: { w: W(.3, 3, .8), h: H(.10, .60, .36), d: ['Deck', .1, 1.2, .35, .05] } },
  kicker: { name: 'Kicker', tab: 'Ramps', c: 'orange', p: { l: N(.2, 1.2, .55), w: W(.15, 1.5, .5), h: H(.02, .20, .085) } },
  bank: { name: 'Bank', tab: 'Ramps', c: 'white', p: { l: N(.15, 1.5, .6), w: W(.15, 3, .8), h: H(.02, .42, .14), d: ['Deck', 0, .8, .15, .05] } },
  roller: { name: 'Rollers', tab: 'Ramps', c: 'yellow', p: { n: ['Bumps', 1, 6, 3, 1], w: W(.2, 2, .8), h: H(.02, .09, .05) } },
  corner: { name: 'Round corner', tab: 'Corners', c: 'yellow', diag: 1, p: { h: H(.08, .42, .24), f: ['Roundness', .1, 1.2, .4, .05], d: D(.14) } },
  square: { name: 'Square corner', tab: 'Corners', c: 'orange', diag: 1, p: { h: H(.08, .42, .24), f: ['Flat inside', 0, 1.2, .3, .05], d: D(.14) } },
  hip: { name: 'Hip', tab: 'Corners', c: 'red', diag: 1, p: { h: H(.08, .42, .24), d: ['Deck', .10, 1.2, .3, .05] } },
  bankin: { name: 'Bank corner', tab: 'Corners', c: 'white', diag: 1, p: { h: H(.02, .42, .14), s: S(.15, 1.5, .6), f: ['Flat inside', 0, 1.2, .2, .05], d: ['Deck', 0, .8, .15, .05] } },
  bankhip: { name: 'Bank hip', tab: 'Corners', c: 'blue', diag: 1, p: { h: H(.02, .42, .14), s: S(.15, 1.5, .6), d: ['Deck', .05, 1.5, .3, .05] } },
  berm: { name: 'Berm', tab: 'Corners', c: 'orange', diag: 1, p: { h: H(.05, .36, .16), s: S(.15, 1, .4), f: ['Roundness', .2, 2, .7, .05], d: ['Deck', 0, .6, .1, .05] } },
  bowl: { name: 'Bowl', tab: 'Corners', c: 'blue', p: { l: N(1.4, 5, 2.4), w: W(1.3, 4, 1.8), h: H(.10, .30, .24), k: ['Ways in', ['None', 'Banks'], 1] } },
  volcano: { name: 'Volcano', tab: 'Corners', c: 'red', p: { h: H(.04, .30, .14), s: S(.15, 1.2, .5), f: ['Top', .05, 1, .2, .05] } },
  mound: { name: 'Mound', tab: 'Corners', c: 'green', p: { w: ['Size', .4, 3, 1.2, .05], h: H(.02, .24, .10) } },
  funbox: { name: 'Fun box', tab: 'Street', c: 'blue', p: { l: N(.2, 2.5, .8), w: W(.2, 2, .8), h: H(.03, .24, .12), s: S(.15, 1.2, .5, 'Ramp length'), o: TOP } },
  pyramid: { name: 'Pyramid', tab: 'Street', c: 'red', p: { l: N(.8, 4, 2), w: W(.8, 4, 1.5), h: H(.04, .24, .14), s: S(.15, 1.2, .5, 'Ramp length'), o: TOP } },
  aframe: { name: 'A-frame', tab: 'Street', c: 'orange', p: { w: W(.3, 2, .8), h: H(.03, .24, .12), s: S(.15, 1.2, .5), o: ['On top', ['Nothing', 'Rail'], 0] } },
  jump: { name: 'Jump box', tab: 'Street', c: 'teal', p: { l: N(.1, 2, .5), w: W(.3, 2, .8), h: H(.03, .24, .12), s: S(.25, 1.2, .55, 'Ramp length') } },
  kgap: { name: 'Kicker gap', tab: 'Street', c: 'orange', p: { g: ['Gap', .1, 1.5, .45, .05], w: W(.2, 2, .6), h: H(.03, .20, .09), s: S(.25, 1.2, .5, 'Ramp length') } },
  gapbox: { name: 'Gap box', tab: 'Street', c: 'blue', p: { g: ['Gap', .1, 1, .3, .05], l: ['Decks', .2, 1.5, .45, .05], w: W(.3, 2, .8), h: H(.04, .24, .11), s: S(.15, 1.2, .45, 'Ramp length') } },
  euro: { name: 'Euro gap', tab: 'Street', c: 'white', p: { g: ['Gap', .15, 1, .35, .05], e: ['Step up', .02, .10, .05, .01], l: ['Deck', .3, 2, .7, .05], w: W(.3, 2, .8), h: H(.03, .16, .08), s: S(.15, 1.2, .45, 'Ramp length') } },
  dock: { name: 'Bank to ledge', tab: 'Street', c: 'wood', p: { l: ['Deck', .1, 2, .5, .05], w: W(.3, 3, 1), h: H(.03, .24, .10), s: S(.15, 1.2, .45) } },
  bar: { name: 'Bump to bar', tab: 'Street', c: 'orange', p: { l: N(.2, 1, .45), w: W(.3, 1.5, .6), h: H(.02, .12, .05), e: ['Bar height', .04, .16, .09, .01] } },
  stairs: { name: 'Stairs', tab: 'Street', c: 'black', p: { n: ['Steps', 2, 10, 5, 1], w: W(.4, 2, 1), g: ['Top deck', .3, 3, 1.2, .05], o: ['On top', ['Nothing', 'Handrail', 'Hubbas', 'Both'], 1] } },
  double: { name: 'Double set', tab: 'Street', c: 'black', p: { n: ['Steps each', 2, 5, 3, 1], m: ['Landing', .25, 1.5, .5, .05], w: W(.4, 2, 1), g: ['Top deck', .3, 3, 1, .05], o: ['On top', ['Nothing', 'Handrails'], 1] } },
  stairbank: { name: 'Stairs and bank', tab: 'Street', c: 'black', chir: 'k', p: { n: ['Steps', 2, 10, 4, 1], w: W(.6, 2.4, 1.2), g: ['Top deck', .3, 3, 1, .05], k: ['Bank side', ['Left', 'Right'], 0] } },
  platform: { name: 'Platform', tab: 'Street', c: 'white', p: { l: N(.1, 6, 1), w: W(.1, 6, .8), h: H(.02, .60, .12), up: LEAN } },
  rail: { name: 'Flat rail', tab: 'Rails', c: 'yellow', p: { l: N(.3, 4, 1.4), h: H(.03, .60, .05), o: BAR } },
  drail: { name: 'Double rail', tab: 'Rails', c: 'red', p: { l: N(.3, 4, 1.4), h: H(.03, .60, .05), g: ['Apart', .05, .3, .10, .01], o: BAR } },
  down: { name: 'Down rail', tab: 'Rails', c: 'orange', p: { l: N(.4, 3, 1.1), h: H(.06, .60, .12), e: E(.03, .50, .046), o: BAR } },
  kink: { name: 'Kink rail', tab: 'Rails', c: 'red', p: { l: N(.8, 4, 1.7), h: H(.05, .60, .09), e: E(.03, .50, .046) } },
  dkink: { name: 'Double kink', tab: 'Rails', c: 'teal', p: { l: N(1.2, 4, 2.2), h: H(.08, .60, .15), e: E(.03, .50, .046) } },
  rainbow: { name: 'Rainbow rail', tab: 'Rails', c: 'blue', p: { l: N(.6, 3, 1.5), h: H(.06, .50, .14) } },
  curve: { name: 'Curved rail', tab: 'Rails', c: 'yellow', p: { f: ['Radius', .4, 3, 1, .05], a: ['Bend', 30, 180, 90, 15, '°'], h: H(.03, .60, .05) } },
  srail: { name: 'S rail', tab: 'Rails', c: 'pink', chir: 'k', p: { l: N(1, 4, 2), g: ['Sway', .1, 1, .4, .05], h: H(.03, .60, .05), k: ['Bends', ['Left', 'Right'], 0] } },
  ring: { name: 'Round rail', tab: 'Rails', c: 'green', p: { f: ['Radius', .3, 1.5, .5, .05], h: H(.03, .60, .05) } },
  pole: { name: 'Pole jam', tab: 'Rails', c: 'white', p: { l: N(.25, 1.2, .5), h: H(.05, .45, .13) } },
  ledge: { name: 'Ledge', tab: 'Ledges', c: 'orange', p: { l: N(.2, 4, 1.3), w: W(.05, .6, .15), h: H(.02, .20, .045), up: LEAN } },
  slant: { name: 'Down ledge', tab: 'Ledges', c: 'white', p: { l: N(.4, 3, 1.2), w: W(.05, .6, .15), h: H(.04, .24, .11), e: E(.02, .10, .04) } },
  hubba: { name: 'Hubba', tab: 'Ledges', c: 'white', p: { s: S(.2, 1.5, .55), w: W(.05, .4, .12), h: H(.05, .30, .14), e: E(.02, .10, .046) } },
  stack: { name: 'Stacked ledge', tab: 'Ledges', c: 'blue', p: { l: N(.3, 4, 1.3), w: W(.16, .8, .3), h: ['Step height', .02, .08, .04, .01] } },
  arc: { name: 'Curved ledge', tab: 'Ledges', c: 'teal', diag: 1, p: { f: ['Radius', .2, 2.5, .8, .05], w: W(.05, .5, .15), h: H(.02, .12, .045) } },
  pad: { name: 'Manual pad', tab: 'Ledges', c: 'wood', p: { l: N(.3, 4, 1.2), w: W(.2, 1.5, .5), h: H(.015, .06, .03), up: LEAN } },
  steppad: { name: 'Two-step pad', tab: 'Ledges', c: 'wood', p: { l: N(.6, 4, 1.4), w: W(.2, 1.5, .5), h: H(.015, .06, .03), e: ['Step', .01, .06, .03, .005] } },
  disc: { name: 'Round pad', tab: 'Ledges', c: 'yellow', p: { w: ['Size', .3, 2, .7, .05], h: H(.015, .12, .035) } },
  curb: { name: 'Curb', tab: 'Ledges', c: 'white', p: { l: N(.3, 4, 1.8) } },
  table: { name: 'Picnic table', tab: 'Ledges', c: 'wood', p: { up: LEAN } },
  bench: { name: 'Bench', tab: 'Ledges', c: 'wood', p: { l: N(.4, 2, 1), up: LEAN } },
  planter: { name: 'Planter ledge', tab: 'Ledges', c: 'white', p: { l: N(.3, 4, 1.2), w: W(.14, 1, .24), h: H(.03, .16, .055), k: ['Filled with', ['Soil', 'Grass', 'Bushes'], 2] } },
  lbox: { name: 'Box', tab: 'Box kit', c: 'blue', link: 1, p: { l: N(.2, 4, .8), w: W(.2, 4, .8), h: LH } },
  lside: { name: 'Side ramp', tab: 'Box kit', c: 'blue', link: 1, p: { w: W(.2, 4, .8), h: LH, s: LS } },
  lcurve: { name: 'Curved side', tab: 'Box kit', c: 'orange', link: 1, p: { w: W(.2, 4, .8), h: LH, s: LS } },
  lcorner: { name: 'Pyramid corner', tab: 'Box kit', c: 'blue', link: 1, diag: 1, p: { h: LH, s: LS } },
  lround: { name: 'Round side', tab: 'Box kit', c: 'blue', link: 1, diag: 1, p: { h: LH, s: LS } },
  linner: { name: 'Inside corner', tab: 'Box kit', c: 'blue', link: 1, diag: 1, p: { h: LH, s: LS } },
  lsteps: { name: 'Box stairs', tab: 'Box kit', c: 'black', link: 1, p: { w: W(.2, 4, .8), h: LH, n: ['Steps', 2, 12, 4, 1] } },
  barrier: { name: 'Barrier', tab: 'Objects', c: 'white', p: { l: N(.15, 2, .5), h: H(.05, .14, .09) } },
  block: { name: 'Parking block', tab: 'Objects', c: 'yellow', p: { l: N(.15, .6, .3) } },
  books: { name: 'Books', tab: 'Objects', c: 'red', p: { n: ['How many', 1, 8, 1, 1], up: LEAN } },
  carton: { name: 'Cardboard box', tab: 'Objects', c: 'wood', p: { l: N(.10, 1, .35), w: W(.10, .8, .25), h: H(.04, .42, .12), up: LEAN } },
  shoe: { name: 'Shoebox', tab: 'Objects', c: 'orange', p: { up: LEAN } },
  pizza: { name: 'Pizza box', tab: 'Objects', c: 'white', p: { n: ['How many', 1, 4, 1, 1], up: LEAN } },
  ruler: { name: 'Ruler', tab: 'Objects', c: 'yellow', p: { up: LEAN } },
  soda: { name: 'Soda can', tab: 'Objects', c: 'red', p: {} },
  mug: { name: 'Mug', tab: 'Objects', c: 'teal', p: {} },
  tape: { name: 'Roll of tape', tab: 'Objects', c: 'wood', p: { n: ['How many', 1, 3, 1, 1] } },
  crate: { name: 'Crate', tab: 'Objects', c: 'wood', p: { w: ['Size', .05, .30, .10, .01] } },
  pallet: { name: 'Pallets', tab: 'Objects', c: 'wood', p: { n: ['How many', 1, 6, 1, 1], up: LEAN } },
  cinder: { name: 'Cinder block', tab: 'Objects', c: 'white', p: {} },
  tire: { name: 'Tires', tab: 'Objects', c: 'black', p: { n: ['How many', 1, 4, 1, 1] } },
  cone: { name: 'Cone', tab: 'Objects', c: 'orange', p: {} },
  drum: { name: 'Barrel', tab: 'Objects', c: 'blue', p: {} },
  can: { name: 'Trash can', tab: 'Scenery', c: 'black', p: {} },
  fountain: { name: 'Fountain', tab: 'Scenery', c: 'white', p: { w: ['Size', .4, 2, .8, .05], h: H(.03, .10, .05) } },
  hedge: { name: 'Hedge', tab: 'Scenery', c: 'green', p: { l: N(.15, 3, .8), w: W(.06, .5, .12), h: H(.05, .30, .11) } },
  plant: { name: 'Potted plant', tab: 'Scenery', c: 'orange', p: { h: H(.10, .45, .20) } },
  tree: { name: 'Tree', tab: 'Scenery', c: 'green', p: { h: H(.35, 1.1, .7) } },
  lamp: { name: 'Lamp post', tab: 'Scenery', c: 'black', p: { h: H(.3, .9, .6) } },
  rack: { name: 'Bike rack', tab: 'Scenery', c: 'teal', p: { n: ['Hoops', 1, 6, 3, 1], h: H(.06, .16, .10) } },
  bollard: { name: 'Bollard', tab: 'Scenery', c: 'yellow', p: {} },
  ball: { name: 'Stone ball', tab: 'Scenery', c: 'white', p: { w: ['Size', .05, .30, .12, .01] } },
};
export const TABS = ['Ramps', 'Corners', 'Street', 'Box kit', 'Rails', 'Ledges', 'Objects', 'Scenery'];
export const COLORS = { red: '#d8302a', orange: '#ff7418', yellow: '#ffbe18', green: '#2f9e4f', teal: '#1b9aa0', blue: '#1c60d2', pink: '#ee5c9c', white: '#eceae2', black: '#24262c', wood: '#d2935a' };
// what some things are made of whatever colour you pick
export const STUFF = { leaf: '#3f7f36', leaf2: '#69a044', soil: '#3d2b1f', water: '#58b7d4', kraft: '#bd9160', paper: '#f1e9d6', stone: '#bdb9ae', trunk: '#6d5138', glow: '#fff1c9' };
export const FLOORS = { maple: 'Maple', birch: 'Birch', concrete: 'Concrete', slate: 'Slate' };
export const PLACES = { in: 'Inside', out: 'Outside' };
export const LIMITS = { bytes: 200000, pieces: 300, name: 28, by: 20, x: [2, 14], z: [2, 10] };
// the three parks you can start from. A cut is a corner taken out, which is what makes the big one an L: nothing past that x, before that z
export const SIZES = { small: { name: 'Small', size: [6, 4], cut: null, start: [.4, 2] }, medium: { name: 'Medium', size: [9, 6], cut: null, start: [.5, 3] }, large: { name: 'Large L', size: [14, 10], cut: [5.5, 5], start: [.5, 7.5] } };
export const sizeOf = p => Object.keys(SIZES).find(k => { const s = SIZES[k]; return s.size[0] === p.size[0] && s.size[1] === p.size[1] && String(s.cut || '') === String(p.cut || ''); }) || null;
// the floor's outline, going round it
export const outline = p => { const [X, Z] = p.size; return p.cut ? [[0, 0], [p.cut[0], 0], [p.cut[0], p.cut[1]], [X, p.cut[1]], [X, Z], [0, Z]] : [[0, 0], [X, 0], [X, Z], [0, Z]]; };
// how far a box (middle x z, half sizes) has to move to be on the floor. Too big for it and it sits in the middle
export function onFloor(p, x, z, hx = 0, hz = 0) { const [X, Z] = p.size; x = 2 * hx > X ? X / 2 : cl(x, hx, X - hx); z = 2 * hz > Z ? Z / 2 : cl(z, hz, Z - hz); if (p.cut) { const a = x + hx - p.cut[0], b = p.cut[1] - z + hz; if (a > 1e-9 && b > 1e-9) { const side = x - a >= hx, down = z + b <= Z - hz; if (side && (a <= b || !down)) x -= a; else if (down) z += b; } } return [x, z]; }

// ---------- the park file. It is plain data: names, numbers and nothing else. Anything we don't know is thrown away, and every number is pulled back into range.
const num = (v, a, b, d) => typeof v === 'number' && Number.isFinite(v) ? Math.round(cl(v, a, b) * 1000) / 1000 : d;
const words = (v, n) => typeof v === 'string' ? Array.from(v.slice(0, 400).normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}<>]/gu, '').replace(/\s+/g, ' ').trim()).slice(0, n).join('') : '';
export const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => (b % 36).toString(36)).join('');
export const LIFT = 1; // the highest a piece can be raised off the floor
export function cleanPiece(q, X = 14, Z = 10) {
  if (!q || typeof q !== 'object' || typeof q.t !== 'string' || !has(KINDS, q.t)) return null; const k = KINDS[q.t], o = { t: q.t, x: num(q.x, 0, X, X / 2), z: num(q.z, 0, Z, Z / 2), r: Math.round(((num(q.r, -3600, 3600, 0) % 360) + 360) % 360) % 360, c: typeof q.c === 'string' && has(COLORS, q.c) ? q.c : k.c };
  for (const f in k.p) { const d = k.p[f]; o[f] = Array.isArray(d[1]) ? Math.round(num(q[f], 0, d[1].length - 1, d[2])) : d[4] === 1 ? Math.round(num(q[f], d[1], d[2], d[3])) : num(q[f], d[1], d[2], d[3]); } if (typeof q.y === 'number' && Number.isFinite(q.y)) o.y = num(q.y, 0, LIFT, 0); return o;
}
export function cleanPark(j) {
  const X = num(j.size && j.size[0], ...LIMITS.x, 6), Z = num(j.size && j.size[1], ...LIMITS.z, 4), s = Array.isArray(j.start) ? j.start : [], cut = Array.isArray(j.cut) && X >= 4 && Z >= 4 ? [num(j.cut[0], 1.5, X - 1.5, X / 2), num(j.cut[1], 1.5, Z - 1.5, Z / 2)] : null, st = onFloor({ size: [X, Z], cut }, num(s[0], 0, X, .4), num(s[1], 0, Z, Z / 2), .1, .1);
  return { fingerplant: j.place === 'out' ? 4 : Array.isArray(j.pieces) && j.pieces.some(q => q && typeof q.y === 'number') ? 3 : 2, id: typeof j.id === 'string' && /^[a-z0-9]{6,24}$/.test(j.id) ? j.id : newId(), name: words(j.name, LIMITS.name) || 'My park', by: words(j.by, LIMITS.by), size: [X, Z], ...(cut ? { cut } : {}), floor: typeof j.floor === 'string' && has(FLOORS, j.floor) ? j.floor : 'maple', ...(j.place === 'out' ? { place: 'out' } : {}), /* only said when it's outside, so every indoor park still opens in the older game */
    start: [...st, Math.round(num(s[2], -3600, 3600, 0)) % 360], pieces: (Array.isArray(j.pieces) ? j.pieces : []).slice(0, LIMITS.pieces).map(q => cleanPiece(q, X, Z)).filter(Boolean) };
}
// Text in, park out. Throws a plain sentence if it isn't one of ours.
export function readPark(text) {
  if (typeof text !== 'string' || text.length > LIMITS.bytes) throw Error('That file is too big to be a Fingerplant park.'); let j; try { j = JSON.parse(text); } catch { throw Error('This isn’t a Fingerplant park.'); }
  if (!j || typeof j !== 'object' || Array.isArray(j) || typeof j.fingerplant !== 'number' || !Array.isArray(j.pieces)) throw Error('This isn’t a Fingerplant park.'); if (j.fingerplant > 4) throw Error('This park was made with a newer version. Update the game to ride it.'); return cleanPark(j);
}
export const writePark = p => JSON.stringify(cleanPark(p));

// ---------- pieces into parts. A part has its own frame: u runs the way it faces, v across it
const curve = (n, L, f) => Array.from({ length: n + 1 }, (_, i) => [L * i / n, f(i / n)]);
const lerpP = (P, u) => { if (u <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (u < P[i][0]) { const [a, b] = P[i - 1], [c, d] = P[i]; return b + (d - b) * (u - a) / (c - a); } return P[P.length - 1][1]; };
const stairs = q => { const h = q.n * .022, a = Math.max(.35, h * 4.2), run = .09, xb = a + q.g; return { h, a, run, xb, xe: xb + (q.n - 1) * run, L: xb + (q.n - 1) * run }; };
const dbl = q => { const h = 2 * q.n * .022, a = Math.max(.35, h * 4.2), run = .09, xb = a + q.g, f = (q.n - 1) * run, x2 = xb + f + q.m; return { h, a, run, xb, x2, f, L: x2 + f }; }, stb = q => { const s = stairs(q), b = Math.max(.4, s.h * 3.4); return { ...s, b, L: Math.max(s.xe, s.xb + b) }; };
const bowl = q => { const E = q.h * 1.2247, d = .14, F = cl(.4, .06, Math.min(q.l, q.w) / 2 - E - d), b = q.k ? q.h * 3.25 : 0; return { E, d, F, S: F + E + d, b }; };
export function foot(q) { // the footprint: length the way it faces, then width
  const E = (q.h || 0) * 1.2247, d = q.d || 0; switch (q.t) {
    case 'quarter': return [AP + E + d, q.w]; case 'corner': return [q.f + E + d, q.f + E + d]; case 'half': return [2 * (AP + E + d) + q.g, q.w]; case 'bowl': return [q.l + 2 * bowl(q).b, q.w]; case 'spine': return [2 * (AP + E + .014), q.w];
    case 'kicker': return [q.l, q.w]; case 'bank': return [q.l + d, q.w]; case 'roller': return [q.n * .42, q.w]; case 'funbox': return [q.l + 2 * q.s, q.w]; case 'pyramid': return [q.l, q.w]; case 'stairs': return [stairs(q).L, q.w]; case 'curb': return [q.l, .10]; case 'table': return [.8, .466]; case 'bench': return [q.l, .18];
    case 'ext': return [AP + (q.h + q.e) * 1.2247 + d, q.w]; case 'channel': return [AP + E + d, q.w]; case 'dhalf': return [2 * (2 * AP + 2 * E + d + .014 + q.g), q.w]; case 'rollin': return [q.h * 2.1 + d, q.w];
    case 'square': return [q.f + AP + E + d, q.f + AP + E + d]; case 'hip': return [AP + E + d, AP + E + d]; case 'bankin': case 'berm': return [q.f + q.s + d, q.f + q.s + d]; case 'bankhip': return [q.s + d, q.s + d]; case 'volcano': return [q.f + 2 * q.s, q.f + 2 * q.s]; case 'mound': case 'disc': return [q.w, q.w];
    case 'aframe': return [2 * q.s, q.w]; case 'jump': return [q.l + 2 * q.s, q.w]; case 'kgap': return [q.g + 2 * q.s, q.w]; case 'gapbox': return [q.g + 2 * q.l + 2 * q.s, q.w]; case 'euro': return [q.g + q.l + 2 * q.s, q.w]; case 'dock': return [q.l + q.s, q.w]; case 'bar': return [q.l + .06, q.w]; case 'double': return [dbl(q).L, q.w]; case 'stairbank': return [stb(q).L, q.w];
    case 'drail': return [q.l, q.g + .04]; case 'curve': { const a = q.a * PI / 360; return [q.f * (1 - Math.cos(a)) + .04, 2 * q.f * Math.sin(a) + .04]; } case 'srail': return [q.l, q.g + .04]; case 'ring': return [2 * q.f + .04, 2 * q.f + .04]; case 'arc': return [q.f + q.w, q.f + q.w]; case 'hubba': return [q.s + .5, q.w];
    case 'lsteps': return [q.n * .09, q.w]; case 'lside': case 'lcurve': return [q.s, q.w]; case 'lcorner': case 'lround': case 'linner': return [q.s, q.s];
    case 'barrier': return [q.l, .07]; case 'block': return [q.l, .034]; case 'cone': return [.07, .07]; case 'drum': return [.069, .069]; case 'can': return [.064, .064]; case 'crate': return [q.w, q.w]; case 'pallet': return [.16, .13]; case 'cinder': return [.056, .028]; case 'tire': return [.084, .084];
    case 'books': return [.20, .135]; case 'shoe': return [.30, .17]; case 'pizza': return [.30, .30]; case 'ruler': return [.30, .034]; case 'soda': return [.066, .066]; case 'mug': return [.08, .08]; case 'tape': return [.10, .10]; case 'fountain': case 'ball': return [q.w, q.w]; case 'plant': return [q.h * .48, q.h * .48]; case 'tree': return [.12, .12]; case 'lamp': return [.05, .05]; case 'rack': return [q.n * .13, .03]; case 'bollard': return [.03, .03];
    case 'rail': case 'down': case 'kink': case 'dkink': case 'rainbow': case 'pole': return [q.l, .04]; default: return [q.l, q.w]; }
}
export const isRail = t => KINDS[t].tab === 'Rails', isCurved = t => t === 'curve' || t === 'srail' || t === 'ring';
export const name = q => KINDS[q.t].name;
// everything one piece is made of, standing at height y
export function expand(q, x0 = q.x, z0 = q.z, deg = q.r, y = 0) {
  const a = deg * PI / 180, CX = Math.cos(a), CZ = Math.sin(a), parts = [], tubes = [], edges = [], lips = [], wor = (u, v) => [x0 + u * CX - v * CZ, z0 + u * CZ + v * CX];
  const add = (t, u, v, r, L, W, o) => { const t0 = r * PI / 2, k = Math.round(Math.cos(t0)), s = Math.round(Math.sin(t0)), cx = CX * k - CZ * s, cz = CZ * k + CX * s, [x, z] = wor(u, v), hx = Math.abs(cx) * L / 2 + Math.abs(cz) * W / 2, hz = Math.abs(cz) * L / 2 + Math.abs(cx) * W / 2;
    const p = { t, x, z, cx, cz, L, W, y, c: q.c, lu: u, lv: v, lr: r, x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz, ...o }; p.loc = (X, Z) => [(X - x) * cx + (Z - z) * cz + L / 2, -(X - x) * cz + (Z - z) * cx + W / 2]; p.wor = (u, v) => [x + (u - L / 2) * cx - (v - W / 2) * cz, z + (u - L / 2) * cz + (v - W / 2) * cx];
    p.inn = (X, Z, e = 0) => { const [u, v] = p.loc(X, Z); return u >= -e && u <= L + e && v >= -e && v <= W + e; }; if (p.prof) p.f ||= u => lerpP(p.prof, u); p.at ||= u => p.f(cl(u, 0, L)); p.h = (X, Z) => { const [u, v] = p.loc(X, Z); return y + p.at(cl(u, 0, L), cl(v, 0, W)); }; parts.push(p); return p; };
  const box = (u, v, L, W, H, o = {}) => { const k = q.up || 0; return add('box', u, v, 0, L, W, { H, sh: k / L, prof: [[0, H], [L, H + k]], ...o }); };
  const prof = (P, W, o = {}, v = 0, u0 = null) => { const L = P[P.length - 1][0]; return add('prof', u0 === null ? 0 : u0 + L / 2, v, 0, L, W, { prof: P, H: Math.max(...P.map(p => p[1])), ...o }); };
  const edge = (u0, v0, u1, v1, y0, y1, nu, nv, nm) => { const A = wor(u0, v0), B = wor(u1, v1), n = [nu * CX - nv * CZ, nu * CZ + nv * CX]; edges.push({ a: [A[0], y + y0, A[1]], b: [B[0], y + y1, B[1]], n, name: nm }); };
  const sides = (p, nm, ends) => { const e = .003, u0 = p.lu - p.L / 2, u1 = p.lu + p.L / 2, v0 = p.lv - p.W / 2, v1 = p.lv + p.W / 2, h = p.H + .001 + (p.dy || 0), g = h + (p.sh || 0) * p.L; edge(u0 + .001, v0 + e, u1 - .001, v0 + e, h, g, 0, -1, nm); edge(u0 + .001, v1 - e, u1 - .001, v1 - e, h, g, 0, 1, nm); if (ends) { edge(u0 + e, v0 + .005, u0 + e, v1 - .005, h, h, -1, 0, nm); edge(u1 - e, v0 + .005, u1 - e, v1 - .005, g, g, 1, 0, nm); } };
  const tube = (P, v, nm, c = q.c) => tubes.push({ name: nm, c, loc: P.map(([u, h]) => [u, h, v]), pts: P.map(([u, h]) => { const [X, Z] = wor(u, v); return [X, y + h, Z]; }) });
  const run3 = (P, nm, c = q.c, o = {}) => tubes.push({ name: nm, c, loc: P, pts: P.map(([u, h, v]) => { const [X, Z] = wor(u, v); return [X, y + h, Z]; }), ...o }), along = (P, u0, v, hw, nm) => { for (const s of [-1, 1]) for (let i = 1; i < P.length; i++) edge(u0 + P[i - 1][0], v + s * (hw - .003), u0 + P[i][0], v + s * (hw - .003), P[i - 1][1] + .001, P[i][1] + .001, 0, s, nm); };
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
  const qline = (H, dk, f = 0) => { const R = H * RK, E = ext(R, H), P = f ? [[0, 0], [f, 0], [f + AP, 0]] : [[0, 0], [AP, 0]]; for (let i = 1; i <= 18; i++) { const a = i / 18 * Math.acos((R - H) / R); P.push([f + AP + R * Math.sin(a), R - R * Math.cos(a)]); } P.push([f + AP + E + dk, H]); return { P, R, E, t: f + AP + E, S: f + AP + E + dk }; };
  // two slopes that meet at a square corner. Inside, it climbs away from the low corner on both sides; outside, it climbs up to a deck
  const mitre = (P, out, H, o = {}) => { const S = P[P.length - 1][0], g = out ? Math.min : Math.max, p = add('mitre', 0, 0, 0, S, S, { H, cv: P, out, at: (a, b) => lerpP(P, g(a, b)), ...o }); return p; };
  const qmitre = (out, H, dk, f) => { const { P, R, E, t, S } = qline(H, dk, f), g = out ? Math.min : Math.max, m = S / 2, p = mitre(P, out, H, { smooth: 1, at: (a, b) => quarter(g(a, b) - f - AP, R, H) }); p.curve = (X, Z) => { const d = g(...p.loc(X, Z)) - f - AP; return d > -.02 && d < E + .02; };
    p.ramp = (X, Z) => { const [a, b] = p.loc(X, Z), d = t - g(a, b); if (d < -.03 || d > E) return null; const k = (a > b) === !out; return { n: k ? [-p.cx, -p.cz] : [p.cz, -p.cx], depth: d, out: dk >= .08 ? .10 : 0, top: y + H, ...(dk >= .08 ? { lazy: true } : {}) }; }; const [a, b] = out ? [t + .004, S - .004] : [.004, t - .004]; lip('coping', [[t - m, a - m, H, -1, 0], [t - m, b - m, H, -1, 0]]); lip('coping', [[a - m, t - m, H, 0, -1], [b - m, t - m, H, 0, -1]]); return p; };
  // something turned on a lathe: P is [how far out, how high] from the middle outward
  const rev = (P, o = {}, u = 0, v = 0) => { const R = P[P.length - 1][0]; return add('rev', u, v, 0, 2 * R, 2 * R, { H: Math.max(...P.map(p => p[1])), cv: P, at: (a, b) => { const d = Math.hypot(a - R, b - R); return d > R ? 0 : lerpP(P, d); }, ...o }); };
  // a table or bench tipped up: its low end is right down on the ground, so you can roll up it. a and b are the heights of the two ends
  const tip = (v, L, W, a, b, nm, slab) => { const k = (b - a) / L, z = a < .001 ? (.001 - a) / k : 0, p = add('box', 0, v, 0, L, W, { H: a, sh: k, slab, low: z, prof: z ? [[0, 0], [z, .001], [L, b]] : [[0, a], [L, b]] }); sides({ ...p, L: L - z, lu: z / 2, H: a + k * z }, nm); return p; };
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
    case 'bench': if (q.up) { tip(0, q.l, .18, .012, .062 + q.up, 'bench', .012); break; } sides(box(0, 0, q.l, .18, .062, { slab: .012 }), 'bench'); break;
    case 'table': if (q.up) { tip(0, .8, .25, .010, .072 + q.up, 'picnic table', .010); for (const s of [-1, 1]) tip(s * .195, .8, .076, -.024, .038 + q.up, 'bench', .009); break; } sides(box(0, 0, .8, .25, .072, { slab: .010 }), 'picnic table'); for (const s of [-1, 1]) sides(box(0, s * .195, .8, .076, .038, { slab: .009 }), 'bench'); break;
    case 'ext': { const e = (h + q.e) * 1.2247 + q.d, g = Math.min(q.g, q.w - .3), w = (q.w - g) / 2, dk = e - h * 1.2247; qp(0, 0, 0, g, h + q.e, q.d, { c: 'white' }); qp(0, -(g + w) / 2, 0, w, h, dk); qp(0, (g + w) / 2, 0, w, h, dk); break; }
    case 'channel': { const w = (q.w - q.g) / 2; qp(0, -(q.g + w) / 2, 0, w, h, q.d); qp(0, (q.g + w) / 2, 0, w, h, q.d); prof([[0, 0], [AP + h * 1.2247, h], [L, h]], q.g, { c: 'white' }); break; }
    case 'dhalf': { const e = AP + h * 1.2247, a = e + .014, b = e + q.d; qp(-a / 2, 0, 0, q.w, h, .014, { spine: 1, c: 'orange' }); qp(a / 2, 0, 2, q.w, h, .014, { spine: 1, c: 'orange' }); qp(a + q.g + b / 2, 0, 0, q.w, h, q.d); qp(-a - q.g - b / 2, 0, 2, q.w, h, q.d); break; }
    case 'rollin': prof([...curve(20, h * 2.1, t => h * (1 - Math.cos(PI * t)) / 2), [L, h]], q.w, { smooth: 1 }); break;
    case 'square': qmitre(0, h, q.d, q.f); break;
    case 'hip': qmitre(1, h, q.d, 0); break;
    case 'bankin': mitre([[0, 0], ...(q.f ? [[q.f, 0]] : []), [q.f + q.s, h], ...(q.d ? [[L, h]] : [])], 0, h); break;
    case 'bankhip': mitre([[0, 0], [q.s, h], [L, h]], 1, h); break;
    case 'berm': add('corner', 0, 0, 0, L, L, { H: h, F: q.f, E: q.s, dk: q.d, cv: [[q.f, 0], [q.f + q.s, h]], at: (a, b) => h * cl((Math.hypot(Math.max(0, a), Math.max(0, b)) - q.f) / q.s, 0, 1) }); break;
    case 'volcano': rev([[0, h], [q.f / 2, h], [q.f / 2 + q.s, 0]]); break;
    case 'mound': rev(curve(16, q.w / 2, t => h * Math.cos(PI / 2 * t) ** 2), { smooth: 1 }); break;
    case 'aframe': prof([[0, 0], [q.s, h], [L, 0]], q.w); if (q.o) tube([[-q.s + .08, h * .08 / q.s + .052], [0, h + .055], [q.s - .08, h * .08 / q.s + .052]], 0, 'A-frame rail', 'yellow'); break;
    case 'jump': prof([...curve(12, q.s, t => h * Math.pow(t, 1.45)), [q.s + q.l, h], [L, 0]], q.w, { smooth: 1 }); break;
    case 'kgap': prof(curve(14, q.s, t => h * Math.pow(t, 1.55)), q.w, { smooth: 1 }, 0, -L / 2); prof([[0, h], [q.s, 0]], q.w, { c: 'white' }, 0, L / 2 - q.s); break;
    case 'gapbox': prof([[0, 0], [q.s, h], [q.s + q.l, h]], q.w, {}, 0, -L / 2); prof([[0, h], [q.l, h], [q.l + q.s, 0]], q.w, {}, 0, q.g / 2); break;
    case 'euro': { const a = q.s + q.g, t = h + q.e; prof([[0, 0], [q.s, h], [a, h], [a + 1e-4, t], [a + q.l, t], [L, 0]], q.w); break; }
    case 'dock': prof([[0, 0], [q.s, h], [L, h]], q.w, { cap: 1 }); edge(L / 2 - .003, -q.w / 2 + .005, L / 2 - .003, q.w / 2 - .005, h + .001, h + .001, 1, 0, 'ledge'); break;
    case 'bar': { const u = L / 2 - .02, t = Math.max(q.e, h + .02); prof(curve(12, q.l, t => h * Math.pow(t, 1.4)), q.w, { smooth: 1 }, 0, -L / 2); run3([[u, t, -q.w / 2 + .01], [u, t, q.w / 2 - .01]], 'bar', 'yellow'); break; }
    case 'double': { const s = dbl(q), o = -L / 2, P = [[0, 0], [s.a, s.h], [s.xb, s.h]], m = s.h / 2; for (const [x, top] of [[s.xb, s.h], [s.x2, m]]) for (let i = 1; i <= q.n; i++) { const u = x + (i - 1) * s.run, y = top - m * i / q.n; P.push([u + 1e-4, Math.max(0, y)]); if (i < q.n) P.push([u + s.run, y]); else if (x === s.xb) P.push([s.x2, m]); } prof(P, q.w, { steps: 1 });
      if (q.o) for (const [x, top] of [[s.xb, s.h], [s.x2, m]]) tube([[o + x - .16, top + .055], [o + x - .02, top + .055], [o + x + s.f + .02, top - m + .055], [o + x + s.f + .15, top - m + .055]], 0, 'handrail', 'yellow'); break; }
    case 'stairbank': { const s = stb(q), P = [[0, 0], [s.a, s.h], [s.xb, s.h]], k = q.k ? 1 : -1, w = q.w / 2; for (let i = 1; i <= q.n; i++) { const u = s.xb + (i - 1) * s.run, y = s.h * (1 - i / q.n); P.push([u + 1e-4, y]); if (i < q.n) P.push([u + s.run, y]); } prof(P, w, { steps: 1 }, -k * w / 2, -L / 2); prof([[0, 0], [s.a, s.h], [s.xb, s.h], [s.xb + s.b, 0]], w, { c: 'white' }, k * w / 2, -L / 2); break; }
    case 'slant': { const P = [[0, Math.max(h, q.e)], [L, q.e]]; prof(P, q.w, { strip: 1 }); along(P, -L / 2, 0, q.w / 2, 'ledge'); break; }
    case 'hubba': { const P = [[0, Math.max(h, q.e)], [.25, Math.max(h, q.e)], [.25 + q.s, q.e], [L, q.e]]; prof(P, q.w, { strip: 1 }); along(P, -L / 2, 0, q.w / 2, 'hubba'); break; }
    case 'stack': sides(box(0, 0, q.l, q.w, h, { strip: 1 }), 'ledge', 1); sides(box(0, -q.w / 4, q.l, q.w / 2, 2 * h, { strip: 1, c: 'white' }), 'ledge', q.w > .4); break;
    case 'arc': { const F = q.f, S = L, m = S / 2, K = Math.max(6, Math.round(F * 9)); add('arc', 0, 0, 0, S, S, { H: h, F, w: q.w, at: (a, b) => { const d = Math.hypot(a, b); return d >= F && d <= S ? h : 0; } }); for (const [r, s] of [[F + .003, -1], [S - .003, 1]]) for (let i = 0; i < K; i++) { const a = PI / 2 * i / K, b = PI / 2 * (i + 1) / K, c = (a + b) / 2; edge(r * Math.cos(a) - m, r * Math.sin(a) - m, r * Math.cos(b) - m, r * Math.sin(b) - m, h + .001, h + .001, s * Math.cos(c), s * Math.sin(c), 'curved ledge'); } break; }
    case 'steppad': sides(box(0, 0, q.l, q.w, h, { strip: 1 }), 'manual pad', 1); sides(box(q.l / 4, 0, q.l / 2, q.w, h + q.e, { strip: 1, c: 'white' }), 'manual pad', 1); break;
    case 'disc': { const R = q.w / 2, K = Math.max(14, Math.round(R * 40)); rev([[0, h], [R, h]], { rim: 1 }); for (let i = 0; i < K; i++) { const a = 2 * PI * i / K, b = 2 * PI * (i + 1) / K, c = (a + b) / 2, r = R - .002; edge(r * Math.cos(a), r * Math.sin(a), r * Math.cos(b), r * Math.sin(b), h + .001, h + .001, Math.cos(c), Math.sin(c), 'round pad'); } break; }
    case 'barrier': { const k = h / .09; add('prof', 0, 0, 1, .07, q.l, { H: h, prof: [[0, 0], [.002, .012 * k], [.013, .038 * k], [.024, h], [.046, h], [.057, .038 * k], [.068, .012 * k], [.07, 0]] }); for (const s of [-1, 1]) edge(-L / 2 + .004, s * .0095, L / 2 - .004, s * .0095, h + .001, h + .001, 0, s, 'barrier'); break; }
    case 'block': add('prof', 0, 0, 1, .034, q.l, { H: .018, prof: [[0, 0], [.001, .010], [.007, .018], [.027, .018], [.033, .010], [.034, 0]] }); for (const s of [-1, 1]) edge(-L / 2 + .004, s * .009, L / 2 - .004, s * .009, .019, .019, 0, s, 'parking block'); break;
    case 'cone': box(0, 0, .07, .07, .006, { c: 'black' }); rev([[0, .10], [.007, .10], [.028, .006]], { band: [.045, .070] }); break;
    case 'drum': rev([[0, .10], [.0345, .10]], { vis: [[0, .0985], [.030, .0985], [.0312, .10], [.033, .10], [.033, .068], [.0345, .0665], [.0345, .0645], [.033, .063], [.033, .037], [.0345, .0355], [.0345, .0335], [.033, .032], [.033, 0]] }); break;
    case 'can': rev([[0, .092], [.032, .092]], { vis: [[0, .070], [.0285, .070], [.029, .092], [.032, .092], [.032, .087], [.0295, .086], [.026, 0]] }); break;
    case 'crate': sides(box(0, 0, q.w, q.w, q.w, { deco: 'crate' }), 'crate', 1); break;
    case 'pallet': sides(box(0, 0, .16, .13, .0175 * q.n, { deco: 'pallet' }), 'pallet', 1); break;
    case 'books': sides(box(0, 0, .20, .135, .024 * q.n, { deco: 'books' }), 'book', 1); break;
    case 'carton': sides(box(0, 0, q.l, q.w, h, { deco: 'carton' }), 'box', 1); break;
    case 'shoe': sides(box(0, 0, .30, .17, .11, { deco: 'shoe' }), 'shoebox', 1); break;
    case 'pizza': sides(box(0, 0, .30, .30, .038 * q.n, { deco: 'pizza' }), 'pizza box', 1); break;
    case 'ruler': box(0, 0, .30, .034, .004, { deco: 'ruler' }); break;
    case 'planter': sides(box(0, 0, q.l, q.w, h, { deco: 'planter' }), 'planter', 1); break;
    case 'soda': rev([[0, .12], [.033, .12]], { vis: [[0, .1165], [.0255, .1165], [.0265, .12], [.028, .12], [.033, .108], [.033, .010], [.027, 0]], band: [.105, .125, 'metal'] }); break;
    case 'mug': rev([[0, .09], [.038, .09]], { vis: [[0, .068], [.034, .068], [.0345, .0895], [.038, .0895], [.038, .004], [.034, 0]] }); break;
    case 'tape': { const t = .046, V = [[0, .002], [.036, .002], [.036, t * q.n], [.040, t * q.n], [.050, t * q.n]]; for (let i = q.n - 1; i >= 0; i--) V.push([.050, t * i + .001], [.0485, t * i]); rev([[0, t * q.n], [.050, t * q.n]], { vis: V }); break; }
    case 'lsteps': { const P = []; for (let i = 0; i < q.n; i++) { const t = h * (i + 1) / q.n; P.push([i * .09 + (i ? 1e-4 : 0), t], [(i + 1) * .09, t]); } prof(P, q.w, { steps: 1 }); break; }
    case 'lbox': sides(box(0, 0, q.l, q.w, h), 'box', 1); break;
    case 'lside': prof([[0, 0], [q.s, h]], q.w); break;
    case 'lcurve': prof(curve(14, q.s, t => h * Math.pow(t, 1.5)), q.w, { smooth: 1 }); break;
    case 'lcorner': mitre([[0, 0], [q.s, h]], 1, h); break;
    case 'linner': mitre([[0, 0], [q.s, h]], 0, h); break;
    case 'lround': add('fan', 0, 0, 0, L, L, { H: h, at: (a, b) => h * cl(1 - Math.hypot(L - a, L - b) / L, 0, 1) }); break;
    case 'fountain': { const R = q.w / 2, k = Math.min(.045, R * .16), K = Math.max(16, Math.round(R * 44)), c = Math.min(.05, R * .2), t = h + Math.min(.14, R * .3); rev([[0, h], [R, h]], { deco: 'basin', rim: 1, vis: [[0, h * .45], [R - k, h * .45], [R - k, h], [R, h], [R, h * .8], [R - .006, h * .74], [R - .006, 0]] }); rev([[0, t], [c, t]], { deco: 'spout', vis: [[0, t - .008], [c * 1.75, t - .006], [c * 1.9, t], [c * 2, t], [c * 1.7, t - .02], [c * .55, t - .035], [c * .5, h * .45]] });
      for (let i = 0; i < K; i++) { const a = 2 * PI * i / K, b = 2 * PI * (i + 1) / K, m = (a + b) / 2, r = R - .003; edge(r * Math.cos(a), r * Math.sin(a), r * Math.cos(b), r * Math.sin(b), h + .001, h + .001, Math.cos(m), Math.sin(m), 'fountain'); } break; }
    case 'hedge': box(0, 0, q.l, q.w, h, { deco: 'hedge' }); break;
    case 'plant': { const a = h * .16, b = h * .32; rev([[0, b], [a, b]], { deco: 'plant', vis: [[0, b - .006], [a * .86, b - .006], [a * .88, b], [a, b], [a, b * .82], [a * .92, b * .80], [a * .72, 0]] }); break; }
    case 'tree': rev([[0, h], [.016, h]], { deco: 'tree', vis: [[0, h * .72], [.007, h * .72], [.011, h * .25], [.017, 0]] }); break;
    case 'lamp': rev([[0, h], [.010, h]], { deco: 'lamp', vis: [[0, h - .05], [.0045, h - .05], [.0055, .05], [.012, .035], [.014, .008], [.025, .006], [.025, 0]] }); break;
    case 'bollard': rev([[0, .085], [.0125, .085]], { band: [.055, .072], vis: [[0, .089], [.007, .088], [.0115, .084], [.0125, .078], [.0125, 0]] }); break;
    case 'ball': { const R = q.w / 2; rev(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * PI / 2; return [R * Math.sin(a), R * .95 + R * Math.cos(a)]; }), { smooth: 1, vis: Array.from({ length: 23 }, (_, i) => { const a = i / 22 * (PI - .32); return [R * Math.sin(a), R * .95 + R * Math.cos(a)]; }) }); break; }
    case 'rack': for (let i = 0; i < q.n; i++) { const c = (i - (q.n - 1) / 2) * .13; run3(Array.from({ length: 9 }, (_, k) => { const a = PI * k / 8; return [c - .05 * Math.cos(a), h - .05 + .05 * Math.sin(a), 0]; }), 'bike rack', q.c, { hoop: 1 }); } break;
    case 'cinder': sides(box(0, 0, .056, .028, .028, { deco: 'cinder' }), 'block'); break;
    case 'tire': { const t = .025, V = [[0, t * q.n - .016], [.019, t * q.n - .016], [.021, t * q.n - .003], [.026, t * q.n]]; for (let i = q.n - 1; i >= 0; i--) V.push([.034, t * (i + 1)], [.0405, t * (i + .82)], [.042, t * (i + .5)], [.0405, t * (i + .18)], [.034, t * i + .0005]); rev([[0, t * q.n], [.042, t * q.n]], { vis: V }); break; }
    case 'rail': run3([[-L / 2, h, 0], [L / 2, h, 0]], 'flat rail', q.c, { sq: q.o }); break;
    case 'drail': for (const v of [-q.g / 2, q.g / 2]) run3([[-L / 2, h, v], [L / 2, h, v]], 'double rail', q.c, { sq: q.o }); break;
    case 'down': run3([[-L / 2, Math.max(h, q.e), 0], [L / 2, q.e, 0]], 'down rail', q.c, { sq: q.o }); break;
    case 'pole': run3([[-L / 2, .007, 0], [L / 2, h, 0]], 'pole jam'); break;
    case 'dkink': { const e = Math.min(q.e, h), m = (h + e) / 2; tube([[0, h], [.2, h], [.4, m], [.6, m], [.8, e], [1, e]].map(([t, y]) => [t * L - L / 2, y]), 0, 'double kink'); break; }
    case 'curve': { const a = q.a * PI / 360, K = Math.max(6, Math.round(q.f * a * 9)), u0 = q.f * (1 + Math.cos(a)) / 2; run3(Array.from({ length: K + 1 }, (_, i) => { const t = a * (2 * i / K - 1); return [q.f * Math.cos(t) - u0, h, q.f * Math.sin(t)]; }), 'curved rail'); break; }
    case 'srail': { const K = Math.max(12, Math.round(q.l * 9)), k = q.k ? 1 : -1; run3(Array.from({ length: K + 1 }, (_, i) => [L * (i / K - .5), h, -k * q.g / 2 * Math.cos(PI * i / K)]), 'S rail'); break; }
    case 'ring': { const K = Math.max(16, Math.round(q.f * 44)); run3(Array.from({ length: K + 1 }, (_, i) => { const t = 2 * PI * (i % K) / K; return [q.f * Math.cos(t), h, q.f * Math.sin(t)]; }), 'round rail', q.c, { closed: 1 }); break; }
    case 'kink': { const m = L / 2, k = Math.min(.45, L * .3); tube([[-m, h], [-m + L * .42, h], [-m + L * .42 + k, Math.min(q.e, h)], [m, Math.min(q.e, h)]], 0, 'kink rail'); break; }
    case 'rainbow': tube(curve(12, L, t => .045 + (h - .045) * Math.sin(PI * t)).map(([u, y]) => [u - L / 2, y]), 0, 'rainbow rail'); break;
  }
  return { q, y, parts, tubes, edges, lips };
}

// where a piece ends up if you just set it down: on a flat top when most of it is over one, or with its low end on the ground when it leans
export function restOn(height, q) {
  const [L, W] = foot(q), a = q.r * PI / 180, c = Math.cos(a), s = Math.sin(a), m = L / 2 - .012, n = W / 2 - .006, rail = isRail(q.t), S = (rail ? expand(q, 0, 0, 0).tubes.flatMap(t => [t.loc[0], t.loc[t.loc.length - 1]]).map(([u, , v]) => [u * .985, v]) : [-1, 0, 1].flatMap(i => [-1, 0, 1].map(k => [i * m, k * n]))).map(([u, v]) => height(q.x + u * c - v * s, q.z + u * s + v * c)), lo = Math.min(...S), hi = Math.max(...S);
  if (q.up) return { y: height(q.x - m * c, q.z - m * s), lo }; const on = S.filter(h => hi - h < .002).length; return { y: hi > .005 && (rail ? on === S.length : on >= 5 && hi - S[4] < .002) ? hi : 0, lo };
}

// the ends of ledges and rails, so they can be linked up: where each end is, which way it points (degrees) and how tall it is there
const LINK = { ledge: 'L', arc: 'L', planter: 'L', slant: 'L', hubba: 'L', curb: 'C', rail: 'R', curve: 'R', srail: 'R', down: 'R', kink: 'R', dkink: 'R', drail: 'D' };
export const linkKind = t => LINK[t] || null;
export function endsOf(q) {
  if (!LINK[q.t]) return []; const m = foot(q)[0] / 2, h = q.h || .028; if (q.up) return []; switch (q.t) {
    case 'arc': { const k = q.f + q.w / 2 - m; return [{ u: k, v: -m, a: 270, h }, { u: -m, v: k, a: 180, h }]; }
    case 'curve': { const t = q.a * PI / 360, u0 = q.f * (1 + Math.cos(t)) / 2, u = q.f * Math.cos(t) - u0, v = q.f * Math.sin(t); return [{ u, v: -v, a: 270 - q.a / 2, h }, { u, v, a: 90 + q.a / 2, h }]; }
    case 'srail': { const g = (q.k ? 1 : -1) * q.g / 2; return [{ u: -m, v: -g, a: 180, h }, { u: m, v: g, a: 0, h }]; }
    case 'slant': case 'hubba': case 'down': case 'kink': case 'dkink': return [{ u: -m, v: 0, a: 180, h: Math.max(q.h, q.e) }, { u: m, v: 0, a: 0, h: Math.min(q.e, q.h) }];
    default: return [{ u: -m, v: 0, a: 180, h }, { u: m, v: 0, a: 0, h }]; }
}

// ---------- a whole park, ready to ride
export function makeKit(park) {
  const [X1, Z1] = park.size, B = 5, NB = Math.ceil(X1 * B), MB = Math.ceil(Z1 * B), BIN = Array.from({ length: NB * MB }, () => []), PARTS = [], SETS = new Array(park.pieces.length), RAILS = [], TUBES = [];
  const at = (x, z) => BIN[Math.floor(cl(z, 0, Z1 - 1e-6) * B) * NB + Math.floor(cl(x, 0, X1 - 1e-6) * B)], height = (x, z) => { let y = 0; for (const p of at(x, z)) if (p.inn(x, z)) { const h = p.h(x, z); if (h > y) y = h; } return y; };
  // big things go down first; anything smaller that sits wholly on a flat top is lifted onto it
  const area = q => { const [a, b] = foot(q); return isRail(q.t) ? 0 : a * b; }; for (const i of park.pieces.map((_, i) => i).sort((a, b) => area(park.pieces[b]) - area(park.pieces[a]) || a - b)) {
    const q = park.pieces[i], under = restOn(height, q), y = q.y ?? under.y, e = expand(q, q.x, q.z, q.r, y); e.drop = q.y === undefined ? 0 : Math.max(0, Math.round((y - under.lo) * 1000) / 1000);
    for (const o of [...e.tubes, ...e.edges]) o.kin = linkKind(q.t) || undefined; SETS[i] = e; for (const p of e.parts) { PARTS.push(p); for (let i = Math.max(0, Math.floor((p.x0 - .04) * B)); i <= Math.min(NB - 1, Math.floor((p.x1 + .04) * B)); i++) for (let j = Math.max(0, Math.floor((p.z0 - .04) * B)); j <= Math.min(MB - 1, Math.floor((p.z1 + .04) * B)); j++) BIN[j * NB + i].push(p); } TUBES.push(...e.tubes); }
  for (const t of TUBES) for (let i = 1; i < t.pts.length; i++) { const r = [...t.pts[i - 1], ...t.pts[i], t.name]; r[10] = t.kin; RAILS.push(r); }
  // an edge only counts where there's a drop beside it
  for (const e of SETS.flatMap(s => s.edges)) { const { a, b, n } = e, K = 24, g = k => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k); let from = -1; for (let i = 0; i <= K; i++) { const p = i < K ? g((i + .5) / K) : null, X = p && p[0] + n[0] * .02, Z = p && p[2] + n[1] * .02, open = p && height(X, Z) < p[1] - .012; if (open && from < 0) from = i; if (!open && from >= 0) { if (i - from > 1) { const r = [...g(from / K), ...g(i / K), e.name]; r[10] = e.kin; RAILS.push(r); } from = -1; } } }
  const top = (x, z) => { let b = null, y = -1; for (const p of at(x, z)) if (p.curve && p.inn(x, z, .022)) { const h = p.h(x, z); if (h > y && p.curve(x, z)) { y = h; b = p; } } return b; };
  const isCurve = (x, z) => { const p = top(x, z); return !!p && height(x, z) < p.y + p.H + .02; }, rampAt = (x, z) => { let b = null; for (const p of at(x, z)) if (p.ramp && p.inn(x, z, .03)) { const r = p.ramp(x, z); if (r && (!b || Math.abs(r.depth) < Math.abs(b.depth))) b = r; } return b; };
  return { X1, Z1, cut: park.cut || null, PARTS, SETS, RAILS, TUBES, LIPS: joinLips(SETS.flatMap(s => s.lips)), height, isCurve, rampAt, at };
}
// lips that meet end to end become one long lip, so a grind carries on round the corner
function joinLips(list) {
  const out = [], open = list.filter(l => !l.closed).map(l => ({ name: l.name, q: l.q.slice() })); for (const l of list) if (l.closed) out.push(path(l.name, l.q, true));
  const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < .025 && a[3] * b[3] + a[4] * b[4] > .9; while (open.length) { const l = open.pop(); let go = true, shut = false; while (go) { go = false; for (let i = 0; i < open.length; i++) { const o = open[i].q, e = l.q[l.q.length - 1], s = l.q[0]; if (near(e, o[0])) l.q.push(...o); else if (near(e, o[o.length - 1])) l.q.push(...o.slice().reverse()); else if (near(s, o[o.length - 1])) l.q.unshift(...o); else if (near(s, o[0])) l.q.unshift(...o.slice().reverse()); else continue; open.splice(i, 1); go = true; break; } } if (l.q.length > 4 && near(l.q[0], l.q[l.q.length - 1])) shut = true; out.push(path(l.name, l.q, shut)); } return out;
}
function path(name, q, closed) { if (closed) q = [...q, q[0]]; const S = [0]; for (let i = 1; i < q.length; i++) S.push(S[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][2] - q[i - 1][2])); const L = S[S.length - 1];
  return { L, name, closed, o: 0, q, near: (x, z) => { let m = 1e9, r = 0; for (let i = 0; i + 1 < q.length; i++) { const ax = q[i][0], az = q[i][2], bx = q[i + 1][0] - ax, bz = q[i + 1][2] - az, l2 = bx * bx + bz * bz || 1e-9, t = cl(((x - ax) * bx + (z - az) * bz) / l2, 0, 1), e = (ax + bx * t - x) ** 2 + (az + bz * t - z) ** 2; if (e < m) { m = e; r = S[i] + t * (S[i + 1] - S[i]); } } return r; },
    at: s => { s = closed ? ((s % L) + L) % L : cl(s, 0, L - 1e-6); let i = 0; while (i < q.length - 2 && S[i + 1] <= s) i++; const l = S[i + 1] - S[i] || 1e-6, f = (s - S[i]) / l, a = q[i], b = q[i + 1], g = k => a[k] + (b[k] - a[k]) * f, ix = g(3), iz = g(4), n = Math.hypot(ix, iz) || 1; return { x: g(0), y: g(1), z: g(2), tx: (b[0] - a[0]) / l, tz: (b[2] - a[2]) / l, ix: ix / n, iz: iz / n }; } }; }
