import { LAMPS, SHAPE, WINS, PLACES } from './lamps.js';
import { stage } from './stage.js';
import { field, Lamp } from './field.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)'), body = document.body;
const money = n => '$' + n.toLocaleString('es-AR'), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, lampOf = id => LAMPS.findIndex(l => l.id === id);
const TINT = { casa: [1, .5, .16], amber: [1, .6, .16], green: [.42, .85, .2], cobalt: [.2, .34, 1], ruby: [1, .16, .14], clear: [1, .86, .66], smoke: [.86, .55, .26] };
let W = 0, H = 0, S = [], cur = 0;
const small = () => W <= 820;

/* ---------- what is written once per lamp ---------- */
$('#homes').innerHTML = LAMPS.map((l, i) => `<section class="scene home c-${l.id}" data-s="${l.id}"><h2>${l.name}</h2><p>${l.say}</p><div class="act"><strong>${money(l.price)}</strong><button class="btn" type="button" data-want="${i}">Quiero esta</button></div></section>`).join('');
$('#wins').innerHTML = WINS.map(w => { const l = LAMPS[lampOf(w.id)]; return `<button type="button" data-go="${w.id}" aria-label="Entrar: ${l.name}, ${money(l.price)}"><span>${l.name}<b>${money(l.price)}</b></span></button>`; }).join('');
$('#offs').innerHTML = WINS.map(w => `<button type="button" data-off="${w.cell}" aria-pressed="true" aria-label="Luz de la ventana: ${LAMPS[lampOf(w.id)].name}"></button>`).join('');
const track = $('.track'), scenes = new Map($$('.scene').map(e => [e.dataset.s, e])), picker = $('.picker'), pick = $('#pick'), end = $('.end'), campo = $('#campo'), order = $('.order');
picker.innerHTML = LAMPS.map((l, i) => `<button type="button" data-i="${i}" style="--c:${l.glass}" aria-label="${l.name}" title="${l.name}"><i></i></button>`).join('');
pick.innerHTML = LAMPS.map((l, i) => `<option value="${i}">${l.name}</option>`).join('');

/* ---------- the shots along the scroll, in screens ---------- */
const PACE = .6, LENS = .6 * PACE;
{ let t = 2 * PACE; for (const p of PLACES) { S.push({ p, id: p.id, open: t, in: t + LENS, out: t + LENS + p.hold * PACE }); t += LENS + p.hold * PACE; } S.push({ id: 'dia', plain: true, open: t, in: t + LENS, out: t + LENS }); }
const TOTAL = S.at(-1).in; track.dataset.total = TOTAL;
for (const s of [{ id: 'casa', in: 0, out: 0 }, ...S]) if (s.p) { const a = document.createElement('i'); a.id = s.id; a.className = 'stop'; a.dataset.at = s.in + s.p.hold * PACE * .3; track.append(a); }
function measure() {
  W = document.documentElement.clientWidth; H = $('.pin').offsetHeight; const r = Math.min(devicePixelRatio || 1, small() ? 2 : 1.5);
  track.style.height = (TOTAL + 1) * H + 'px'; for (const a of $$('.stop')) a.style.top = a.dataset.at * H + 'px';
  st?.size(W, H, r); fd?.size(W, H, r); ask();
}

