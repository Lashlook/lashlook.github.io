// Анимации сайта: вход «веко», заголовки, работы веером, сертификат. Играют у всех, настройку телефона «уменьшить движение» не слушают (см. calm).
(() => {
  const $ = i => document.getElementById(i), all = (q, r = document) => [...r.querySelectorAll(q)], calm = false /* играем у всех, даже при «Уменьшение движения»: решение Алекса 28.12.2026. Вернуть уважение к настройке: matchMedia('(prefers-reduced-motion' + ': reduce)').matches */, KK = document.documentElement.lang === 'kk' || location.pathname.includes('/kk/');
  const wrapTry = f => { try { f() } catch (e) { setTimeout(() => { throw e }) } };
  if (!('IntersectionObserver' in window)) { const l = $('lg'); if (l) l.hidden = true; return }
  const alive = f => { if (!calm) wrapTry(f) }; // всё, что движется само; карточка с ресницами остаётся и при «уменьшить движение»: ею управляет палец
  const frames = []; let fr = 0; const onScroll = () => { if (!fr) fr = requestAnimationFrame(() => { fr = 0; for (const f of frames) f() }) }; addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

  // ---------- заголовки: слова выезжают из-за края строки ----------
  function split(el) { let n = 0; for (const t of [...el.childNodes]) { if (t.nodeType === 1 && t.matches('em')) { n = splitIn(t, n); continue } if (t.nodeType === 3) n = wrap(t, n) } return n }
  function splitIn(el, n) { for (const t of [...el.childNodes]) if (t.nodeType === 3) n = wrap(t, n); return n }
  function wrap(t, n) { const f = document.createDocumentFragment(); for (const w of t.data.split(/([ \n\t]+)/)) { if (!w) continue; if (/^\s+$/.test(w)) { f.append(' '); continue } const a = document.createElement('span'), b = document.createElement('span'); a.className = 'pwd w0'; b.style.setProperty('--n', n++); b.textContent = w; a.append(b); f.append(a) } t.replaceWith(f); return n }
  const show = el => { const W = all('.pwd.w0', el); W.forEach(w => w.classList.remove('w0')); setTimeout(() => { W.forEach(w => w.replaceWith(w.textContent)); el.normalize() }, 1250 + W.length * 55) }; // доехали — снова обычный текст: экранный диктор читает фразу, а не по слову
  alive(() => { const h1 = document.querySelector('.hero h1'); if (h1 && window.__ol) { split(h1); window.__ol.then(() => show(h1)) } });
  alive(() => { const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.remove('ln'); show(e.target) }), { rootMargin: '0px 0px -14% 0px' });
    for (const h of all('.sec-head, .gp-text')) { const t = h.querySelector('h2'); if (!t || h.closest('#form') || h.getBoundingClientRect().top < innerHeight) continue; split(t); h.classList.add('ln'); io.observe(h) } });  // заголовки формы записи — обычный текст без пословного выезда: форма бывает внизу, где живой глаз грузится и будит анимацию с задержкой

  // ---------- работы веером, как пучок ресниц: раскрываются из одной точки, крутятся пальцем вбок, прокрутку вниз не держат ----------
  let fan = null;
  wrapTry(() => { const box = $('worksBox'); if (!box) return; const mq = matchMedia('(min-width:760px)'), mod = (a, n) => ((a % n) + n) % n, soft = t => t <= 0 ? 0 : 1 - (1 + 3.6 * t) * Math.exp(-3.6 * t); let W = [], N = 0, x = 0, tx = 0, vel = 0, spring = false, spread = calm ? 1 : 0, open0 = 0, tilt = 0, tiltTo = 0, lean = '', fly = null, raf = 0, last = 0, drag = false, geo = null;
    const near = o => mod(o + N / 2, N) - N / 2; // ближайший путь по кругу
    // дуга с ресничками под веером: маленький холст, чтобы страница не перерисовывалась
    const lid = document.createElement('canvas'), pen = lid.getContext('2d'); lid.className = 'fan-l'; lid.setAttribute('aria-hidden', 'true'); box.after(lid); let S = [], pink = '#FF2E88', drawn = '';
    function arm() { const move = !!fly; sync(); stop(); W = all('.wk', box); N = W.length; S = []; if (!N) return; if (N > 4) W.splice(N >> 1, 0, W.pop()); if (!isFinite(x + tx)) x = tx = 0; box.classList.add('fan'); S = W.map(t => { let k = t.querySelector('.sh'); if (!k) { k = document.createElement('i'); k.className = 'sh'; t.append(k) } return { t, k } }); if (!free) box.classList.add('wait'); if (soon) load(); size(); draw(); if (move) start() }
    // фото веера — заранее, но только когда до него осталось полтора экрана: при входе на сайт лишнего не качаем
    // на слабой сети то, на что смотрят, не ждёт спрятанных: сперва среднее фото (не дольше 4 с), потом соседние, потом остальные. Пока держим (wait), боковые не показаны, и браузер их не качает
    let soon = false, free = false; const eager = l => Promise.all([...new Set(l)].filter(Boolean).map(m => { m.loading = 'eager'; return m.decode ? m.decode().catch(() => {}) : 0 })), pics = () => W.map(t => t.querySelector('img')), all9 = () => { free = true; box.classList.remove('wait'); return eager(pics()) };
    const load = () => { soon = true; const M = pics(), at = i => M[mod(Math.round(x) + i, N)]; if (free || M.every(m => !m || m.complete && m.naturalWidth)) return all9(); return Promise.race([eager([at(0)]), new Promise(k => setTimeout(k, 4000))]).then(() => { if (free) return; return Promise.race([eager([at(1), at(-1)]), new Promise(k => setTimeout(k, 2500))]) }).then(all9) };
    function size() { const c = W[0]; if (!c) return; const h = c.offsetHeight, w = c.offsetWidth, pc = mq.matches, g = { R: h * (pc ? 3.1 : 2.45), step: pc ? 15.5 : 13.5, gap: pc ? .4 : 3.3, k: pc ? .022 : .045, w, h: box.offsetHeight }; box.style.setProperty('--R', g.R.toFixed(0) + 'px');
      // дальше этого фото уже за краем экрана — не показываем совсем; край затухания, чтобы на обороте круга ничего не мигало
      g.end = Math.min(3.1, N / 2); g.fade = N > 6 ? .7 : g.end * .2; g.far = g.end; for (let o = 1; o < g.end; o += .05) { const q = (o * g.step + g.gap) * Math.PI / 180; if ((Math.sin(q) * (g.R - h / 2) - w / 2 * Math.cos(q) - h / 2 * Math.sin(q)) * (1 - g.k * Math.min(o, 3)) > box.offsetWidth / 2 + 24) { g.far = o; break } }
      const d = Math.min(3, devicePixelRatio || 1); lid.width = 200 * d; lid.height = 46 * d; pen.setTransform(d, 0, 0, d, 0, 0); pen.lineCap = 'round'; pink = getComputedStyle(box).getPropertyValue('--pink').trim() || pink; drawn = ''; geo = g }
    const put = (c, p) => { const st = c.t.style; if (c.tr !== p.tr) st.transform = c.tr = p.tr; if (c.op !== p.op) st.opacity = c.op = p.op; if (c.s !== p.k) c.k.style.opacity = c.s = p.k };
    // поза карточки: поворот, прозрачность, затемнение
    const pose = (i, X, T, all) => { const o = near(i - X), a = Math.abs(o), sp = T >= OPEN ? all : soft(T - a * .07); return { a, tr: `rotate(${((o * geo.step + geo.gap * Math.tanh(2.2 * o)) * sp + (1 - sp) * (i % 3 - 1) * 1.6).toFixed(3)}deg) scale(${(1 - geo.k * Math.min(a, 3) * sp).toFixed(4)})`, op: clamp((geo.end - a) / geo.fade).toFixed(3), k: (Math.min(a, 2.4) * .26 * all).toFixed(3) } };
    // один кадр: что не изменилось, не трогаем; пока веер докручивает видеопроцессор (fly), здесь только порядок карточек и реснички
    function draw() { if (!geo) return; const X = x, T = open0 ? now() - open0 : OPEN, tl = tilt ? `rotate(${(-tilt * (geo.step + geo.gap)).toFixed(2)}deg)` : ''; if (tl !== lean) box.style.transform = lean = tl; // наклон за прокруткой — один на весь веер, а не на каждую карточку
      S.forEach((c, i) => { const a = Math.abs(near(i - X)), st = c.t.style, z = 100 - Math.round(a * 10), on = a < .5; if (c.on !== on) c.t.classList.toggle('on', c.on = on); if (c.z !== z) st.zIndex = c.z = z; if (fly) return; const hid = a >= geo.far && spread > .98; if (c.hid !== hid) st.pointerEvents = (c.hid = hid) ? 'none' : ''; if (!hid || c.op !== '0.000') put(c, pose(i, X, T, spread)) });
      const key = x.toFixed(3) + '|' + spread.toFixed(3); if (key === drawn) return; drawn = key; pen.clearRect(0, 0, 200, 46); pen.strokeStyle = 'rgba(255,255,255,.3)'; pen.lineWidth = 1.2; pen.beginPath(); pen.moveTo(22, 40); pen.quadraticCurveTo(100, 22, 178, 40); pen.stroke(); pen.lineWidth = 1.7;
      for (let i = 0; i < N; i++) { const v = N > 1 ? i / (N - 1) : .5, w = Math.max(0, 1 - Math.abs(near(i - x))), px = 22 + 156 * v, py = 40 - 36 * v * (1 - v), l = (9 + 13 * w) * spread, an = (v * 2 - 1) * .85; pen.strokeStyle = w > .5 ? pink : 'rgba(255,255,255,.42)'; pen.beginPath(); pen.moveTo(px, py); pen.quadraticCurveTo(px + Math.sin(an * .5) * l * .5, py - l * .55, px + Math.sin(an) * l, py - Math.cos(an) * l); pen.stroke() } }
    function tick(ms) { const now = ms / 1000, dt = Math.min(.05, now - last || .016); last = now; let on = false;
      // отпустили — пружина без рывка: стартует с той скоростью, с какой шёл палец, и мягко встаёт на место
      if (fly) { sync(); on = true }
      else if (spring) { const d = x - tx, e = Math.exp(-K * dt), q = vel + K * d; x = tx + (d + q * dt) * e; vel = (vel - K * q * dt) * e; if (Math.abs(x - tx) < 4e-4 && Math.abs(vel) < 4e-3) { x = tx = mod(tx, N); vel = 0; spring = false } on = true }
      else if (drag || Math.abs(tx - x) > 1e-4) { const p = x; x += (tx - x) * (1 - Math.exp(-dt * 26)); vel = vel * .7 + (x - p) / dt * .3; on = true }
      if (Math.abs(tiltTo - tilt) > 2e-3) { tilt += (tiltTo - tilt) * (1 - Math.exp(-dt * 7)); on = true } else tilt = tiltTo;
      if (open0 && !fly) { const t = now - open0; spread = soft(t); if (t > OPEN) { spread = 1; open0 = 0 } on = true } draw(); raf = on || drag ? requestAnimationFrame(tick) : 0 }
    const go = () => { if (!raf) { last = performance.now() / 1000; raf = requestAnimationFrame(tick) } }, now = () => performance.now() / 1000;
    // отпустили палец или веер раскрывается: весь путь известен заранее, поэтому он считается один раз и отдаётся видеопроцессору — кадры не зависят от того, чем занята страница
    const K = 6.4, OPEN = 2.6, clock = () => document.timeline?.currentTime, gpu = () => !!S[0]?.t.animate && clock() != null;
    // где веер через s секунд после запуска: положение, скорость, раскрытие
    const at = (f, s) => { const e = Math.exp(-K * s), T = f.T == null ? OPEN : f.T + s; return { x: f.to + (f.d + f.q * s) * e, v: (f.q - K * (f.d + f.q * s)) * e, T, sp: T >= OPEN ? 1 : soft(T) } };
    function sync() { if (!fly) return; const f = fly, s = Math.max(0, (clock() - f.t0) / 1000), p = at(f, Math.min(s, f.D)); x = p.x; vel = p.v; spread = p.sp; if (open0 && p.T >= OPEN) open0 = 0; if (s >= f.D) { stop(); x = tx = mod(tx, N); vel = 0 } }
    function stop() { if (!fly) return; const f = fly; fly = null; for (const a of f.an) a.cancel() }
    function launch() { const f = { to: tx, d: x - tx, t0: clock(), T: open0 ? now() - open0 : null, an: [] }; f.q = vel + K * f.d; let D = f.T == null ? .25 : Math.max(.25, OPEN - f.T); while (D < 4) { const p = at(f, D); if (Math.abs(p.x - tx) < 8e-4 && Math.abs(p.v) < 8e-3) break; D += .05 } f.D = D;
      const Q = []; for (let s = 0; s < D; s += s < .55 ? 1 / 30 : 1 / 14) Q.push(s); Q.push(D); const X = Q.map(s => at(f, s)); fly = f;
      S.forEach((c, i) => { const P = X.map(p => pose(i, p.x, p.T, p.sp)), last = P[P.length - 1], off = P.every(p => p.a >= geo.far && p.op !== '1.000'); if (c.hid !== off) c.t.style.pointerEvents = (c.hid = off) ? 'none' : ''; put(c, last); if (off) return;
        const go = (el, k) => { if (P.every(p => p[k] === last[k])) return; const a = el.animate(k === 'tr' ? P.map((p, n) => ({ offset: Q[n] / D, transform: p.tr })) : P.map((p, n) => ({ offset: Q[n] / D, opacity: p[k] })).filter((p, n) => !(n % 3) || n === P.length - 1), { duration: D * 1000, easing: 'linear' }); a.startTime = f.t0; f.an.push(a) }; go(c.t, 'tr'); go(c.t, 'op'); go(c.k, 'k') }) }
    const start = () => { if (gpu()) { spring = false; launch() } else spring = true; go() }, to = t => { all9(); sync(); stop(); reveal(); tx = Math.round(t); start() };
    const reveal = () => { if (!spread && !open0) open0 = now() }; // тронули раньше, чем веер раскрылся, — раскрывается под рукой, без скачка
    // айфон и при touch-action: pan-y везёт страницу за пальцем, который ведёт чуть наискось. Поэтому направление решаем сами по первым 5 точкам и до конца касания не меняем: вбок — страница стоит, вниз — веер стоит
    let side = 0, sx = 0, sy = 0; box.addEventListener('touchstart', e => { side = e.touches.length > 1 || big() ? -1 : 0; sx = e.touches[0].clientX; sy = e.touches[0].clientY }, { passive: true });
    box.addEventListener('touchmove', e => { if (!side) { const dx = Math.abs(e.touches[0].clientX - sx), dy = Math.abs(e.touches[0].clientY - sy); if (dx * dx + dy * dy < 25) return; side = dx >= dy ? 1 : -1 } if (side > 0 && e.cancelable) e.preventDefault() }, { passive: false });
    let id = null, x0 = 0, y0 = 0, p0 = 0, lx = 0, lt = 0, v = 0, moved = 0; const px = () => geo.R * Math.sin(geo.step * Math.PI / 180);
    box.addEventListener('pointerdown', e => { if (e.button > 0 || !e.isPrimary) return; if (id !== null) up({ pointerId: id, timeStamp: e.timeStamp }); id = e.pointerId; side = 0; x0 = lx = e.clientX; y0 = e.clientY; lt = e.timeStamp; v = 0; moved = 0 });
    box.addEventListener('pointermove', e => { if (e.pointerId !== id) return; if (e.pointerType === 'mouse' && !e.buttons) return up(e); const dx = e.clientX - x0, dy = e.clientY - y0; if (!drag) { if (big() || side < 0 || Math.abs(dx) < 7 || !side && Math.abs(dx) < Math.abs(dy)) return; drag = true; all9(); spring = false; sync(); stop(); reveal(); tx = p0 = x; vel = 0; x0 = e.clientX; box.classList.add('drag'); try { box.setPointerCapture(id) } catch { } return }
      const dt = Math.max(1, e.timeStamp - lt); v = v * .6 + (e.clientX - lx) / dt * .4; lx = e.clientX; lt = e.timeStamp; moved = Math.max(moved, Math.abs(dx)); tx = p0 - (e.clientX - x0) / px(); go() });
    const up = e => { if (e.pointerId !== id) return; id = null; if (!drag) return; drag = false; setTimeout(() => { moved = 0 }, 80); box.classList.remove('drag'); if (e.timeStamp - lt > 90) v = 0; vel = clamp(-v * 1000 / px(), -9, 9); const fling = clamp(-v * 240 / px(), -3.4, 3.4); let t = Math.round(tx + fling); if (t === Math.round(p0) && Math.abs(tx - p0) > .2) t += Math.sign(tx - p0); to(t) };
    addEventListener('pointerup', up); addEventListener('pointercancel', up); box.addEventListener('dragstart', e => e.preventDefault());
    // нажали на фото сбоку — оно выезжает в середину; на среднее — открывается крупно
    box.addEventListener('click', e => { if (moved > 8) { e.stopPropagation(); e.preventDefault(); moved = 0; return } const t = e.target.closest('.wk'); if (!t) return; const o = near(W.indexOf(t) - x); if (Math.abs(o) > .5) { e.stopPropagation(); e.preventDefault(); to(x + o) } }, true);
    box.addEventListener('focusin', e => { const i = W.indexOf(e.target.closest('.wk')); if (i >= 0 && e.target.matches(':focus-visible')) to(x + near(i - x)) });
    box.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d || !N) return; e.preventDefault(); W[mod(Math.round(tx) + d, N)].focus({ preventScroll: true }) });
    let wx = 0, wt = 0; box.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); if (now() - wt > .25) wx = 0; wt = now(); if ((spring || fly) && Math.abs(tx - x) > .3) return; wx += e.deltaX; if (Math.abs(wx) > 40) { to(Math.round(x) + Math.sign(wx)); wx = 0 } }, { passive: false });
    { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); load() } }, { rootMargin: '1200px 0px' }); io.observe(box) }
    // страницу увеличили двумя пальцами — палец по вееру двигает страницу, а не листает фото
    const big = () => (window.visualViewport?.scale || 1) > 1.05; window.visualViewport?.addEventListener('resize', () => box.classList.toggle('zoomed', big()));
    arm(); new MutationObserver(arm).observe(box, { childList: true }); new ResizeObserver(() => { size(); draw() }).observe(box);
    if (!calm) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); Promise.race([load(), new Promise(k => setTimeout(k, 1500))]).then(() => { if (spread || open0) return; reveal(); start() }) } }, { threshold: .5 }); io.observe(box);
      frames.push(() => { if (!geo) return; const y = lid.getBoundingClientRect().top - geo.h / 2; if (y < -geo.h || y > innerHeight + geo.h) return; tiltTo = clamp((y - innerHeight / 2) / innerHeight, -1, 1) * .42; go() }) }
    fan = { to, jump: t => { const i = W.indexOf(t); if (i < 0) return; stop(); spring = false; vel = 0; x = tx = i; draw() }, get info() { return { x: +x.toFixed(3), n: N, spread: +spread.toFixed(2), cur: mod(Math.round(x), N), gpu: !!fly } } }; window.fan = fan });

  // ---------- фото вырастает из своей плитки и возвращается в неё ----------
  alive(() => { const box = $('worksBox'); if (!box) return;
    const lb = $('lb'), img = $('lbImg'); if (!lb || !img || !lb.animate) return; let last = null, cur = null; const tile = () => { const f = img.src.split('/').pop().replace('.webp', ''); return all('.wk img', box).find(i => i.src.includes('/' + f + '-t.')) };
    const seen = r => r.bottom > 0 && r.top < innerHeight && r.width > 0;
    box.addEventListener('click', e => { const t = e.target.closest('.wk'); if (!t) return; const T = t.getBoundingClientRect(); lb.classList.add('mv'); lb.animate([{ background: 'rgba(6,5,7,0)' }, {}], { duration: 420, easing: 'ease' }); img.style.opacity = 0;
      const go = () => { img.style.opacity = ''; const F = img.getBoundingClientRect(); if (lb.hidden || !F.width) return; const s = Math.max(T.width / F.width, T.height / F.height), x = Math.max(0, (F.width - T.width / s) / 2), y = Math.max(0, (F.height - T.height / s) / 2);
        cur = img.animate([{ transform: `translate(${T.left + T.width / 2 - F.left - F.width / 2}px,${T.top + T.height / 2 - F.top - F.height / 2}px) scale(${s})`, clipPath: `inset(${y}px ${x}px round ${16 / s}px)` }, { transform: 'none', clipPath: 'inset(0px 0px round 18px)' }], { duration: 760, easing: 'cubic-bezier(.16,1,.3,1)' }) };
      let done = false; const once = () => { if (!done) { done = true; go() } }; (img.decode ? img.decode() : Promise.resolve()).then(once, once); setTimeout(once, 900) });
    const keep = () => { last = lb.hidden ? null : { r: img.getBoundingClientRect(), s: img.currentSrc || img.src } };
    lb.addEventListener('click', keep, true); addEventListener('keydown', keep, true); addEventListener('popstate', keep, true); addEventListener('touchstart', keep, { capture: true, passive: true });
    new MutationObserver(() => { if (!lb.hidden) return; lb.classList.remove('mv'); img.style.opacity = ''; const L = last, t = tile(); last = null; if (t && fan) fan.jump(t.closest('.wk')); if (!L || !t || !L.r.width) return; const T = t.getBoundingClientRect(); if (!seen(T)) return; const g = document.createElement('img'); g.className = 'lb-gh'; g.src = L.s; g.alt = ''; document.body.append(g);
      const k = r => ({ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); t.style.visibility = 'hidden'; g.animate([k(L.r), k(T)], { duration: 520, easing: 'cubic-bezier(.3,0,.1,1)', fill: 'forwards' }).finished.finally(() => { t.style.visibility = ''; g.remove() }) }).observe(lb, { attributes: true, attributeFilter: ['hidden'] }) });

  // ---------- что за экраном — спит: бесконечные анимации (гирлянда, ёлка, искры, сертификат) не отнимают кадры у того, на что смотрят ----------
  wrapTry(() => { const seen = new WeakSet(), io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('zz', !e.isIntersecting))), add = () => all('.hero, .garland, .xm-balls, .xm, .gp-card, .ny-card, section.block, footer').forEach(e => { if (!seen.has(e)) { seen.add(e); io.observe(e) } }); add(); new MutationObserver(add).observe(document.body, { childList: true }) });

  // ---------- сертификат поворачивается, пока подъезжает; подпись внизу зажигается ----------
  alive(() => { const c = document.querySelector('.gp-card'); if (c) frames.push(() => { const r = c.getBoundingClientRect(); if (r.top > innerHeight * 1.3 || r.bottom < -200) return; c.style.setProperty('--cr', Math.pow(clamp((r.top + r.height / 2 - innerHeight * .52) / (innerHeight * .55)), 1.4).toFixed(4)) });
    const s = document.querySelector('footer .sig'); if (s) { s.classList.add('s0'); const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); s.classList.remove('s0'); s.classList.add('s1') } }, { threshold: .7 }); io.observe(s) } });

  onScroll();
})();
