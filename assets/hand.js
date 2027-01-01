// انتخاب روش گشتن در سایت + کنترل با دست (MediaPipe Hands)
(() => {
const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/';
const css = `
#pick{position:fixed;inset:0;z-index:100;display:grid;grid-template-rows:auto minmax(120px,1fr) auto auto;justify-items:center;gap:14px;padding:max(28px,env(safe-area-inset-top)) 18px max(18px,env(safe-area-inset-bottom));text-align:center;overflow-y:auto;outline:0;background:radial-gradient(ellipse 80% 55% at 50% 45%,#2a1c55,#0b0813 70%);transition:opacity .45s .2s}
#pick.out{opacity:0;pointer-events:none}
#pick>canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
#pick>header,#pick>.opts,#pick>p{position:relative}
#pick>i{width:100%}
#pick header span{display:block;min-height:1.8em;color:var(--l)}
#pick h2{margin:0;font-size:clamp(28px,6vw,64px);line-height:1.5}
#pick .opts{display:grid;grid-template-columns:1fr 1fr;gap:14px;width:min(100%,680px)}
#pick button{padding:22px 16px;border-radius:24px;line-height:1.9;background:#140f24cc;border:1px solid #8b74c955;transition:translate .4s var(--ease),scale .4s var(--ease),box-shadow .3s,background .3s}
#pick button:hover,#pick button:focus-visible{translate:0 -6px;background:#4b357fcc;border-color:var(--l);box-shadow:0 0 0 4px #8b74c933,0 18px 50px #8b74c966}
#pick button.chosen{scale:1.06;background:var(--p)}
#pick button b{display:block;font-size:clamp(18px,2.4vw,24px);font-weight:900}
#pick button span{color:var(--mute);font-size:13px}
#pick p{margin:0;color:var(--mute);font-size:12px}
@media(max-width:560px){#pick .opts{grid-template-columns:1fr;width:min(100%,340px)}#pick button{padding:12px}}
@media(max-height:500px){#pick{padding-top:10px;gap:6px;grid-template-rows:auto minmax(80px,1fr) auto auto}#pick header span{display:none}#pick h2{font-size:24px}#pick button{padding:8px}}
@media(max-width:620px){html #coach{left:10px;right:10px;top:auto;bottom:calc(86px + env(safe-area-inset-bottom,0px))}#coach>div{flex:1}#rail{right:14px}#cam .panel{width:min(230px,calc(100vw - 28px))}}
@media(max-height:500px){#orb button{width:68px;height:68px;font-size:12px}html #coach{top:64px;max-width:340px}}
@media(max-width:360px){#orb button{width:80px;height:80px;font-size:13px}}
#cur{position:fixed;left:0;top:0;z-index:101;pointer-events:none;--c:#c3b2f5;--k:linear-gradient(var(--c),var(--c));background:var(--k) 0 0/13px 2px,var(--k) 0 0/2px 13px,var(--k) 100% 0/13px 2px,var(--k) 100% 0/2px 13px,var(--k) 0 100%/13px 2px,var(--k) 0 100%/2px 13px,var(--k) 100% 100%/13px 2px,var(--k) 100% 100%/2px 13px;background-repeat:no-repeat;filter:drop-shadow(0 0 6px #8b74c9);transition:transform .12s,width .16s,height .16s}
#cur.lock{--c:#fff;background-color:#8b74c922}
#dot{position:fixed;left:0;top:0;z-index:102;width:8px;height:8px;margin:-4px;rotate:45deg;background:#fff;box-shadow:0 0 12px 3px #8b74c9;pointer-events:none}
#cur[hidden],#cur[hidden]+#dot{display:none}
.fx{position:fixed;z-index:99;pointer-events:none;mix-blend-mode:screen}
#zfx{border:1px solid #7ff3ff88;box-shadow:inset 0 0 30px #7ff3ff44;display:grid;place-items:center;font:700 22px monospace;color:#7ff3ff}
#ghost{position:fixed;inset:0;width:100%;height:100%;z-index:98;pointer-events:none;mix-blend-mode:screen}
#cam{position:fixed;left:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:99}
#dot,#hold{transition:transform .09s linear,translate .09s linear}
#hud{position:fixed;right:64px;top:50%;translate:0 -50%;z-index:99;pointer-events:none;opacity:0;transition:opacity .35s;text-align:right;direction:rtl;text-shadow:0 0 26px #ffb84d}
#hud b{display:block;font-size:clamp(26px,5vw,60px);line-height:1.5}#hud span{color:#ffb84d;font-size:18px}
#cam video{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
#cam .core{width:52px;height:52px;padding:0;border:0;border-radius:0;clip-path:polygon(25% 4%,75% 4%,100% 50%,75% 96%,25% 96%,0 50%);background:radial-gradient(circle,#fff 0 9%,#7ff3ff 16%,#3a2870 34%,#8b74c9 58%,#140f24 62%);animation:core 2s ease-in-out infinite}
@keyframes core{50%{filter:brightness(1.6)}}
#cam .panel{position:absolute;left:0;bottom:62px;width:230px;display:none;gap:8px;padding:14px;border:1px solid #7ff3ff55;background:#0b0813f2;clip-path:polygon(14px 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%,0 14px);font-size:13px}
#cam.open .panel{display:grid}
#cam .panel span{color:var(--mute);line-height:1.8}
#cam .panel button{padding:6px}
#rail{right:40px;top:30%;width:6px;height:40%;background:linear-gradient(#7ff3ff,#8b74c933 50%,#7ff3ff)}
#rail b{position:absolute;left:-7px;width:20px;height:10px;margin-top:-5px;background:#fff;box-shadow:0 0 16px 4px #7ff3ff;clip-path:polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)}
#aura{position:fixed;inset:0;z-index:96;pointer-events:none;opacity:0;--c:#7ff3ff;box-shadow:inset 0 0 70px -10px var(--c),inset 0 0 0 2px var(--c);transition:opacity .25s,box-shadow .25s}
#tag{--c:#7ff3ff;position:fixed;left:0;top:0;z-index:102;pointer-events:none;padding:2px 10px;border-left:3px solid var(--c);background:#0b0813cc;font-size:12px;white-space:nowrap;color:#dffcff}
#coach{position:fixed;right:12px;top:calc(86px + env(safe-area-inset-top,0px));z-index:99;display:flex;align-items:center;gap:12px;padding:10px 14px;border:1px solid #7ff3ff55;background:#0b0813e6;clip-path:polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px);font-size:13px;line-height:1.7}
#coach i{font-style:normal;font-size:34px;display:block}
#coach small{display:block;color:#7ff3ff}
#coach button{padding:2px 10px;font-size:11px}
#orb{position:fixed;inset:0;z-index:97;background:radial-gradient(circle,#3a2870dd,#0b0813ee 65%)}
#orb button{position:absolute;left:calc(50% + var(--x));top:calc(50% + var(--y));translate:-50% -50%;width:96px;height:96px;padding:6px;clip-path:polygon(25% 5%,75% 5%,100% 50%,75% 95%,25% 95%,0 50%);border-radius:0;box-shadow:0 0 22px #8b74c977,inset 0 0 18px #8b74c955}
#orb button.handover{scale:1.2;background:#8b74c988}`;
document.head.append(Object.assign(document.createElement('style'), {textContent: css + `
#dock{position:fixed;left:50%;translate:-50% 0;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:99;display:flex;gap:4px;padding:6px;border-radius:22px;background:#0b0813e6;border:1px solid #8b74c977;box-shadow:0 10px 40px #000a}
#dock button{display:grid;justify-items:center;min-width:64px;padding:4px 6px;border:0;border-radius:16px;font-size:11px;line-height:1.7;background:none}
#dock b{display:grid}#dock svg{width:44px;height:44px;filter:drop-shadow(0 0 4px #7ff3ff99)}#dock button.on svg{filter:brightness(.4) saturate(2)}
#coach i svg{width:76px;height:76px;filter:drop-shadow(0 0 8px #8b74c9)}
#hold{position:fixed;left:0;top:0;width:84px;height:84px;margin:-42px;border-radius:50%;z-index:101;pointer-events:none;background:conic-gradient(var(--c) calc(var(--p,0)*1turn),#ffffff1c 0);-webkit-mask:radial-gradient(transparent 58%,#000 60%);mask:radial-gradient(transparent 58%,#000 60%);filter:drop-shadow(0 0 8px var(--c));opacity:0}
.bar{height:3px;margin-top:6px;border-radius:3px;background:linear-gradient(90deg,#8b74c9,#7ff3ff) right/var(--w) 100% no-repeat #ffffff1c}
@media(max-width:900px){#dock{left:76px;right:8px;translate:none;justify-content:space-between;gap:0}#dock button{min-width:0;flex:1;padding:6px 0}#dock span{display:none}}
`}));
// آیکون‌های وکتوری دست: هولوگرام نئونی متحرک، داخل قاب شش‌ضلعی
let iconId = 0;
const handIcon = (() => {
  const palm = 'M17 29Q24 26 32 29L33 36Q31 44 24 44H21Q17 43 15 37Z';
  const curl = {m:'M24.5 31V28', r:'M29 32V30', p:'M33 34V33'};
  const poses = { // اول انگشت‌های عقب، آخر شست
    open: ['M18.5 31L15 11','M24 29V7','M29 30L33 10','M32.5 34L40 20','M18 39L8 28'],
    point: [curl.m,curl.r,curl.p,'M19 31V7','M17 39L24 33'],
    two: [curl.r,curl.p,'M19 31L14 9','M25 30L31 9','M17 39L27 34'],
    click: ['M24 29L25 8','M29 30L34 12','M32.5 34L40 22','M19 31Q8 20 13 17','M18 40Q8 34 11 23'],
    like: ['M24 29H34','M24 34.5H35','M24 40H33','M19 36Q18 22 24 9']
  };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const move = (type, values, dur = 1.6) => still ? '' : `<animateTransform attributeName="transform" type="${type}" values="${values}" dur="${dur}s" repeatCount="indefinite"/>`;
  const ring = (x, y) => still ? '' : `<circle cx="${x}" cy="${y}" r="2" fill="none" stroke="#fff" stroke-width="1.2"><animate attributeName="r" values="2;11" dur="1.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="1.4s" repeatCount="indefinite"/></circle>`;
  // دورخط دست با ماسک ساخته می‌شه تا انگشت‌ها تمیز روی هم بیفتن
  const hand = (k, id) => {
    const base = k === 'like' ? 'M16 27Q26 23 30 28V42Q24 45 16 42Z' : palm;
    const edge = (d, w, fill) => `<path d="${d}" stroke="#fff" stroke-width="${w + 2.6}" fill="${fill ? '#fff' : 'none'}"/><path d="${d}" stroke="#000" stroke-width="${w}" fill="${fill ? '#000' : 'none'}"/>`;
    const shape = edge(base, 2, true) + poses[k].map(d => edge(d, 5.6)).join('');
    return `<mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="48">${shape}</mask><path d="${base}${poses[k].join('')}" stroke="url(#${id})" stroke-width="5.6" fill="none" opacity=".22"/><rect width="48" height="48" fill="url(#${id})" mask="url(#${id}m)"/>`;
  };
  return k => {
    const id = 'hg' + iconId++;
    const wrap = (inner, anim) => `<g>${anim}${inner}</g>`;
    const h = name => hand(name, id + name);
    const body = {
      point: () => wrap(h('point'), move('rotate', '-14 24 40;14 24 40;-14 24 40')) ,
      click: () => wrap(h('click'), move('scale', '1;1;1', 1)) + ring(12, 16),
      two: () => wrap(h('two'), move('translate', '0 7;0 -6;0 -6;0 7', 1.2)),
      open: () => ring(24, 30) + h('open'),
      like: () => wrap(h('like'), move('translate', '0 3;0 -4;0 3', 1)),
      zoom: () => `<g>${move('translate', '4 0;-2 0;4 0')}<g transform="translate(29 13) scale(-.6 .6)">${h('click')}</g></g><g>${move('translate', '-4 0;2 0;-4 0')}<g transform="translate(19 13) scale(.6)">${hand('click', id + 'z')}</g></g>`
    }[k]();
    return `<svg viewBox="0 0 48 48" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><defs>${['', 'point', 'click', 'two', 'open', 'like', 'z'].map(n => `<linearGradient id="${id}${n}" gradientUnits="userSpaceOnUse" x1="6" y1="6" x2="42" y2="44"><stop stop-color="#7ff3ff"/><stop offset=".55" stop-color="#c3b2f5"/><stop offset="1" stop-color="#ff6bd6"/></linearGradient>`).join('')}</defs><path d="M13 2H35L47 24L35 46H13L1 24Z" fill="#7ff3ff12" stroke="url(#${id})" stroke-width="1" stroke-dasharray="14 5"/><g transform="translate(4.8 4.8) scale(.8)">${body}</g></svg>`;
  };
})();
const make = html => { const d = document.createElement('div'); d.innerHTML = html.trim(); return document.body.appendChild(d.firstChild) };
function choose(done) {
if (document.getElementById('pick')) return;
const pick = make(`<div id="pick" role="dialog" aria-modal="true" aria-labelledby="pickt" tabindex="-1"><canvas aria-hidden="true"></canvas>
<header><span></span><h2 id="pickt">چطور می‌خوای بگردی؟</h2></header><i></i>
<div class="opts"><button type="button" data-m="mouse"><b>اسکرول عادی</b><span>با موس، کیبورد یا لمس</span></button><button type="button" data-m="hand"><b>اسکرول با دست</b><span>دو انگشت و دوربین، بدون لمس</span></button></div>
<p>تصویر دوربین نمایش داده نمی‌شه؛ فقط توی مرورگر خودت پردازش می‌شه و جایی فرستاده نمی‌شه.</p></div>`);
document.documentElement.style.overflow = 'hidden';
pick.focus({preventScroll: true});
const cv = pick.querySelector('canvas'), g = cv.getContext('2d'), stage = pick.querySelector('i'), hello = pick.querySelector('header span');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, N = innerWidth < 700 ? 1200 : 2200;
const paint = f => {
  const S = 200, o = document.createElement('canvas'); o.width = o.height = S;
  const t = o.getContext('2d', {willReadFrequently: true}); t.strokeStyle = '#fff'; t.lineCap = t.lineJoin = 'round';
  const line = (w, ...p) => { t.lineWidth = w; t.beginPath(); p.forEach(([x, y], i) => i ? t.lineTo(x, y) : t.moveTo(x, y)); t.stroke() };
  f(line, t);
  const px = t.getImageData(0, 0, S, S).data, on = [];
  for (let i = 0; i < S * S; i++) if (px[i * 4 + 3] > 128) on.push(i);
  return Array.from({length: N}, () => { const i = on[Math.random() * on.length | 0]; return [i % S / 100 - 1, (i / S | 0) / 100 - 1, (Math.random() - .5) * .24] });
};
const brain = Array.from({length: N}, (_, i) => {
  const y = 1 - (i + .5) / N * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996, w = .82 * (1 + .09 * Math.sin(a * 5) * Math.sin(y * 11));
  const x = Math.cos(a) * r * w;
  return [x * 1.12 + Math.sign(x) * .05, y * w * .88, Math.sin(a) * r * w];
}).sort(() => Math.random() - .5);
const shapes = [brain,
  // موس با فلش‌های اسکرول
  paint((line, t) => { line(92, [100, 78], [100, 122]); t.globalCompositeOperation = 'destination-out'; line(74, [100, 78], [100, 122]); t.globalCompositeOperation = 'source-over'; line(12, [100, 55], [100, 82]); line(9, [80, 18], [100, 4], [120, 18]); line(9, [80, 182], [100, 196], [120, 182]) }),
  // دست با دو انگشت بالا
  paint(line => { line(66, [100, 162], [100, 136]); line(23, [84, 124], [68, 30]); line(23, [111, 122], [126, 26]); line(23, [122, 132], [133, 112]); line(19, [128, 150], [145, 138]); line(23, [68, 152], [104, 132]); line(46, [100, 172], [100, 196]) })];
const dot = c => { const o = document.createElement('canvas'), d = o.getContext('2d'); o.width = o.height = 32; const r = d.createRadialGradient(16,16,0,16,16,16); r.addColorStop(0, '#fff'); r.addColorStop(.25, c); r.addColorStop(1, c + '00'); d.fillStyle = r; d.fillRect(0,0,32,32); return o };
const near = dot('#c3b2f5'), farDot = dot('#6d4fd0');
const P = brain.map(() => ({x: Math.random() * 6 - 3, y: Math.random() * 6 - 3, z: Math.random() * 2 - 1, k: .035 + Math.random() * .075}));
const began = performance.now(), text = 'سلام! قبل از ورود، یه سؤال';
let hover = null, mx = 0, my = 0, leaving = 0, raf;
function draw(now) {
  raf = requestAnimationFrame(draw);
  const d = Math.min(devicePixelRatio || 1, 1.5), W = innerWidth, H = innerHeight, t = now / 1000;
  if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = W * d; cv.height = H * d }
  g.setTransform(d,0,0,d,0,0); g.clearRect(0,0,W,H); g.globalCompositeOperation = 'lighter';
  hello.textContent = calm ? text : text.slice(0, Math.max(0, (now - began - 200) / 45));
  const want = hover ?? [0, 2, 0, 1][(now - began) / 2800 % 4 | 0], to = shapes[want];
  const box = stage.getBoundingClientRect(), out = leaving ? (now - leaving) / 650 : 0;
  const R = Math.max(60, Math.min(box.width, box.height) * .5) * (1 + out * out * 5), cx = box.left + box.width / 2, cy = box.top + box.height / 2;
  const yaw = (calm ? 0 : Math.sin(t * .7) * (want ? .35 : .9)) + mx * .8, c = Math.cos(yaw), s = Math.sin(yaw), bob = want === 2 && !calm ? Math.sin(t * 2.6) * .08 : 0;
  P.forEach((p, i) => {
    const q = to[i], k = calm ? 1 : p.k;
    p.x += (q[0] - p.x) * k; p.y += (q[1] - p.y) * k; p.z += (q[2] - p.z) * k;
    const x = p.x * c - p.z * s, z = p.x * s + p.z * c, f = 3 / (3 - z), X = cx + x * R * f, Y = cy + (p.y + bob + my * z * .4) * R * f;
    const size = Math.max(1, (2.6 + z * 1.8) * f * Math.max(.7, R / 240));
    g.globalAlpha = Math.max(.12, Math.min(1, .6 + z * .5)) * Math.max(0, 1 - out);
    g.drawImage(z > 0 ? near : farDot, X - size, Y - size, size * 2, size * 2);
  });
}
raf = requestAnimationFrame(draw);
pick.onpointermove = e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 };
for (const b of pick.querySelectorAll('button')) {
  b.onpointerenter = b.onfocus = () => hover = b.dataset.m === 'hand' ? 2 : 1;
  b.onpointerleave = b.onblur = () => hover = null;
  b.onclick = () => {
    if (leaving) return;
    leaving = performance.now(); b.classList.add('chosen'); pick.classList.add('out');
    if (b.dataset.m === 'hand') start();
    setTimeout(() => { cancelAnimationFrame(raf); pick.remove(); document.documentElement.style.overflow = ''; done?.() }, calm ? 0 : 650);
  };
}
}
// اول لودینگ، بعد سؤال. setTimeout تا همون Enter که لودینگ رو رد می‌کنه دکمه رو نزنه
window.__ask = () => new Promise(ok => setTimeout(() => choose(ok)));

