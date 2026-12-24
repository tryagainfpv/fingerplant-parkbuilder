{
const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)').matches, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = x => (x = cl(x)) * x * (3 - 2 * x);
const DECKS = 'house ramen abduction lemons blueprint folk subway pinball moth shag dizzy topo tarot dartfrog banana rooftops xray pixel darkangel homework collage foxglove midas sendit slither print wallpiece nothing'.split(' '), row = L => L.concat(L).map((d, i) => `<img src="decks/${d}.webp" alt="" loading="lazy" width="200" height="633"${i >= L.length ? ' aria-hidden="true"' : ''}>`).join('');
$('#b1').innerHTML = row(DECKS.slice(0, 14)); $('#b2').innerHTML = row(DECKS.slice(14));

// a film you scroll through: a run of still frames on a canvas. The coarse ones load first, so it moves straight away and sharpens up
function reel(cv, n, src, fit) {
  const raw = new Array(n), pic = new Map(), g = cv.getContext('2d'), q = [], seen = new Set(), WIN = 6; let want = 0, shown = -1, go = false, busy = 0;
  for (let s = 16; s >= 1; s >>= 1) for (let i = 0; i < n; i += s) if (!seen.has(i)) { seen.add(i); q.push(i); }
  const draw = force => { let i = -1; for (const k of pic.keys()) if (i < 0 || Math.abs(k - want) < Math.abs(i - want)) i = k; if (i < 0 || (i === shown && !force)) return; shown = i; const a = pic.get(i), W = cv.width, H = cv.height, k = (fit === 'cover' ? Math.max : Math.min)(W / a.width, H / a.height); g.imageSmoothingQuality = 'high'; g.clearRect(0, 0, W, H); g.drawImage(a, (W - a.width * k) / 2, (H - a.height * k) / 2, a.width * k, a.height * k); };
  // only the frames around the scroll are unpacked, off the main thread, so big pictures stay smooth and light on memory. Every 24th stays ready for fast flicks
  const open = () => { while (busy < 3) { let i = -1; for (let d = 0; d <= WIN && i < 0; d++) for (const k of [want + d, want - d]) if (raw[k] && !pic.has(k)) { i = k; break; }
      if (i < 0) for (let k = 0; k < n; k += 24) if (raw[k] && !pic.has(k)) { i = k; break; }
      if (i < 0) { let near = -1; for (let k = 0; k < n; k++) if (raw[k] && (near < 0 || Math.abs(k - want) < Math.abs(near - want))) near = k; if (near < 0 || pic.has(near)) return; i = near; }
      const r = raw[i]; raw[i] = null; busy++; createImageBitmap(r).then(a => { pic.set(i, a); for (const [k, x] of pic) if (k % 24 && k !== shown && k !== i && Math.abs(k - want) > WIN + 3) { pic.delete(k); x.close(); } draw(); }).catch(() => {}).finally(() => { raw[i] = r; busy--; open(); }); } };
  // one download, read as it arrives: first the sizes, then frame after frame
  const pull = async () => { const r = (await fetch(src)).body.getReader(); let buf = new Uint8Array(1 << 20), have = 0, at = 0, sizes = null; const head = 4 + n * 4;
    for (;;) { const { done, value } = await r.read(); if (done) return; if (have + value.length > buf.length) { const live = buf.subarray(at, have), b = new Uint8Array(Math.max(1 << 20, (live.length + value.length) * 2)); b.set(live); buf = b; have = live.length; at = 0; } buf.set(value, have); have += value.length;
      if (!sizes) { if (have < head) continue; const v = new DataView(buf.buffer); sizes = q.map((_, k) => v.getUint32(4 + k * 4, true)); at = head; }
      while (q.length && have - at >= sizes[0]) { const z = sizes.shift(); raw[q.shift()] = new Blob([buf.slice(at, at + z)], { type: 'image/webp' }); at += z; } open(); } };
  return { size() { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 3); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); draw(true); }, load() { if (go) return; go = true; pull().catch(() => {}); }, at(i) { want = Math.round(cl(i, 0, n - 1)); draw(); open(); } };
}
const tall = innerHeight > innerWidth * 1.05, film = reel($('#film'), 144, `media/film${tall ? '-tall' : ''}.bin?v=755233e8`, 'cover'), park = reel($('#park'), 60, 'media/park.bin?v=755233e8', 'contain');
// where the scroll is, to which frame. It lingers on the wind-up, then lets the flip run
const KEY = [[0, 0], [.10, 7], [.28, 26], [.52, 72], [.74, 112], [1, 143]], frame = p => { let i = 1; while (i < KEY.length - 1 && p > KEY[i][0]) i++; const [a, x] = KEY[i - 1], [b, y] = KEY[i]; return x + (y - x) * cl((p - a) / (b - a)); };
const says = [...document.querySelectorAll('.say')].map(e => ({ e, at: e.dataset.at.split(',').map(Number) })), knob = $('#knob'), trail = $('#trail'), stick = $('.stick'), F = $('.film'), B = $('.build'), belts = [$('#b1'), $('#b2')], D = $('.decks'), nav = $('nav');
const PATH = f => f < 9 ? [0, 0] : f < 24 ? [0, 34 * ease((f - 9) / 12)] : f < 31 ? [-25 * cl((f - 25) / 5), 34 - 62 * cl((f - 25) / 5)] : [-25 * (1 - ease((f - 40) / 14)), -28 * (1 - ease((f - 40) / 14))];
const span = e => { const r = e.getBoundingClientRect(); return cl(-r.top / Math.max(1, r.height - innerHeight)); };
function paint() {
  tick = 0; const r = F.getBoundingClientRect(); nav.classList.toggle('solid', r.bottom < 90); if (r.bottom > -200) { const p = span(F), to = frame(p); now += (to - now) * .2; if (Math.abs(to - now) < .4) now = to; else ask(); const f = now; film.at(f); for (const { e, at: [a, b] } of says) { const o = Math.min(a ? cl((p - a) / .035) : 1, cl((b - p) / .035)); e.style.opacity = o; e.classList.toggle('on', o > .01); e.style.transform = `translateY(${(p < a + .035 && a ? 1 - o : -(1 - o)) * 34}px)`; }
    const [x, y] = PATH(f); knob.setAttribute('transform', `translate(${x} ${y})`); trail.setAttribute('d', f > 10 && f < 58 ? 'M0 0' + (f < 25 ? `L0 ${y}` : `L0 34L${f < 31 ? x : -25} ${f < 31 ? y : -28}`) : ''); trail.style.opacity = f < 40 ? 1 : cl((58 - f) / 18); stick.style.opacity = cl((p - .02) / .06) * cl((.62 - p) / .06); }
  const b = B.getBoundingClientRect(); if (b.top < innerHeight * 1.2 && b.bottom > 0) { park.load(); park.at(cl((innerHeight * .75 - b.top) / (b.height - innerHeight * .55)) * 59); }
  const d = D.getBoundingClientRect(); if (d.top < innerHeight && d.bottom > 0) { const u = (innerHeight - d.top) / (innerHeight + d.height), w = belts[0].scrollWidth / 2; belts[0].style.transform = `translateX(${-w * (.04 + .5 * u)}px)`; belts[1].style.transform = `translateX(${-w * (.62 - .5 * u)}px)`; }
}
let tick = 0, now = 0; const ask = () => { tick ||= requestAnimationFrame(paint); }, size = () => { film.size(); park.size(); ask(); };
if (still) { film.at(60); park.at(59); nav.classList.add('solid'); film.load(); park.load(); film.size(); park.size(); addEventListener('resize', () => { film.size(); park.size(); }); }
else { addEventListener('scroll', ask, { passive: true }); addEventListener('resize', size); size(); film.load(); paint(); }
}