/* ---------- cameras ---------- */
/* the façade: from the sky and the roof down two floors, then in through the amber window */
/* where the letters stand: behind the dormers on a wide screen, on the chimney's shoulder on a phone */
const ROOF = () => small() ? 580 : 705;
function house(t, foot) {
  t /= PACE;
  const s = small(), wide = s ? Math.max(545, 1536 * W / H * .52) : 1536, rows = wide * H / W, FX = 484, FY = 1074;
  const x0 = s ? clamp(640 - wide / 2, 0, 1536 - wide) : 0, bottom = foot ? 1660 : mix(s ? Math.min(1690, ROOF() + rows - (W * .342 + 74) * wide / W) : 1205 + Math.max(0, rows - 864) * .5, 1720, ease((t - .3) / 1));
  let x = x0, y = bottom - rows, w = wide;
  const z = foot ? 0 : ease((t - 1.35) / 1.25); if (z > 0) { w = wide * Math.pow(.28, z); const q = 1 - (w - wide * .28) / (wide * .72); x = clamp(mix(x0, FX - w * .5, q), 0, 1536 - w); y = mix(bottom - rows, FY - w * H / W * .5, q); }
  const k = W / w; return [-x * k + mxs * 8, -y * k, 1536 * k, 2048 * k];
}
/* a photograph: it covers the screen and moves in slowly; on a narrow screen it travels across the room */
function room(p, k) {
  const s = small(), z = s ? p.fit || 1.02 : 1.045 + (calm.matches ? 0 : .07 * k), c = s && p.fit ? H / 1024 * z : Math.max(W / 1536, H / 1024) * z, w = 1536 * c, h = 1024 * c, m = s ? [mix(p.m[0][0], p.m[1][0], ease((k - .4) / .45)), .5] : p.f;
  return [clamp(W / 2 - m[0] * w, W - w, 0) + (s ? 0 : mxs * 14), h < H ? 0 : clamp(H / 2 - m[1] * h, H - h, 0), w, h];
}
const shot = (s, t) => s.plain ? { id: 'dia', plain: true } : { id: s.id, p: s.p, calm: calm.matches, r: room(s.p, clamp((t - s.open) / (s.out + LENS - s.open), 0, 1)) };
const spot = a => a.id === 'casa' ? [a.r[0] + 484 / 1536 * a.r[2], a.r[1] + 1074 / 2048 * a.r[3], a.r[2] * .014] : a.plain ? [W / 2, H / 2, 4] : [clamp(a.r[0] + a.p.lamp[0] * a.r[2], 0, W), a.r[1] + a.p.lamp[1] * a.r[3], a.p.lamp[2] * a.r[2] * .92];
const far = ([x, y]) => Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.13;
/* without WebGL the next place opens from the lamp's own size and swells: slow, then all at once */
const swell = (c, k) => [c[0], c[1], k <= 0 ? 0 : mix(c[2] * ease(k * 7), far(c), Math.pow(k, 2.3))];
const over = (k, a, b) => ease((k - a) / (b - a)), about = (r, c, to, z) => [r[2], r[3]].map((v, i) => clamp(to[i] - (c[i] - r[i]) * z, Math.min(0, (i ? H : W) - v * z), 0)).concat(r[2] * z, r[3] * z);
/* into the glass of one lamp and out of the glass of the next: at the deepest point the glass fills the screen */
function through(a, b, k) {
  const ca = spot(a), cb = b.plain ? ca : spot(b), e = ease(k), deep = over(k, .08, .44) * over(k, .92, .56), c = [W, H].map((v, i) => mix(mix(ca[i], cb[i], e), v / 2, deep)), z = (s, r, q) => Math.exp(q * Math.log(Math.min(18, Math.hypot(W, H) * .62 / (r * (s.p?.slim || 1)))));
  return { a: { ...a, r: about(a.r, ca, c, z(a, ca[2], over(k, 0, .56))) }, b: b.plain ? b : { ...b, r: about(b.r, cb, c, z(b, cb[2], over(k, 1, .44))) }, mix: over(k, .4, .6), glass: { melt: over(k, .26, .46) * over(k, .8, .56), tint: TINT[b.id] || [1, .95, .86] } };
}
function plan(t) {
  let i = S.findIndex(s => t < s.in); if (i < 0) i = S.length;
  const n = S[i], prev = S[i - 1], a = prev ? shot(prev, t) : { id: 'casa', r: house(t) };
  if (!n || t <= n.open) return { a, k: 0, at: a.id };
  const k = (t - n.open) / LENS; return { a, b: shot(n, t), k, at: k > (n.id === 'smoke' ? .95 : .84) ? n.id : k < .1 ? a.id : null };
}