// دستِ ابرنقطه‌ای مثل اسکن عمق: ردیف‌های نقطه که روی حجم دست خم می‌شن و نور می‌گیرن
function particleHand(amount = 1) {
  const cv = make('<canvas id="ghost" aria-hidden="true"></canvas>'), g = cv.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // [از، تا، شعاع اول، شعاع آخر] نسبت به طول کف دست؛ نقطه‌ی ۲۱ ساعده
  const bones = [[0,1,.3,.23],[1,2,.23,.17],[2,3,.17,.14],[3,4,.14,.105],[5,6,.155,.13],[6,7,.13,.115],[7,8,.115,.095],
    [9,10,.16,.13],[10,11,.13,.115],[11,12,.115,.095],[13,14,.15,.125],[14,15,.125,.11],[15,16,.11,.09],[17,18,.13,.11],[18,19,.11,.098],[19,20,.098,.082],
    [0,5,.24,.17],[0,9,.25,.17],[0,13,.25,.165],[0,17,.23,.15],[5,9,.15,.15],[9,13,.15,.15],[13,17,.15,.13],[21,0,.3,.29]];
  const palm = [[0,1,5],[0,5,9],[0,9,13],[0,13,17]];
  const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s) };
  let tint = '#7ff3ff', pts = null, shown = null, pinch = false, flow = 0, fade = 0, waves = [], embers = [], raf;
  function draw(now) {
    raf = requestAnimationFrame(draw);
    const dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = W * dpr; cv.height = H * dpr }
    g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,W,H);
    fade = Math.max(0, Math.min(1, fade + (pts ? .05 : -.07)));
    flow *= .9;
    if (pts) shown = shown ? shown.map((s, i) => ({x: s.x + (pts[i].x - s.x) * .45, y: s.y + (pts[i].y - s.y) * .45, z: s.z + (pts[i].z - s.z) * .3})) : pts;
    if (!fade || !shown) { if (!fade) shown = null; return }
    const h = shown.slice(), L = Math.max(40, Math.hypot(h[9].x - h[0].x, h[9].y - h[0].y, h[9].z - h[0].z));
    const ex = (h[0].x - h[9].x) * .75, ey = (h[0].y - h[9].y) * .75;
    h[21] = {x: h[0].x + ex, y: h[0].y + ey, z: h[0].z};
    const sy = Math.max(4.5, L / (24 * amount)), sx = sy * .72, pad = L * .32;
    const xs = h.map(q => q.x), ys = h.map(q => q.y);
    // شبکه به مچ چسبیده تا نقطه‌ها سوسو نزنن
    const wi = Math.ceil((h[0].x - Math.min(...xs) + pad) / sx), wj = Math.ceil((h[0].y - Math.min(...ys) + pad) / sy);
    const ox = h[0].x - wi * sx, oy = h[0].y - wj * sy;
    const nx = Math.ceil((Math.max(...xs) + pad - ox) / sx) + 1, ny = Math.ceil((Math.max(...ys) + pad - oy) / sy) + 1;
    if (!(nx * ny < 60000)) return;
    const Z = new Float32Array(nx * ny).fill(-1e9), E = -1e8;
    const each = (ax, ay, bx, by, f) => { for (let j = Math.max(0, (ay - oy) / sy | 0); j < Math.min(ny, (by - oy) / sy + 1); j++) for (let i = Math.max(0, (ax - ox) / sx | 0); i < Math.min(nx, (bx - ox) / sx + 1); i++) f(ox + i * sx, oy + j * sy, j * nx + i) };
    const put = (k, z) => { if (z > Z[k]) Z[k] = z };
    for (const [a, b, ra, rb] of bones) {
      const A = h[a], B = h[b], dx = B.x - A.x, dy = B.y - A.y, len = dx * dx + dy * dy || 1, R = Math.max(ra, rb) * L;
      each(Math.min(A.x, B.x) - R, Math.min(A.y, B.y) - R, Math.max(A.x, B.x) + R, Math.max(A.y, B.y) + R, (px, py, k) => {
        const t = Math.max(0, Math.min(1, ((px - A.x) * dx + (py - A.y) * dy) / len)), r = (ra + (rb - ra) * t) * L;
        const d2 = (px - A.x - dx * t) ** 2 + (py - A.y - dy * t) ** 2;
        if (d2 < r * r) put(k, A.z + (B.z - A.z) * t + Math.sqrt(r * r - d2));
      });
    }
    for (const tri of palm) {
      const [A, B, C] = tri.map(i => h[i]), den = (B.y - C.y) * (A.x - C.x) + (C.x - B.x) * (A.y - C.y);
      if (Math.abs(den) < 1) continue;
      each(Math.min(A.x, B.x, C.x), Math.min(A.y, B.y, C.y), Math.max(A.x, B.x, C.x), Math.max(A.y, B.y, C.y), (px, py, k) => {
        const u = ((B.y - C.y) * (px - C.x) + (C.x - B.x) * (py - C.y)) / den, v = ((C.y - A.y) * (px - C.x) + (A.x - C.x) * (py - C.y)) / den;
        if (u >= 0 && v >= 0 && u + v <= 1) put(k, A.z * u + B.z * v + C.z * (1 - u - v) + L * .14);
      });
    }
    waves = waves.filter(w => now - w.t < 600);
    for (const w of waves) { w.k = Math.max(0, (now - w.t) / 600); w.r = 10 + w.k * 260 }
    const buckets = Array.from({length: 12}, () => []), time = now / 1000, tipZ = h[8].z + L * .09, spread = (1 - fade) ** 2;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const k = j * nx + i, z = Z[k];
      if (z < E) continue;
      const edge = z - L * .12;
      const gx = ((i < nx - 1 && Z[k+1] > E ? Z[k+1] : edge) - (i && Z[k-1] > E ? Z[k-1] : edge)) / (2 * sx);
      const gy = ((j < ny - 1 && Z[k+nx] > E ? Z[k+nx] : edge) - (j && Z[k-nx] > E ? Z[k-nx] : edge)) / (2 * sy);
      const n = 1 / Math.hypot(gx, gy, 1), lit = Math.max(0, (gx * .5 + gy * .6 + .62) * n);
      const px = ox + i * sx, py = oy + j * sy, rnd = hash(i - wi, j - wj);
      // ساعده کم‌کم محو می‌شه
      if (((px - h[0].x) * ex + (py - h[0].y) * ey) / (ex * ex + ey * ey || 1) * 1.1 > rnd) continue;
      const dw = Math.hypot(px - h[0].x, py - h[0].y) / L;
      let v = .08 + .5 * lit * lit + .75 * (1 - n) ** 2 + Math.max(0, Math.sin(dw * 4 - time * 4)) ** 10 * .45;
      if (pinch && [4, 8].some(t => Math.hypot(px - h[t].x, py - h[t].y) < L * .22)) v = 1.3;
      let X = px + (z - tipZ) * .14 + (rnd - .5) * L * 2.4 * spread + (calm ? 0 : Math.sin(time * 2 + rnd * 30) * .6);
      let Y = py - (z - tipZ) * .28 + (hash(j, i) - .5) * L * 2.4 * spread + flow * rnd * .5;
      for (const w of waves) { const dx = X - w.x, dy = Y - w.y, q = Math.hypot(dx, dy) || 1, o = Math.max(0, 1 - Math.abs(q - w.r) / 34) * 18 * (1 - w.k); X += dx / q * o; Y += dy / q * o }
      buckets[(dw < .75 ? 6 : 0) + Math.min(5, v * 4.6 | 0)].push(X, Y);
      if (!calm && embers.length < 110 * amount && Math.random() < .0015) embers.push({x: X, y: Y, vx: Math.random() - .5, vy: -Math.random() * 1.2, a: 1});
    }
    g.globalCompositeOperation = 'lighter';
    const alpha = [.2,.32,.48,.68,.88,1], dot = Math.max(1.5, sy * .3);
    buckets.forEach((b, n) => {
      const lv = n % 6, s = dot * (.8 + lv * .14);
      g.fillStyle = lv > 4 ? '#fff' : n > 5 ? '#8b74ff' : tint; g.globalAlpha = alpha[lv] * fade;
      for (let i = 0; i < b.length; i += 2) g.fillRect(b[i] - s / 2, b[i+1] - s / 2, s, s);
    });
    g.fillStyle = tint;
    embers = embers.filter(e => (e.a -= .018) > 0);
    for (const e of embers) { e.vy += flow * .02; e.x += e.vx; e.y += e.vy; g.globalAlpha = e.a * fade * .8; g.fillRect(e.x, e.y, 2, 2 + Math.abs(flow) * .3) }
    g.strokeStyle = '#c3b2f5';
    for (const w of waves) {
      g.globalAlpha = 1 - w.k; g.lineWidth = 4 * (1 - w.k) + 1; g.beginPath();
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + w.k * 1.5, r = w.r / 2; g.lineTo(w.x + Math.cos(a) * r, w.y + Math.sin(a) * r) }
      g.closePath(); g.stroke();
    }
  }
  raf = requestAnimationFrame(draw);
  return {
    // نوک اشاره روی نشانگر می‌مونه
    set(p, x, y, pin, vw, vh) {
      pinch = pin;
      if (!p) { pts = null; return }
      const k = Math.min(innerWidth, innerHeight) * .9 / vh, mx = p[8].x, my = p[8].y;
      pts = p.map(l => ({x: x + (mx - l.x) * vw * k, y: y + (l.y - my) * vh * k, z: -(l.z || 0) * vw * k}));
    },
    tint(c) { tint = c },
    scroll(v) { flow = Math.max(-40, Math.min(40, -v)) },
    burst(x, y) { waves.push({x, y, t: performance.now()}) },
    remove() { cancelAnimationFrame(raf); cv.remove() }
  };
}

