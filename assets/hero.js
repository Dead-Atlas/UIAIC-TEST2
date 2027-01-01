// هیرو: لوگو تبدیل به ابرِ سه‌بعدیِ نورون‌ها می‌شه؛ لوگو ← کره‌ی عصبی ← «هوش»
(() => {
if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
const page = document.querySelector('#page'), stage = document.querySelector('#stage'), img = document.querySelector('#mark');
document.head.append(Object.assign(document.createElement('style'), {textContent: `
#cloud{position:absolute;left:-30%;top:-30%;width:160%;height:160%;pointer-events:none;opacity:0;transition:opacity .4s}
#mark{transition:translate .6s var(--ease),opacity .6s}
#stage.parts #cloud{opacity:1}#stage.parts #mark{opacity:0!important}
#tap{position:absolute;left:50%;bottom:-8px;translate:-50% 0;white-space:nowrap;direction:rtl;font-size:13px;color:var(--mute);pointer-events:none;opacity:0;transition:opacity .6s}
#stage.idle #tap{opacity:.85}`}));
const cv = stage.appendChild(Object.assign(document.createElement('canvas'), {id: 'cloud'})), g = cv.getContext('2d');
const tip = stage.appendChild(Object.assign(document.createElement('div'), {id: 'tap', textContent: 'روی لوگو کلیک کن'}));
const N = innerWidth < 700 ? 1100 : 2200;
const dot = document.createElement('canvas'), d = dot.getContext('2d'); dot.width = dot.height = 32;
const gr = d.createRadialGradient(16, 16, 0, 16, 16, 16);
gr.addColorStop(0, '#fff'); gr.addColorStop(.3, '#c3b2f5'); gr.addColorStop(1, '#8b74c900');
d.fillStyle = gr; d.fillRect(0, 0, 32, 32);

// نقطه‌برداری از یه نقاشی دوبعدی، توی بازه‌ی ۱- تا ۱
function sample(paint) {
  const S = 240, o = document.createElement('canvas'); o.width = o.height = S;
  const t = o.getContext('2d', {willReadFrequently: true}); paint(t, S);
  const px = t.getImageData(0, 0, S, S).data, all = [];
  for (let i = 0; i < S * S; i++) if (px[i * 4 + 3] > 128) all.push(i);
  return Array.from({length: N}, () => { const i = all[Math.random() * all.length | 0] || 0;
    return [(i % S + Math.random()) / S * 2 - 1, ((i / S | 0) + Math.random()) / S * 2 - 1, (Math.random() - .5) * .22] });
}
const shapes = [
  () => sample((t, S) => { const k = Math.min(S / img.naturalWidth, S / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k; t.drawImage(img, (S - w) / 2, (S - h) / 2, w, h) }),
  () => Array.from({length: N}, (_, i) => { const y = 1 - (i + .5) / N * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r * .9, y * .9, Math.sin(a) * r * .9] }).sort(() => Math.random() - .5),
  () => sample((t, S) => { t.font = '900 100px K, sans-serif'; t.textAlign = 'center'; t.textBaseline = 'middle'; t.direction = 'rtl'; t.fillText('هوش', S / 2, S / 2, S * .96) })
];

let P = [], links = [], shape = 0, since = 0, live = false, open = false, seen = true, mx = null, my = null, yaw = 0, pitch = 0, spin = 0;
function morph(k, kick = .05) {
  shape = k; since = performance.now();
  const to = shapes[k]();
  P.forEach((p, i) => { p.t = to[i]; p.vx += (Math.random() - .5) * kick; p.vy += (Math.random() - .5) * kick; p.vz += (Math.random() - .5) * kick * 2 });
  // پیوندهای عصبی بین نقطه‌های کمی دور از هم
  links = Array.from({length: 150}, () => {
    const a = P[Math.random() * N | 0]; let b, best = 9;
    for (let n = 0; n < 50; n++) { const c = P[Math.random() * N | 0], e = Math.abs(Math.hypot(a.t[0] - c.t[0], a.t[1] - c.t[1], a.t[2] - c.t[2]) - .22); if (e < best) { best = e; b = c } }
    return {a, b, ph: Math.random(), v: .3 + Math.random() * .7};
  });
}
function wake() {
  P = shapes[0]().map(([x, y, z]) => ({x, y, z, vx: 0, vy: 0, vz: 0, t: [x, y, z]}));
  spin = yaw = pitch = 0; morph(0, .012);
}

function draw(now) {
  requestAnimationFrame(draw);
  const on = !!window.__introDone && !document.documentElement.classList.contains('intro') && img.complete && img.naturalWidth > 0;
  if (on !== live) { live = on; stage.classList.toggle('idle', on); if (!on) { open = false; stage.classList.remove('parts') } }
  if (!live || !open || !seen) return;
  const S = stage.clientWidth, W = S * 1.6, R = S / 2, C = W / 2, dpr = Math.min(devicePixelRatio || 1, 1.5), t = now / 1000;
  if (cv.width !== Math.round(W * dpr)) cv.width = cv.height = Math.round(W * dpr);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .45; g.fillRect(0, 0, W, W);
  g.globalCompositeOperation = 'lighter';
  if (shape && now - since > 7000) morph((shape + 1) % shapes.length);
  // دور که تموم شد، لوگوی اصلی برمی‌گرده
  if (!shape && now - since > 1600) { open = false; stage.classList.remove('parts'); return }
  const box = cv.getBoundingClientRect(), px = mx === null ? null : mx - box.left, py = mx === null ? null : my - box.top;
  yaw += ((mx === null ? 0 : (mx - box.left - C) / innerWidth * 1.3) + Math.sin(t * .6) * .25 - yaw) * .05;
  pitch += ((my === null ? 0 : (my - box.top - C) / innerHeight * -.8) - pitch) * .05;
  spin = shape === 1 ? spin + .006 : Math.atan2(Math.sin(spin), Math.cos(spin)) * .92;
  const cy = Math.cos(yaw + spin), sy = Math.sin(yaw + spin), cp = Math.cos(pitch), sp = Math.sin(pitch);
  for (const p of P) {
    p.vx = (p.vx + (p.t[0] - p.x) * .022) * .87; p.vy = (p.vy + (p.t[1] - p.y) * .022) * .87; p.vz = (p.vz + (p.t[2] - p.z) * .022) * .87;
    p.x += p.vx; p.y += p.vy; p.z += p.vz;
    const x = p.x * cy - p.z * sy, z = p.x * sy + p.z * cy, y = p.y * cp - z * sp, depth = p.y * sp + z * cp, k = 3 / (3 - depth);
    p.X = C + x * R * k; p.Y = C + y * R * k;
    if (px !== null) { const dx = p.X - px, dy = p.Y - py, q = Math.hypot(dx, dy), reach = R * .3; if (q < reach && q > 1) { const f = (1 - q / reach) * .014; p.vx += dx / q * f; p.vy += dy / q * f; p.vz += f } }
    const s = Math.max(1.5, (2.6 + depth * 2.2) * k * Math.max(.7, R / 280));
    g.globalAlpha = Math.max(.18, Math.min(.9, .55 + depth * .45));
    g.drawImage(dot, p.X - s, p.Y - s, s * 2, s * 2);
  }
  g.globalAlpha = .16; g.strokeStyle = '#c3b2f5'; g.lineWidth = 1; g.beginPath();
  for (const l of links) { g.moveTo(l.a.X, l.a.Y); g.lineTo(l.b.X, l.b.Y) }
  g.stroke(); g.globalAlpha = .9;
  for (const l of links) { const k = (t * l.v + l.ph) % 1; if (k < .6) { const u = k / .6; g.drawImage(dot, l.a.X + (l.b.X - l.a.X) * u - 4, l.a.Y + (l.b.Y - l.a.Y) * u - 4, 8, 8) } }
}
const move = e => { mx = e.clientX; my = e.clientY }, away = () => { mx = my = null };
page.addEventListener('pointermove', move); page.addEventListener('pointerdown', move);
page.addEventListener('pointerleave', away); page.addEventListener('pointercancel', away);
page.addEventListener('pointerup', e => { if (e.pointerType === 'touch') setTimeout(away, 300) });
// کلیک حالت دست مختصات نداره، پس از آخرین جای نشانگر استفاده می‌کنیم
page.addEventListener('click', e => {
  if (!live || e.target.closest('a,button')) return;
  const b = stage.getBoundingClientRect(), x = e.clientX || mx, y = e.clientY || my;
  if (x < b.left || x > b.right || y < b.top || y > b.bottom) return;
  if (open) morph((shape + 1) % shapes.length, .22);
  else { wake(); open = true; cv.width = 0; stage.classList.add('parts'); stage.classList.remove('idle'); morph(1, .1) }
  tip.remove();
});
new IntersectionObserver(([e]) => seen = e.isIntersecting).observe(page);
requestAnimationFrame(draw);
})();