/* ---------- each frame ---------- */
const on = Array(6).fill(0), want = Array(6).fill(1), asleep = Array(6).fill(0);
let raf = 0, t0 = 0, mx = 0, mxs = 0, born = 0, jump = null, clock = 0, st, fd;
const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
function lights(dt, foot) {
  const since = born ? performance.now() - born : -1;
  for (let i = 0; i < 6; i++) {
    const wait = 350 + [0, 480, 1180, 760, 1420, 1750, 1950][i], go = calm.matches ? born : since > wait, to = foot && asleep[i] ? 0 : go ? 1 : 0;
    /* a filament: it jumps, dips and settles */
    const s = since - wait, spark = !calm.matches && s > 0 && s < 420 ? .35 * Math.sin(s / 28) * (1 - s / 420) : 0;
    want[i] += (to - want[i]) * (calm.matches ? 1 : 1 - Math.exp(-(to ? 5 : 11) * dt)); on[i] = clamp(want[i] + spark, 0, 1.3);
  }
}
want.fill(0);
function frame(now) {
  raf = 0; const dt = Math.min((now - t0) / 1000 || .016, .04); t0 = now; clock += dt; mxs += ((calm.matches ? 0 : mx) - mxs) * (1 - Math.exp(-4 * dt));
  const y = scrollY, t = y / H, er = end.getBoundingClientRect(), foot = er.top < H, staged = t < TOTAL || foot;
  body.classList.toggle('staged', staged); body.classList.toggle('foot', foot);
  let at = null, pale = false;
  if (staged) {
    lights(dt, foot); let f;
    if (foot) f = { a: { id: 'casa', r: house(0, true) }, k: 0, at: 'fin' };
    else f = plan(Math.min(t, TOTAL));
    at = f.at; let { a, b, k } = f, c = b ? spot(a) : null, tint = TINT[a.id] || TINT.amber;
    if (jump) { const j = clamp((now - jump.t) / jump.ms, 0, 1); b = k > .55 ? b : a; a = jump.a; c = jump.c; tint = jump.tint; k = Math.pow(j, 1.15); if (j >= 1) { jump = null; f = plan(Math.min(t, TOTAL)); ({ a, b, k } = f); c = b ? spot(a) : null; } else at = j > (at === 'smoke' ? .95 : .84) ? at : null; }
    const near = b && k > .55 ? b : a; pale = near.plain || near.id === 'smoke';
    const soft = calm.matches && b ? ease(k) : null, bub = b ? swell(c, k) : [0, 0, 0];
    if (!st) flat(a, b, bub); else st.draw({ a, b, tint, on, t: clock, mix: soft, ...(b && soft == null ? through(a, b, k) : {}) });
    sign(a.id === 'casa' ? a.r : null, foot, b && k > .5);
    wins($('#wins'), !foot && a.id === 'casa' && !b && !jump ? a.r : null, t);
  } else { sign(null); wins($('#wins'), null); }
  wins($('#offs'), foot ? house(0, true) : null, 0);
  for (const [id, e] of scenes) { const o = id === at && !(id === 'casa' && t > .32 * PACE); if (e.classList.contains('on') !== o) e.classList.toggle('on', o); }
  $('.hint').classList.toggle('on', at === 'casa' && t > .5 * PACE && t < 1.5 * PACE);
  const li = LAMPS.findIndex(l => l.id === at), one = una.getBoundingClientRect(), inOne = one.top < H * .5 && one.bottom > H * .5;
  picker.hidden = li < 0 && !inOne; picker.classList.toggle('ink', inOne || at === 'smoke'); const mark = inOne ? cur : li; if (mark !== picker.mark) { picker.mark = mark; $$('button', picker).forEach((b, i) => b.setAttribute('aria-pressed', i === mark)); }
  body.classList.toggle('light', at === 'dia' || pale || !staged || order.getBoundingClientRect().bottom > 70 && t >= TOTAL); body.classList.toggle('moved', t > .12 * PACE); body.classList.toggle('one', one.top < 40 && one.bottom > 40);
  /* the last glass opens on the lamps by day: their section waits in place and comes up out of it */
  const last = S.at(-1), k = (t - last.open) / LENS, opening = k > 0 && k < 1;
  campo.style.visibility = k > 0 ? '' : 'hidden'; seis.style.transform = opening ? `translateY(${(t - TOTAL) * H}px)` : '';
  campo.style.opacity = !opening ? '' : calm.matches ? ease(k) : over(k, .5, .85);
  if (opening !== campo.opening) { campo.opening = opening; if (opening && !calm.matches) lamps.slice(0, 6).forEach((l, i) => l.push(90 + 25 * (i % 3))); }
  const cr = campo.getBoundingClientRect(), y0 = Math.min(cr.top, seis.getBoundingClientRect().top), seen = k > 0 && y0 < H && cr.bottom > 0; $('#light').hidden = !seen;
  if (seen && fd) {
    for (const l of lamps) l.step(dt, clock, calm.matches); fd.draw(lamps, y0, cr.bottom);
    const l = lamps[6]; grab.style.cssText = `transform:translate(${l.x - l.p.d * .55 }px,${l.y - one.top - l.p.d * .6}px);width:${l.p.d * 1.1}px;height:${l.p.d * 1.2}px`;
    borde.style.translate = `0 ${calm.matches ? 0 : one.top * .05}px`;
  }
  if ((!calm.matches && !document.hidden && (staged || seen)) || jump) ask();
}
/* the name stands in the sky, behind the roof and the tree */
const name = $('.sign');
function sign(r, foot, gone) {
  if (!r || gone) { name.style.visibility = 'hidden'; return; }
  const k = r[2] / 1536, s = small(), roof = r[1] + ROOF() * k, fs = Math.min(W * .352, (roof - (s ? 74 : 60)) / .97);
  if (foot && fs < W * .3) { name.style.visibility = 'hidden'; return; }
  name.style.cssText = `visibility:visible;font-size:${fs}px;transform:translate3d(0,${roof - fs * 1.068 + (foot || calm.matches ? 0 : scrollY * .22 / PACE)}px,0)`;
}
function wins(box, r, t) {
  const show = r && t < 1.42 * PACE; box.classList.toggle('on', !!show); if (!show) return; const k = r[2] / 1536;
  [...box.children].forEach((b, i) => { const q = WINS[i].box; b.style.cssText = `left:${r[0] + q[0] * k}px;top:${r[1] + q[1] * k}px;width:${(q[2] - q[0]) * k}px;height:${(q[3] - q[1]) * k}px`; });
}
/* without WebGL: the same pictures, opened by a round clip */
let layers;
function flat(a, b, bub) {
  layers ??= [0, 1].map(() => { const i = document.createElement('img'); i.className = 'layer'; i.alt = ''; $('#stage').after(i); return i; }).reverse();
  [a, b].forEach((s, i) => { const e = layers[i]; if (!s) { e.style.display = 'none'; return; } const src = s.plain ? '' : `img/${s.id}.webp`; if (e.dataset.s !== s.id) { e.dataset.s = s.id; if (src) e.src = src; else e.removeAttribute('src'); }
    const r = s.r || [0, 0, W, H]; e.style.cssText = `width:${r[2]}px;height:${r[3]}px;transform:translate(${r[0]}px,${r[1]}px);${s.plain ? 'background:#f4ecdd;' : ''}${i ? `clip-path:circle(${bub[2]}px at ${bub[0] - r[0]}px ${bub[1] - r[1]}px)` : ''}`; });
}