const calmFx = matchMedia('(prefers-reduced-motion: reduce)').matches;
function fx(css, frames, ms) {
  if (calmFx) return;
  const d = document.body.appendChild(document.createElement('div'));
  d.className = 'fx'; d.style.cssText = css;
  d.animate(frames, {duration: ms, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both'}).onfinish = () => d.remove();
}
// کلیک: قاب‌ها به هدف می‌کوبن و برق می‌زنن
function fxClick(r) {
  fx(`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border:2px solid #7ff3ff;box-shadow:0 0 30px #7ff3ff,inset 0 0 20px #7ff3ff`,
    [{scale: 1.8, opacity: 0}, {scale: .96, opacity: 1, offset: .35}, {scale: 1.15, opacity: 0}], 550);
}
// کشیدن کف دست: تیغه‌ی نور از یه طرف صفحه به طرف دیگه
function fxSwipe(dir) {
  fx('top:0;left:0;width:45vw;height:100%;background:linear-gradient(90deg,transparent,#8b74c966,#fff,#8b74c966,transparent);clip-path:polygon(40% 0,100% 0,60% 100%,0 100%)',
    [{translate: dir > 0 ? '100vw' : '-45vw'}, {translate: dir > 0 ? '-45vw' : '100vw'}], 650);
}
// پرتاب: خط‌های سرعت دو طرف صفحه
function fxScroll(v) {
  for (const side of ['left', 'right'])
    fx(`${side}:${6 + Math.random() * 34}px;top:${20 + Math.random() * 60}%;width:2px;height:${40 + Math.min(120, Math.abs(v) * 3)}px;background:linear-gradient(transparent,#c3b2f5,transparent)`,
      [{translate: `0 ${v > 0 ? 90 : -90}px`, opacity: 1}, {translate: `0 ${v > 0 ? -90 : 90}px`, opacity: 0}], 420);
}

let stop = null;
async function start() {
  const cam = make(`<div id="cam"><video playsinline muted aria-hidden="true"></video><div class="panel"><span>در حال آماده‌سازی…</span><button class="menu-btn">منوی بخش‌ها</button><button class="learn">آموزش حرکت‌ها</button><button class="mute">صدا: روشن</button><button class="exit">برگشت به موس</button></div><button class="core" aria-label="کنترل با دست"></button></div>`);
  const video = cam.querySelector('video'), msg = cam.querySelector('span'), act = make('<div id="tag" aria-live="polite">یه لحظه…</div>');
  const ghost = particleHand();
  let ghost2 = null, lost = 0, wrist = null, pose = '', cand = '', frames = 0, since = 0, fired = false,
      trail = [], cool = 0, off = [0, 0], zoom = null, zoomed = null, orb = null, near = 0, jumps = 0, armed = true;
  const say = t => { if (act.textContent !== t) act.textContent = t };
  let clickedAt = 0;
  const cur = make('<div id="cur" hidden></div>'), pin = make('<div id="dot"></div>');
  let lock = null, lastRatio = 1, busy = 0, zfx = null, palmUsed = false, neutral = true, mode = 'aim', muted = false;
  // هر حرکت رنگ و صدای خودش رو داره
  const looks = {aim: ['#7ff3ff'], click: ['#6dffb0', 880, 1760, .12, 'square'], scroll: ['#ffb84d', 120, 340, .3, 'sawtooth'], zoom: ['#ff6bd6', 300, 900, .4, 'sine'], menu: ['#a98bff', 440, 1320, .45, 'triangle'], like: ['#ff8f6b', 520, 1560, .5, 'triangle']};
  let audio = null; try { audio = new AudioContext() } catch (e) {}
  const aura = make('<div id="aura"></div>');
  function tone(from, to, len, type) {
    if (muted || !from || audio?.state !== 'running') return;
    const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime;
    o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    v.gain.setValueAtTime(.05, t); v.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(v).connect(audio.destination); o.start(t); o.stop(t + len);
  }
  function setMode(m) {
    if (m === mode) return;
    mode = m; const [c, ...snd] = looks[m];
    for (const el of [cur, act, aura, ring, dock]) el.style.setProperty('--c', c);
    ghost.tint(c); ghost2?.tint(c);
    aura.style.opacity = m === 'aim' ? 0 : 1; tone(...snd);
  }
  let stream, hands, alive = true, raf = 0, x = innerWidth / 2, y = innerHeight / 2,
      pinch = false, from = 0, lastY = 0, moved = 0, over = null;
  // حلقه‌ی نگه‌داشتن و نوار راهنما
  const ring = make('<div id="hold"></div>');
  let used = false;
  let drag = null, dragAt = 0, vel = 0, todo = 0, fling = 0, prevT = performance.now(), sect = -1,
      rate = 0, rateAt = 0, base = 0, palmY = 0, enteredAt = 0, speed = 0, lift = 0, notTwo = 0;
  const hud = make('<div id="hud" aria-hidden="true"><b></b><span></span></div>'), names = ['اول صفحه','فعالیت‌ها','اعضا','رویدادها','سؤال‌ها','عضویت','پایان'];
  let peak = 0, thrown = false, stillAt = 0, anchor = null, anchorAt = 0;
  function throwPage(v) {
    fling = Math.max(-110, Math.min(110, v * 16.7)); peak = 0;
    if (Math.abs(fling) > 8) { fxScroll(fling); tone(120, 340, .25, 'sawtooth'); learned('scroll') }
  }
  // ول کردن انگشت‌ها: اگه هنوز سرعت داشت، ادامه می‌ده
  function release(now) {
    if (drag !== null && !thrown && now - dragAt < 350) { const v = peak || vel; if (Math.abs(v) > .3) throwPage(v) }
    drag = null; peak = 0; thrown = false;
  }
  function glide(t) {
    if (!alive) return;
    const k = Math.max(.1, Math.min(3, (t - prevT) / 16.7)); prevT = t;
    let d = todo * (1 - .74 ** k); todo -= d;
    if (Math.abs(fling) > .5) { d += fling * k; fling *= .955 ** k } else fling = 0;
    const goal = t - rateAt < 500 ? rate : 0;
    speed += (goal - speed) * Math.min(1, (goal ? .15 : .35) * k);
    if (Math.abs(speed) > .5) d += speed * k; else if (!goal) speed = 0;
    const on = Math.abs(d) > .6 || drag !== null;
    if (Math.abs(d) > .1) { scroll(d); ghost.scroll(d / k) }
    hud.style.opacity = on ? 1 : 0;
    if (on) {
      const i = here();
      if (i !== sect) { sect = i; hud.firstChild.textContent = names[i]; tone(700, 1100, .08, 'sine');
        if (!calmFx) hud.firstChild.animate([{translate: '60px 0', opacity: 0, filter: 'blur(8px)'}, {translate: '0 0', opacity: 1, filter: 'blur(0)'}], 350) }
      hud.lastChild.textContent = Math.round(Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) * 100).toLocaleString('fa') + '٪';
    }
    requestAnimationFrame(glide);
  }
  requestAnimationFrame(glide);
  const keys = [['point','point','نشونه'],['click','click','کلیک'],['scroll','two','اسکرول'],['menu','open','منو'],['like','like','عضویت'],['zoom','zoom','زوم']];
  const dock = make(`<div id="dock" role="toolbar" aria-label="راهنمای حرکت‌ها">${keys.map(([k, i, n]) => `<button data-k="${k}" aria-label="${n}"><b>${handIcon(i)}</b><span>${n}</span></button>`).join('')}</div>`);
  dock.onclick = e => { const b = e.target.closest('button'); if (b) { train(); step = steps.findIndex(s => s[0] === b.dataset.k); show() } };
  function light(k) { for (const b of dock.children) b.classList.toggle('on', b.dataset.k === k) }
  function hold(v) { ring.style.opacity = v ? 1 : 0; ring.style.setProperty('--p', v); ring.style.translate = `${x}px ${y}px` }
  const help = 'دوربین روشنه. تصویرش فقط توی مرورگر خودت پردازش می‌شه.';
  // آموزش: هر بار یه حرکت، با انجام دادنش می‌ره بعدی
  const steps = [['point','point','انگشت اشاره‌ت رو حرکت بده',[{rotate:'-18deg'},{rotate:'18deg'}]],
    ['click','click','روی یه دکمه نیشگون بزن',[{scale:1.3},{scale:.7}]],
    ['scroll','two','دو انگشت رو نشون بده، بعد کل دستت رو بالا یا پایین ببر؛ هرچی دورتر، سریع‌تر',[{translate:'0 -9px'},{translate:'0 9px'}]],
    ['menu','open','کف دست رو باز و ثابت نگه دار تا منو بیاد',[{scale:.8},{scale:1.2}]],
    ['like','like','لایک رو نگه دار تا بری به فرم عضویت',[{translate:'0 8px'},{translate:'0 -8px'}]],
    ['zoom','zoom','دو دستی نیشگون بگیر و از هم دور کن',[{scale:.8},{scale:1.2}]]];
  let coach = null, step = 0, passing = false;
  function show() {
    const [, icon, text, move] = steps[step];
    coach.innerHTML = `<i>${handIcon(icon)}</i><div><small>حرکت ${(step + 1).toLocaleString('fa')} از ${steps.length.toLocaleString('fa')}</small>${text}<div class="bar" style="--w:${(step + 1) / steps.length * 100}%"></div></div><button>رد کردن آموزش</button>`;
    coach.querySelector('button').onclick = () => { coach.remove(); coach = null };
    if (!calmFx) { coach.querySelector('i').animate(move, {duration: 700, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out'}); coach.animate([{translate: '110% 0'}, {translate: '0 0'}], {duration: 450, easing: 'cubic-bezier(.16,1,.3,1)'}) }
  }
  function next() { passing = false; if (!coach) return; if (++step < steps.length) show(); else { coach.remove(); coach = null } }
  function train() { coach?.remove(); coach = make('<div id="coach" role="status"></div>'); step = 0; passing = false; show() }
  function learned(k) {
    if (!coach || passing || steps[step][0] !== k) return;
    passing = true; coach.querySelector('small').textContent = '✓ عالی'; fxClick(coach.getBoundingClientRect()); setTimeout(next, 800);
  }
  const home = () => { act.style.transform = `translate(${(innerWidth - act.offsetWidth) / 2}px,${innerHeight - 130}px)` };
  const end = () => {
    alive = false; cancelAnimationFrame(raf); hud.remove();
    stream?.getTracks().forEach(t => t.stop()); hands?.close().catch(() => {});
    over?.classList.remove('handover'); ghost2?.remove(); closeMenu(); unzoom(); zfx?.remove(); aura.remove(); audio?.close(); coach?.remove(); coach = null; ring.remove(); dock.remove(); act.remove(); pin.remove(); cur.remove(); cam.remove(); ghost.remove(); stop = null;
  };
  stop = end;
  cam.querySelector('.exit').onclick = end;
  cam.querySelector('.mute').onclick = e => { muted = !muted; e.target.textContent = muted ? 'صدا: خاموش' : 'صدا: روشن' };
  cam.addEventListener('click', () => audio?.resume());
  cam.querySelector('.core').onclick = () => cam.classList.toggle('open');
  cam.querySelector('.learn').onclick = () => { cam.classList.remove('open'); train() };
  cam.querySelector('.menu-btn').onclick = () => { cam.classList.remove('open'); if (!orb) openMenu() };
  const scroll = dy => scrollBy({top: dy, behavior: 'instant'});
  const target = () => document.elementFromPoint(x, y);
  const clickable = el => el?.closest('a,button,summary,#mosaic button');

  const gapTo = el => { const r = el.getBoundingClientRect(); return Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)) };
  const visible = el => { const r = el.getBoundingClientRect(); return r.width > 0 && el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) };
  // نزدیک‌ترین دکمه «قفل» می‌شه و با کمی لرزش دست ول نمی‌شه
  function findLock() {
    let best = null, d = 60;
    for (const el of document.querySelectorAll('a,button,summary')) { const g = gapTo(el); if (g < d && visible(el)) { best = el; d = g } }
    if (lock?.isConnected && visible(lock) && gapTo(lock) < 80 && (!best || gapTo(lock) <= d + 24)) return lock;
    return best;
  }
  function frame() {
    const r = lock?.getBoundingClientRect(), b = r ? [r.left - 7, r.top - 7, r.width + 14, r.height + 14] : [x - 22, y - 22, 44, 44];
    Object.assign(cur.style, {transform: `translate(${b[0]}px,${b[1]}px)`, width: b[2] + 'px', height: b[3] + 'px'});
    cur.classList.toggle('lock', !!r);
    act.style.transform = `translate(${Math.min(x + 26, innerWidth - act.offsetWidth - 8)}px,${Math.min(y + 26, innerHeight - 30)}px)`; pin.style.transform = `translate(${x}px,${y}px)`;
  }
  function click() {
    learned('click');
    const el = lock || clickable(target()); fxClick((el || cur).getBoundingClientRect());
    if (!el) { target()?.click(); return }
    if (el.matches('a[target=_blank]')) {
      const w = window.open(el.href, '_blank');
      if (w) w.opener = null; else { msg.textContent = 'مرورگر پنجره رو بست. پاپ‌آپ رو برای این سایت مجاز کن.'; cam.classList.add('open') }
    } else el.click();
  }
  const parts = ['#page', '#areas', '#team', '#events', '#faq', '#join', '#foot'];
  const go = i => document.querySelector(parts[Math.max(0, Math.min(parts.length - 1, i))])?.scrollIntoView({behavior: 'smooth'});
  const here = () => parts.reduce((n, q, i) => document.querySelector(q)?.getBoundingClientRect().top <= innerHeight * .3 ? i : n, 0);
  function closeMenu() { orb?.remove(); orb = null }
  function unzoom() { if (zoomed) Object.assign(zoomed.style, {scale: '', transformOrigin: '', position: '', zIndex: ''}); zoomed = zoom = null }
  function openMenu() {
    const items = [['فعالیت‌ها', 1], ['اعضا', 2], ['رویدادها', 3], ['سؤال‌ها', 4], ['اول صفحه', 0], ['بستن', -1]];
    orb = make('<div id="orb" role="menu"></div>');
    const r = Math.min(innerWidth * .34, innerHeight * .3, 210);
    items.forEach(([name, i], n) => {
      const a = n / items.length * Math.PI * 2 - Math.PI / 2;
      const el = orb.appendChild(Object.assign(document.createElement('button'), {textContent: name}));
      el.style.setProperty('--x', Math.cos(a) * r + 'px'); el.style.setProperty('--y', Math.sin(a) * r + 'px');
      el.onclick = () => { closeMenu(); if (i >= 0) go(i) };
      if (!calmFx) el.animate([{left: x + 'px', top: y + 'px', scale: .1, rotate: '-120deg', opacity: 0}, {scale: 1, rotate: '0deg', opacity: 1}], {duration: 600, delay: n * 60, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards'});
    });
  }

  const dist = (p, a, b) => Math.hypot((p[a].x - p[b].x) * video.videoWidth, (p[a].y - p[b].y) * video.videoHeight);
  function readPose(p) {
    const size = dist(p, 0, 9);
    const out = (t, j) => dist(p, t, 0) > dist(p, j, 0) * 1.2;
    const count = [[8,6],[12,10],[16,14],[20,18]].filter(([t, j]) => dist(p, t, 0) > dist(p, j, 0) * 1.2).length;
    // دو انگشت: ورود راحت‌تر، و وقتی وارد شد با کمی خم شدن انگشت قطع نمی‌شه
    const ext = (t, j) => dist(p, t, 0) / dist(p, j, 0), on = pose === 'two', up = on ? 1 : 1.1, down = on ? 1.3 : 1.2;
    if (ext(8, 6) > up && ext(12, 10) > up && ext(16, 14) < down && ext(20, 18) < down) return 'two';
    // لایک: همه بسته، شست رو به بالا
    if (!count && p[4].y < p[3].y && p[3].y < p[2].y && (p[5].y - p[4].y) * video.videoHeight > size * .55) return 'like';
    if (!count && dist(p, 8, 0) < size * 1.1) return 'fist';
    if (count === 4 && dist(p, 4, 5) > size * .55) return 'open';
    return 'point';
  }

  // بخش میانی تصویر به کل صفحه نگاشت می‌شه تا دست لازم نباشه تا لبه‌ها بره
  const map = v => Math.min(1, Math.max(0, (v - .2) / .6));

  function onResults(r) {
    if (!alive) return;
    const all = [...(r.multiHandLandmarks || [])], now = performance.now();
    if (!all.length) {
      if (++lost < 5) return; rate = 0; // یه فریمِ گمشده نباید حرکت رو قطع کنه
      cur.hidden = true; pinch = false; release(now); cur.classList.remove('pinch'); pose = cand = ''; trail = []; lock = null; zfx?.remove(); zfx = null; zoom = null; wrist = null;
      ghost.set(null); ghost2?.remove(); ghost2 = null; say('دستت رو جلوی دوربین بیار'); home(); setMode('aim'); neutral = true; hold(0); light(''); return;
    }
    lost = 0; rate = 0;
    if (cur.hidden) {
      tone(200, 1200, .5, 'sine');
      fx('left:0;top:0;width:100%;height:3px;background:#7ff3ff;box-shadow:0 0 30px 10px #7ff3ff66', [{translate: '0 0'}, {translate: '0 100vh', opacity: .2}], 800);
      fx('inset:14px;--g:linear-gradient(#7ff3ff,#7ff3ff);background:var(--g) 0 0/60px 2px,var(--g) 0 0/2px 60px,var(--g) 100% 0/60px 2px,var(--g) 100% 0/2px 60px,var(--g) 0 100%/60px 2px,var(--g) 0 100%/2px 60px,var(--g) 100% 100%/60px 2px,var(--g) 100% 100%/2px 60px;background-repeat:no-repeat', [{scale: 1.15, opacity: 0}, {scale: 1, opacity: 1, offset: .3}, {opacity: 0}], 1400);
    }
    // دستِ اصلی همونی می‌مونه که قبلاً بود
    if (wrist) all.sort((a, b) => Math.hypot(a[0].x - wrist.x, a[0].y - wrist.y) - Math.hypot(b[0].x - wrist.x, b[0].y - wrist.y));
    const [p, q] = all; wrist = p[0]; cur.hidden = false;
    const ratio = dist(p, 4, 8) / dist(p, 0, 9);

    const seen = pinch ? 'point' : readPose(p);
    frames = seen === cand ? frames + 1 : 1; cand = seen;
    notTwo = seen === 'two' ? 0 : notTwo + 1;
    if (pose === 'two' ? notTwo >= 6 : frames >= (seen === 'two' ? 3 : 4) && pose !== seen) { pose = seen; since = now; trail = [] }

    // نشانگر فقط وقتی حرکت می‌کنه که انگشت اشاره واقعاً بازه؛ موقع نیشگون و مشت قفل می‌شه
    const pointing = dist(p, 8, 0) > dist(p, 6, 0) * 1.1;
    const tip = [map(1 - p[8].x) * (innerWidth - 1), map(p[8].y) * (innerHeight - 1)];
    const far = Math.hypot(tip[0] - x, tip[1] - y);
    // پرش ناگهانی (خطای تشخیص) تا سه فریم نادیده گرفته می‌شه
    jumps = far > Math.min(innerWidth, innerHeight) * .3 ? jumps + 1 : 0;
    const closing = lastRatio - ratio > .07; lastRatio = ratio;
    if (!pinch && !closing && ratio > .55 && pointing && !['fist', 'two', 'like'].includes(seen) && (!jumps || jumps > 3)) {
      const k = far < 6 ? .08 : Math.min(.65, .2 + far / 400);
      x += (tip[0] - x) * k; y += (tip[1] - y) * k;
    }
    
    // کلیک: یک نیشگون = یک کلیک؛ تا انگشت‌ها کامل باز نشن دوباره کلیک نمی‌شه
    near = ratio < .38 && dist(p, 8, 0) > dist(p, 0, 9) * 1.15 && !['fist', 'two', 'like'].includes(pose) && neutral && now > busy ? near + 1 : 0;
    if (!pinch && ratio > .6) lock = findLock();
    if (!pinch && near >= 2) { pinch = true; armed = true; from = now; cur.classList.add('pinch') }
    else if (pinch && ratio > .52) { pinch = false; cur.classList.remove('pinch') }

    const at = h => [((.5 - h[8].x) * 1.25 + .5) * innerWidth, ((h[8].y - .5) * 1.25 + .5) * innerHeight];
    const [ax, ay] = q ? at(p) : [x, y], [bx, by] = q ? at(q) : [0, 0];
    const closed = h => dist(h, 4, 8) / dist(h, 0, 9) < (zoom ? .6 : .42);
    const zooming = !!q && !orb && closed(p) && closed(q);
    if (!zooming) zoom = null;
    if (pose !== 'two') lift = 0;
    ghost.set(p, ax, ay - lift, pinch || zooming, video.videoWidth, video.videoHeight);
    let pinch2 = false;
    if (q) {
      pinch2 = dist(q, 4, 8) / dist(q, 0, 9) < .35;
      ghost2 ||= particleHand(.6);
      ghost2.set(q, bx, by, pinch2, video.videoWidth, video.videoHeight);
    } else { ghost2?.remove(); ghost2 = null }

    const held = now - since;
    if (pose === 'point' && !pinch && !q && held > 200) neutral = true;
    let label = 'داری نشونه می‌گیری';
    if (drag !== null && (pose !== 'two' || pinch || zooming)) { if (pinch || zooming) drag = null; else release(now) }
    if (pinch) fling = todo = 0;
    if (pose !== 'open') palmUsed = false;
    if (!zooming) { zfx?.remove(); zfx = null }

    if (zooming) {
      armed = false; fling = 0;
      const gap = Math.hypot(p[8].x - q[8].x, p[8].y - q[8].y);
      if (!zoom) {
        const el = document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('img,#page,section,footer');
        if (el) {
          if (el !== zoomed) { unzoom(); const box = el.getBoundingClientRect(); zoomed = el;
            Object.assign(el.style, {transformOrigin: `${innerWidth / 2 - box.left}px ${innerHeight / 2 - box.top}px`, position: 'relative', zIndex: 5}) }
          zoom = {gap, start: parseFloat(el.style.scale) || 1};
        }
      }
      if (zoom) zoomed.style.scale = Math.max(1, Math.min(2.5, zoom.start * gap / zoom.gap));
      label = 'داری بزرگ‌نمایی می‌کنی';
      zfx ||= make('<div id="zfx" class="fx"></div>'); lock = null;
      Object.assign(zfx.style, {left: Math.min(ax, bx) + 'px', top: Math.min(ay, by) + 'px', width: Math.abs(ax - bx) + 'px', height: Math.abs(ay - by) + 'px'});
      zfx.textContent = '×' + (parseFloat(zoomed?.style.scale) || 1).toFixed(1); busy = now + 400; neutral = false; learned('zoom');
    } else if (pinch) {
      zoom = null; label = 'نیشگون';
      // مکث کوتاه تا اگه دست دوم هم نیشگون گرفت، کلیک نشه
      if (armed && (!q || now - from > 250)) { armed = false; clickedAt = now; ghost.burst(x, y); click() }
    } else if (pose === 'two' && !orb) {
      // حالت اسکرول: فقط جابه‌جایی کل دست (مچ) حساب می‌شه، نه تکون انگشت‌ها
      zoom = null; lock = null; busy = now + 350;
      if (drag === null) { drag = 1; enteredAt = now; base = palmY = p[0].y; vel = peak = fling = todo = 0; thrown = false; unzoom(); ghost.burst(x, y) }
      palmY += (p[0].y - palmY) * .4;
      if (now - enteredAt < 350) base = palmY; // نقطه‌ی شروع
      const off = base - palmY, far = Math.abs(off) - .03, level = Math.min(1, Math.max(0, far / .13));
      lift = off * innerHeight;
      if (far > 0) { rate = Math.sign(off) * (2 + level ** 1.4 * innerHeight * .028); rateAt = now; learned('scroll') }
      label = far > 0 ? (off > 0 ? 'پایین ▼ ' : 'بالا ▲ ') + '●'.repeat(Math.ceil(level * 5)) : 'حالت اسکرول: دستت رو بالا یا پایین ببر';
    }
    // حرکت‌های «نگه‌داشتنی»: هرکدوم یک بار اجرا می‌شه تا دست دوباره حالت عوض کنه
    if (!['open', 'like'].includes(pose)) used = false;
    let progress = 0;
    // کف دست تا وقتی تکون می‌خوره حساب نمی‌شه
    if (pose !== 'open') anchor = null;
    else if (!anchor || Math.hypot((p[9].x - anchor.x) * video.videoWidth, (p[9].y - anchor.y) * video.videoHeight) > dist(p, 0, 9) * .15) { anchor = p[9]; anchorAt = now }
    if (['open', 'like'].includes(pose) && !used && !orb && !pinch && !q && neutral && now > busy) {
      const still = pose === 'open' ? now - anchorAt - 250 : held;
      progress = Math.max(0, Math.min(1, still / (pose === 'like' ? 1100 : 850)));
      if (progress) fling = 0;
      label = pose === 'like' ? 'رفتن به عضویت' : progress ? 'منو' : 'برای منو، دستت رو ثابت نگه دار';
      if (progress === 1) {
        used = true; neutral = false; busy = now + 600; lock = null; progress = 0; ghost.burst(x, y);
        if (pose === 'like') {
          clickedAt = 0; go(5); tone(520, 1560, .5, 'triangle'); learned('like');
          for (let i = 0; i < 24; i++) { const an = i / 24 * 6.28; fx(`left:${x}px;top:${y}px;width:22px;height:22px;background:hsl(${i * 15} 100% 75%);clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%)`, [{translate: '0 0', scale: 1.4}, {translate: `${Math.cos(an) * (90 + i % 3 * 60)}px ${Math.sin(an) * (90 + i % 3 * 60)}px`, scale: 0, rotate: '270deg'}], 900) }
        }
        else { openMenu(); learned('menu') }
      }
    }
    hold(progress);
    light(zfx ? 'zoom' : pinch ? 'click' : drag !== null ? 'scroll' : orb || pose === 'open' ? 'menu' : pose === 'like' ? 'like' : 'point');
    // راهنمای فاصله
    const span = dist(p, 0, 9) / video.videoHeight;
    if (!progress && !pinch && pose === 'point' && (span < .11 || span > .45)) label = span < .11 ? 'یه کم نزدیک‌تر بیا' : 'یه کم عقب‌تر برو';
    frame();
    setMode(now - clickedAt < 500 ? 'click' : zfx ? 'zoom' : orb ? 'menu' : drag !== null ? 'scroll' : pose === 'like' ? 'like' : 'aim');
    if (pose === 'point' && held > 900) learned('point');

    const el = target(), hit = lock || clickable(el);
    if (hit !== over) { over?.classList.remove('handover'); hit?.classList.add('handover'); over = hit }
    el?.dispatchEvent(new PointerEvent('pointermove', {bubbles: true, clientX: x, clientY: y, pointerType: 'mouse'}));
    if (now - clickedAt < 800) label = 'کلیک شد';
    else if (hit && !pinch && pose === 'point') label = 'نیشگون بزن تا کلیک بشه';
    if (now > cool - 500 || !['بخش بعدی', 'بخش قبلی'].includes(act.textContent)) say(label);
  }

  try {
    stream = await navigator.mediaDevices.getUserMedia({video: {facingMode: 'user', width: 640, height: 480}});
    if (!alive) return stream.getTracks().forEach(t => t.stop());
    video.srcObject = stream; await video.play();
    msg.textContent = 'در حال بارگیری تشخیص دست…'; say('در حال بارگیری…'); home();
    if (!window.Hands) await new Promise((ok, no) => document.head.append(Object.assign(document.createElement('script'), {src: CDN + 'hands.js', crossOrigin: 'anonymous', onload: ok, onerror: no})));
    if (!alive) return;
    hands = new Hands({locateFile: f => CDN + f});
    hands.setOptions({maxNumHands: 2, modelComplexity: innerWidth < 700 ? 0 : 1, minDetectionConfidence: .7, minTrackingConfidence: .6});
    hands.onResults(onResults);
    await hands.initialize();
    if (!alive) return;
    msg.textContent = help; say('دستت رو جلوی دوربین بیار'); home();
    let trained; try { trained = localStorage.getItem('uiaic-trained5') } catch (e) {}
    if (!trained) { train(); try { localStorage.setItem('uiaic-trained5', '1') } catch (e) {} }
    const loop = async () => {
      if (!alive) return;
      try { await hands.send({image: video}) } catch (e) { say('متوقف شد'); cam.classList.add('open'); ghost.set(null); msg.textContent = 'تشخیص دست متوقف شد. صفحه رو دوباره باز کن.'; return }
      raf = requestAnimationFrame(loop);
    };
    loop();
  } catch (e) {
    if (!alive) return;
    stream?.getTracks().forEach(t => t.stop());
    say('نشد'); cam.classList.add('open'); ghost.remove();
    msg.textContent = stream ? 'تشخیص دست بارگیری نشد. اینترنت رو چک کن.' : 'به دوربین دسترسی ندارم. اجازه‌ی دوربین رو توی مرورگر بده.';
  }
}
addEventListener('keydown', e => { if (e.key === 'Escape') stop?.() });
})();
