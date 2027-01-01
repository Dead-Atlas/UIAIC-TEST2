// نشانگر ستاره‌ای و اسلایدبار اختصاصی
(() => {
const star = 'polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%)';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.head.append(Object.assign(document.createElement('style'), {textContent: `
html{scrollbar-width:none}html::-webkit-scrollbar{display:none}
html.mouse,html.mouse *{cursor:none!important}
html.mouse :is(input,textarea){cursor:text!important}
#mstar,#mring,.mwave{position:fixed;left:0;top:0;pointer-events:none;z-index:200}
#mstar{width:16px;height:16px;margin:-8px;background:radial-gradient(#fff 30%,#c3b2f5 60%,#8b74c9);clip-path:${star};transition:scale .2s}
#mring{box-sizing:border-box;border:1.5px solid #c3b2f5;box-shadow:0 0 14px #8b74c988,inset 0 0 10px #8b74c955;transition:background .25s}
.over #mring{background:#8b74c933}.over #mstar{scale:1.3}.down #mstar{scale:.7}
#mtrail{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:199}
.mwave{width:44px;height:44px;margin:-22px;border:2px solid #c3b2f5;border-radius:50%}
.typing #mstar,.typing #mring,.typing #mtrail{opacity:0}
@media(pointer:coarse),(max-width:899px){#sbar{display:none!important}html{scrollbar-width:thin}html::-webkit-scrollbar{display:block;width:4px}}
#sbar{position:fixed;right:4px;top:16vh;height:68vh;width:22px;z-index:90;touch-action:none;cursor:pointer}
html.intro #sbar{display:none}
#sbar::before{content:'';position:absolute;left:10px;top:0;bottom:0;width:2px;background:linear-gradient(#0000,#8b74c955 10% 90%,#0000)}
#sfill{position:absolute;left:10px;top:0;width:2px;background:linear-gradient(#0000,#c3b2f5);box-shadow:0 0 10px 1px #8b74c9}
#sthumb{position:absolute;left:11px;width:24px;height:24px;margin:-12px;background:radial-gradient(#fff 22%,#c3b2f5 50%,#8b74c9);clip-path:${star};transition:scale .2s}
#sbar:hover #sthumb,#sbar.drag #sthumb{scale:1.4}
.smark{position:absolute;left:8px;width:6px;height:6px;margin-top:-3px;rotate:45deg;background:#0b0813;border:1px solid #c3b2f5}
.smark span{position:absolute;right:14px;top:50%;translate:0 -50%;rotate:-45deg;white-space:nowrap;font-size:12px;padding:1px 10px;border-radius:99px;background:#140f24ee;border:1px solid #8b74c977;opacity:0;pointer-events:none;transition:opacity .2s}
#sbar:hover .smark span,#sbar.drag .smark span{opacity:1}
`}));
const el = (id, parent = document.body) => parent.appendChild(Object.assign(document.createElement('div'), {id}));
const root = document.documentElement, bar = el('sbar'), fill = el('sfill', bar), thumb = el('sthumb', bar);
bar.setAttribute('aria-hidden', 'true');
const max = () => Math.max(1, root.scrollHeight - innerHeight);
const update = () => { const k = Math.min(1, scrollY / max()) * 100 + '%'; fill.style.height = thumb.style.top = k; thumb.style.rotate = scrollY / 4 + 'deg' };
const marks = [['#page','اول صفحه'],['#areas','فعالیت‌ها'],['#team','اعضا'],['#events','رویدادها'],['#faq','سؤال‌ها'],['#join','عضویت']]
  .map(([q, name]) => { const s = document.querySelector(q); if (!s) return; const m = el('', bar); m.className = 'smark'; m.innerHTML = `<span>${name}</span>`; return [s, m] }).filter(Boolean);
const layout = () => { for (const [s, m] of marks) m.style.top = Math.min(1, (s.getBoundingClientRect().top + scrollY) / max()) * 100 + '%'; update() };
new ResizeObserver(layout).observe(document.body); addEventListener('resize', layout); addEventListener('scroll', update, {passive: true});
const seek = e => { const r = bar.getBoundingClientRect(); scrollTo({top: (e.clientY - r.top) / r.height * max(), behavior: 'instant'}) };
bar.onpointerdown = e => {
  const m = marks.find(([, m]) => m === e.target || m.contains(e.target));
  if (m) return m[0].scrollIntoView({behavior: 'smooth'});
  bar.setPointerCapture(e.pointerId); bar.classList.add('drag'); seek(e);
};
bar.onpointermove = e => { if (bar.classList.contains('drag')) seek(e) };
bar.onpointerup = bar.onpointercancel = () => bar.classList.remove('drag');

if (!matchMedia('(pointer:fine)').matches) return;
const ring = el('mring'), head = el('mstar'), cv = document.body.appendChild(Object.assign(document.createElement('canvas'), {id: 'mtrail'})), g = cv.getContext('2d');
let x = -99, y = -99, rx = x, ry = y, w = 34, h = 34, hit = null, down = false, spin = 0, trail = [];
const size = () => { const d = devicePixelRatio || 1; cv.width = innerWidth * d; cv.height = innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0) };
size(); addEventListener('resize', size);
const show = on => { root.classList.toggle('mouse', on); ring.hidden = head.hidden = cv.hidden = !on; if (!on) trail = [] };
show(false);
// حلقه دور دکمه‌های کوچیک قالب می‌شه
const pick = t => { const e = t?.closest?.('a,button,summary'); if (!e) return null; const r = e.getBoundingClientRect(); return r.width < 360 && r.height < 110 ? e : null };
addEventListener('pointermove', e => {
  // حرکت‌های ساختگیِ حالت دست حساب نمی‌شن
  if (!e.isTrusted || e.pointerType !== 'mouse') return;
  x = e.clientX; y = e.clientY; if (head.hidden) { rx = x; ry = y; show(true) }
  hit = pick(e.target);
  root.classList.toggle('over', !!e.target.closest?.('a,button,summary,#sbar'));
  root.classList.toggle('typing', !!e.target.closest?.('input,textarea'));
}, {passive: true});
addEventListener('scroll', () => { if (!head.hidden) hit = pick(document.elementFromPoint(x, y)) }, {passive: true});
addEventListener('pointerdown', e => {
  if (!e.isTrusted || e.pointerType !== 'mouse') return;
  down = true; root.classList.add('down'); if (calm) return;
  const d = document.body.appendChild(document.createElement('i')); d.className = 'mwave'; d.style.translate = `${e.clientX}px ${e.clientY}px`;
  d.animate([{scale: .2, opacity: 1}, {scale: 2.4, opacity: 0}], {duration: 450, easing: 'ease-out'}).onfinish = () => d.remove();
});
addEventListener('pointerup', () => { down = false; root.classList.remove('down') });
document.addEventListener('pointerleave', () => show(false));
(function follow() {
  const r = hit?.isConnected ? hit.getBoundingClientRect() : null;
  const base = down ? 24 : root.classList.contains('over') ? 50 : 34, ease = calm ? 1 : .22;
  const vx = ((r ? r.left + r.width / 2 : x) - rx) * ease, vy = ((r ? r.top + r.height / 2 : y) - ry) * ease;
  rx += vx; ry += vy;
  w += ((r ? r.width + 12 : base) - w) * .25; h += ((r ? r.height + 12 : base) - h) * .25;
  const v = Math.hypot(vx, vy), s = r || calm ? 0 : Math.min(.5, v / 50);
  Object.assign(ring.style, {width: w + 'px', height: h + 'px', borderRadius: r ? (parseFloat(getComputedStyle(hit).borderRadius) || 8) + 6 + 'px' : '50%',
    transform: `translate(${rx - w / 2}px,${ry - h / 2}px) rotate(${r ? 0 : Math.atan2(vy, vx)}rad) scale(${1 + s},${1 - s * .6})`});
  head.style.translate = `${x}px ${y}px`;
  if (!calm) {
    head.style.rotate = (spin += v * 2) + 'deg';
    trail.push([x, y]); if (trail.length > 12) trail.shift();
    g.clearRect(0, 0, innerWidth, innerHeight); g.lineCap = 'round';
    for (let i = 1; i < trail.length; i++) { const k = i / trail.length; g.strokeStyle = `rgba(195,178,245,${k * .55})`; g.lineWidth = k * 7;
      g.beginPath(); g.moveTo(...trail[i - 1]); g.lineTo(...trail[i]); g.stroke() }
  }
  requestAnimationFrame(follow);
})();
})();