/* ---------- going to a place: in through the glass, from wherever you were ---------- */
function go(id, c) {
  const s = S.find(q => q.id === id), t = scrollY / H; if (!s) return;
  const top = track.offsetTop + (s.in + s.p.hold * PACE * .3) * H;
  if (scrollY < track.offsetHeight - H * .9) { const f = plan(Math.min(t, TOTAL)), a = f.k > .55 ? f.b : f.a; if (a.id !== id) jump = { a, c: c || spot(a), tint: TINT[id], t: performance.now(), ms: calm.matches ? 260 : 1050 }; }
  scrollTo({ top, behavior: 'instant' }); history.replaceState(null, '', '#' + id); ask();
}
$('#wins').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const r = b.getBoundingClientRect(); go(b.dataset.go, [r.left + r.width / 2, r.top + r.height * .32, r.width * .2]); });
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.hash === '#seis') { e.preventDefault(); scrollTo({ top: track.offsetTop + TOTAL * H + 1, behavior: 'instant' }); return; } if (a && S.some(s => s.id === a.hash.slice(1))) { e.preventDefault(); go(a.hash.slice(1)); } });
picker.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; if (picker.classList.contains('ink')) choose(i); else go(LAMPS[i].id); });
$('#homes').addEventListener('click', e => { const b = e.target.closest('[data-want]'); if (b) { choose(+b.dataset.want); $('#encargo').scrollIntoView({ behavior: 'instant' }); } });
$('#offs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.off; asleep[i] = asleep[i] ? 0 : 1; b.setAttribute('aria-pressed', !asleep[i]);
  const left = 6 - asleep.reduce((x, y) => x + y); $('#bye').textContent = left === 6 ? 'El último apaga la luz.' : left ? `Quedan ${left} prendidas.`.replace('Quedan 1 prendidas', 'Queda una prendida') : 'Buenas noches.'; ask();
});

/* ---------- by day ---------- */
const six = $('#six'), seis = $('#seis'), una = $('#una'), borde = $('#borde'), lamps = [], ORDER = [0, 1, 4, 2, 3, 5];
six.innerHTML = ORDER.map(i => `<li><button type="button" data-i="${i}"><span class="cap"><b>${LAMPS[i].name}</b><span>${LAMPS[i].dim}</span><span>${money(LAMPS[i].price)}</span></span></button></li>`).join('');
[...six.children].forEach((li, n) => {
  const id = LAMPS[ORDER[n]].id, s = SHAPE[id], l = new Lamp(id, () => { const r = li.getBoundingClientRect(), pc = Math.min(r.width * (small() ? .74 : .8) / 38, r.height * (small() ? .4 : .5) / 46), d = s.cm * pc, low = (s.low - s.c[1]) / s.unit * d; return { x: r.left + r.width * (small() ? .46 : .42), y: r.top + r.height * (small() ? .56 : .6) - low - [.07, .1, .03, .07, .12, 0][n] * r.height, d, top: small() ? r.top : r.top - 200 }; });
  lamps.push(l); const b = li.firstElementChild;
  b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !calm.matches) l.push(clamp(e.movementX || 2, -6, 6) * 18); });
  b.addEventListener('click', () => { choose(ORDER[n]); una.scrollIntoView({ behavior: calm.matches ? 'instant' : 'smooth' }); });
});
const big = new Lamp('amber', () => { const r = una.getBoundingClientRect(), s = small(), d = s ? Math.min(H * .24, W * .5) : Math.min(H * .44, W * .275); return { x: W * (s ? .62 : .77), y: r.top + H * (s ? .2 : .36), d, top: r.top }; });
lamps.push(big);
const grab = document.createElement('div'); grab.className = 'grab'; una.append(grab);
{ let x0 = 0, last = null;
  grab.addEventListener('pointerdown', e => { if (calm.matches) return; x0 = e.clientX - big.dx; big.held = big.dx; grab.setPointerCapture(e.pointerId); });
  grab.addEventListener('pointermove', e => { const t = performance.now(); if (!calm.matches) una.classList.add('pushed'); if (big.held != null) big.held = e.clientX - x0; else if (last && e.pointerType === 'mouse' && !calm.matches) big.push(clamp((e.clientX - last[0]) / Math.max(t - last[1], 8) * 90, -170, 170)); last = [e.clientX, t]; });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture', 'pointerleave']) grab.addEventListener(n, () => { if (n !== 'pointerleave') big.held = null; last = null; }); }
function choose(i) {
  cur = i; const l = LAMPS[i], fresh = big.type !== l.id; big.type = l.id; body.dataset.lamp = l.id; body.style.setProperty('--glass', l.glass);
  $('#name').textContent = l.name; $('#day').textContent = l.day; $('#size').textContent = l.size; $('#price').textContent = money(l.price); borde.src = `img/borde-${l.id}.webp`;
  pick.value = String(i); bill(); if (fresh && !calm.matches) big.push(150); if (!fd) una.style.setProperty('--still', `url(img/${l.id}-day.webp)`); ask();
}

/* ---------- the order ---------- */
const REST = $('#done').textContent;
function bill() { $('#total').textContent = money(LAMPS[pick.value].price + +$('input[name=ship]:checked').value); $('#done').textContent = REST; }
pick.onchange = () => choose(+pick.value); $$('input[name=ship]').forEach(r => { r.onchange = bill; });
$('#ticket').addEventListener('submit', e => {
  e.preventDefault(); const tel = $('#tel'), ok = tel.value.replace(/\D/g, '').length >= 8;
  $('#tel-err').textContent = ok ? '' : 'Nos falta un número para escribirte, con código de área.'; tel.setAttribute('aria-invalid', !ok); if (!ok) { tel.focus(); return; }
  $('#done').textContent = `Listo, elegiste ${LAMPS[pick.value].name}. Soplo es una marca inventada: el pedido no se envió ni se guardó.`;
});

/* ---------- start ---------- */
const began = () => { if (!born && (!st || (st.ready('casa') && st.ready('casa-off')))) { born = performance.now(); body.classList.add('lit'); (async () => { if (st) for (const n of ['casa-mid', 'casa-near', 'casa-lamp', ...PLACES.flatMap(p => p.close ? [p.id, p.id + '-lamp'] : p.id)]) await st.load(n); })(); } ask(); };
st = stage($('#stage'), began); fd = field($('#light'), ask); if (!st) { body.classList.add('nogl'); began(); } else { st.load('casa-off'); st.load('casa'); }
if (!fd) { body.classList.add('nofield'); [...six.children].forEach((li, n) => li.style.setProperty('--still', `url(img/${LAMPS[ORDER[n]].id}-day.webp)`)); }
else new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { for (const l of LAMPS) for (const s of ['day', 'sun']) fd.need(`${l.id}-${s}`); o.disconnect(); } }, { rootMargin: '300% 0px' }).observe(campo);
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', measure); document.addEventListener('visibilitychange', ask);
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = .5 - e.clientX / W; ask(); } }, { passive: true });
choose(0); measure(); document.fonts.ready.then(measure);
if (location.hash && S.some(s => s.id === location.hash.slice(1))) requestAnimationFrame(() => go(location.hash.slice(1)));
