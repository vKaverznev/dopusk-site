/* Допуск · вариант A «Эталон» */
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const G = window.gsap || null;
  const ST = window.ScrollTrigger || null;
  const MM = 96 / 25.4;
  const nb = ' ';
  const fmt = (n, d = 1) => {
    const [i, f] = Math.abs(n).toFixed(d).split('.');
    return (n < 0 ? '−' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, nb) + (f ? ',' + f : '');
  };
  const el = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };

  document.documentElement.classList.add('js');

  /* ── Ночной режим ─────────────────────────────── */
  {
    const root = document.documentElement, btn = $('#thm'), lbl = $('#thm-l');
    const meta = $('meta[name=theme-color]');
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const sync = () => {
      const dark = root.dataset.theme === 'dark';
      btn.setAttribute('aria-pressed', String(dark));
      btn.setAttribute('aria-label', dark ? 'Дневной режим' : 'Ночной режим');
      lbl.textContent = dark ? 'День' : 'Ночь';
      if (meta) meta.content = dark ? '#08090A' : '#E4E3DD';
    };
    const apply = (t) => { root.dataset.theme = t; sync(); };
    sync();
    btn.addEventListener('click', (e) => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('dopusk-theme', next); } catch (_) {}
      if (reduce || !document.startViewTransition) return apply(next);
      const r = btn.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      document.startViewTransition(() => apply(next)).ready.then(() => {
        root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] },
          { duration: 700, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' });
      }).catch(() => {});
    });
    mq.addEventListener('change', (e) => {
      let saved = null; try { saved = localStorage.getItem('dopusk-theme'); } catch (_) {}
      if (!saved) apply(e.matches ? 'dark' : 'light');
    });
  }

  if (G && ST) {
    G.registerPlugin(ST);
    if (window.DrawSVGPlugin) G.registerPlugin(window.DrawSVGPlugin);
  }

  /* ── Плавная прокрутка ─────────────────────────────── */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true });
    if (G && ST) {
      lenis.on('scroll', ST.update);
      G.ticker.add((t) => lenis.raf(t * 1000));
      G.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  const go = (id) => {
    const t = id === 'top' ? 0 : document.getElementById(id);
    if (t === null) return;
    if (lenis) lenis.scrollTo(t, { offset: -88, duration: 1.3 });
    else if (t === 0) scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href').slice(1);
    if (!id || !(id === 'top' || document.getElementById(id))) return;
    e.preventDefault();
    go(id);
    try { history.replaceState(null, '', '#' + id); } catch (_) {}
  }));

  /* ── Шапка ─────────────────────────────── */
  const hdr = $('#hdr');
  const onScroll = () => hdr.classList.toggle('sc', scrollY > 60);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── Слово «ДОПУСК» во всю ширину + живой размер ─────────────────────────────── */
  const word = $('#word'), dim = $('#dim'), dimv = $('#dimv');
  const SLANT = 0.249 * 0.7; // наклон ~14°, высота прописных ~0,7 em
  function fit() {
    const W = word.parentElement.clientWidth;
    word.style.fontSize = '100px';
    const per = word.getBoundingClientRect().width / 100;
    const fs = Math.max(56, Math.min(360, (W - 4) / (per + SLANT + 0.01)));
    word.style.fontSize = fs + 'px';
    const w = per * fs;
    dim.style.width = (w - 0.17 * fs) + 'px';
    dim.style.marginLeft = (0.27 * fs) + 'px';
    dimv.textContent = fmt((w - 0.17 * fs) / MM, 1);
  }
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fit(); ST && ST.refresh(); });
  const roH = new ResizeObserver(() => fit());
  roH.observe(word.parentElement);

  if (G && !reduce) {
    const tl = G.timeline({ defaults: { ease: 'power3.out' } });
    tl.from(word, { clipPath: 'inset(0 100% 0 0)', duration: 1.5, ease: 'power3.inOut' })
      .from('#dim .ext', { scaleY: 0, transformOrigin: 'bottom', duration: 0.5, stagger: 0.08 }, '-=0.5')
      .from('#dim .dl', { scaleX: 0, transformOrigin: 'center', duration: 0.7 }, '-=0.2')
      .from('#dim .dv', { opacity: 0, y: 8, duration: 0.5 }, '-=0.3')
      .from('.hero-copy > *', { opacity: 0, y: 18, duration: 0.8, stagger: 0.1 }, 0.8)
      .from('.hero-fig', { opacity: 0, duration: 1 }, 0.9);
  }

  /* ── Контрольная карта ─────────────────────────────── */
  const chart = $('#chart'), series = $('#series'), ticks = $('#ticks');
  for (let um = 25; um >= -25; um -= 5) {
    const y = 160 - um * 4, major = um % 25 === 0;
    el('line', { x1: 64, y1: y, x2: major ? 76 : 70, y2: y, stroke: '#111', 'stroke-width': 0.8 }, ticks);
  }
  const X0 = 338, STEP = 14, COUNT = 21;
  const Y = (um) => 160 - um * 4;
  const cN = $('#cN'), cOk = $('#cOk'), cBad = $('#cBad');
  let pts = [], total = 0, bad = 0;
  const gauss = () => { let g = 0; for (let i = 0; i < 6; i++) g += Math.random(); return (g - 3) / 0.7071; };
  const sample = () => {
    const r = Math.random();
    if (r < 0.05) return -(26.5 + Math.random() * 3.5);
    if (r < 0.08) return -(4.5 + Math.random() * 3.5);
    return Math.max(-24.2, Math.min(-9.8, -17 + gauss() * 2.6));
  };
  const isBad = (v) => v > -9 || v < -25;
  function renderSeries() {
    series.textContent = '';
    const g = el('g', {}, series);
    const coords = pts.map((v, i) => [X0 + i * STEP, Y(v)]);
    el('polyline', { class: 'pl', points: coords.map((c) => c.join(',')).join(' ') }, g);
    let lastBad = -1;
    pts.forEach((v, i) => {
      const [x, y] = coords[i];
      if (isBad(v)) {
        el('path', { class: 'x', d: `M${x - 5} ${y - 5} L${x + 5} ${y + 5} M${x + 5} ${y - 5} L${x - 5} ${y + 5}` }, g);
        lastBad = i;
      } else {
        el('circle', { class: 'pt' + (i === pts.length - 1 ? ' last' : ''), cx: x, cy: y, r: i === pts.length - 1 ? 4.5 : 3.2 }, g);
      }
    });
    if (lastBad > -1) {
      const v = pts[lastBad], [x, y] = coords[lastBad];
      const t = el('text', { class: 'xl', x: x > 520 ? x - 10 : x + 10, y: v < -25 ? y + 20 : y - 10, 'text-anchor': x > 520 ? 'end' : 'start' }, g);
      t.textContent = fmt(v / 1000, 3) + ' · вне допуска';
    }
    cN.textContent = fmt(total, 0);
    cOk.textContent = fmt(total - bad, 0);
    cBad.textContent = fmt(bad, 0);
  }
  for (let i = 0; i < COUNT; i++) {
    const v = sample(); pts.push(v);
    total += 9 + Math.floor(Math.random() * 14);
    if (isBad(v)) bad++;
  }
  renderSeries();
  let heroVisible = true, timer = null;
  const tick = () => {
    if (!heroVisible || document.hidden) return;
    const v = sample();
    pts.push(v); if (pts.length > COUNT) pts.shift();
    total += 9 + Math.floor(Math.random() * 14);
    if (isBad(v)) bad++;
    renderSeries();
    if (G) G.fromTo(series.firstChild, { x: STEP }, { x: 0, duration: 0.6, ease: 'power2.out' });
  };
  if (!reduce) timer = setInterval(tick, 1200);
  const ioHero = new IntersectionObserver((es) => es.forEach((e) => { heroVisible = e.isIntersecting; }), { threshold: 0 });
  ioHero.observe(chart);

  /* ── Принцип: найти → извлечь → сверить → доказать ─────────────────────────────── */
  const doc = $('#doc'), steps = $$('.step'), lead = $('#lead'), leadp = $('#leadp'), leadc = $('#leadc');
  const mk = $('#mk'), card = $('#card');
  const wide = matchMedia('(min-width: 961px)');
  function placeLead() {
    if (!wide.matches) return;
    const r = doc.getBoundingClientRect(), a = mk.getBoundingClientRect(), c = card.getBoundingClientRect();
    if (!r.width) return;
    lead.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
    const x1 = a.right - r.left + 1, y1 = a.top + a.height / 2 - r.top;
    const xv = Math.max(x1 + 40, c.left - r.left + c.width * 0.64), y2 = c.top - r.top;
    leadp.setAttribute('d', `M${x1} ${y1} H${xv} V${y2}`);
    const len = Math.abs(xv - x1) + Math.abs(y2 - y1);
    leadp.style.setProperty('--len', len.toFixed(0));
    leadc.setAttribute('cx', x1); leadc.setAttribute('cy', y1);
  }
  function setStep(k) {
    for (let i = 1; i <= 4; i++) doc.classList.toggle('s' + i, i <= k);
    steps.forEach((s) => s.classList.toggle('on', +s.dataset.step === k));
    placeLead();
  }
  function initPrinciple() {
    if (wide.matches && !reduce) {
      doc.classList.add('js');
      setStep(1);
    } else {
      doc.classList.add('js');
      setStep(4);
      steps.forEach((s) => s.classList.add('on'));
    }
  }
  initPrinciple();
  const ioStep = new IntersectionObserver((es) => {
    if (!wide.matches || reduce) return;
    es.forEach((e) => { if (e.isIntersecting) setStep(+e.target.dataset.step); });
  }, { rootMargin: '-48% 0px -48% 0px' });
  steps.forEach((s) => ioStep.observe(s));
  wide.addEventListener('change', () => { setStep(wide.matches && !reduce ? 1 : 4); if (!wide.matches) steps.forEach((s) => s.classList.add('on')); });
  const roDoc = new ResizeObserver(() => placeLead());
  roDoc.observe(doc);

  /* ── Циферблат суток ─────────────────────────────── */
  const C = 260, ang = (min) => (min / 1440) * 360;
  const pol = (deg, r) => { const a = (deg - 90) * Math.PI / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
  const dt = $('#dticks'), dl = $('#dlabels'), de = $('#devents'), sub = $('#sub');
  for (let i = 0; i < 96; i++) {
    const hour = i % 4 === 0, six = i % 24 === 0;
    const r2 = six ? 204 : hour ? 214 : 226;
    const [x1, y1] = pol(i * 3.75, 236), [x2, y2] = pol(i * 3.75, r2);
    el('line', { x1, y1, x2, y2, 'stroke-width': six ? 2.4 : hour ? 1.4 : 0.7 }, dt);
  }
  for (let h = 0; h < 24; h++) {
    const [x, y] = pol(h * 15, h % 6 === 0 ? 182 : 190);
    const t = el('text', { x, y: y + 6, 'text-anchor': 'middle', class: h % 6 === 0 ? 'm' : '' }, dl);
    t.textContent = h;
  }
  const logItems = $$('#log li');
  const evs = logItems.map((li) => {
    const m = +li.dataset.t;
    const g = el('g', { class: li.classList.contains('hot') ? 'hot' : '' }, de);
    const [x1, y1] = pol(ang(m), 237), [x2, y2] = pol(ang(m), 247);
    el('line', { x1, y1, x2, y2 }, g);
    const [cx, cy] = pol(ang(m), 254);
    el('circle', { cx, cy, r: 3 }, g);
    return g;
  });
  logItems.forEach((li, i) => {
    const on = (v) => { li.classList.toggle('on', v); evs[i].classList.toggle('on', v); };
    li.addEventListener('mouseenter', () => on(true));
    li.addEventListener('mouseleave', () => on(false));
  });
  const days = ['П', 'В', 'С', 'Ч', 'П', 'С', 'В'];
  const SX = 260, SY = 330;
  days.forEach((d, i) => {
    const a = ((i / 7) * 360 - 90) * Math.PI / 180;
    el('line', { x1: SX + 40 * Math.cos(a), y1: SY + 40 * Math.sin(a), x2: SX + 33 * Math.cos(a), y2: SY + 33 * Math.sin(a), 'stroke-width': 1 }, sub);
    const t = el('text', { x: SX + 53 * Math.cos(a), y: SY + 53 * Math.sin(a) + 4.5, 'text-anchor': 'middle' }, sub);
    t.textContent = d;
  });
  const subNeedle = el('line', { x1: SX, y1: SY, x2: SX, y2: SY - 30, stroke: '#111', 'stroke-width': 1.6 }, sub);
  el('circle', { cx: SX, cy: SY, r: 4, fill: '#111' }, sub);
  const needle = $('#needle'), nowEl = $('#now');
  const pad = (n) => String(n).padStart(2, '0');
  let needleShown = false;
  function setTime(animate) {
    const d = new Date();
    const min = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
    const a = ang(min);
    const wd = (d.getDay() + 6) % 7;
    subNeedle.setAttribute('transform', `rotate(${(wd / 7) * 360} ${SX} ${SY})`);
    nowEl.textContent = `сейчас ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    if (G && animate && !reduce) {
      const o = { a: 0 };
      G.to(o, { a, duration: 2.2, ease: 'power3.inOut', onUpdate: () => needle.setAttribute('transform', `rotate(${o.a} ${C} ${C})`) });
    } else {
      needle.setAttribute('transform', `rotate(${a} ${C} ${C})`);
    }
  }
  setTime(false);
  const ioDial = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting && !needleShown) { needleShown = true; setTime(true); }
  }), { threshold: 0.4 });
  ioDial.observe($('#dial'));
  setInterval(() => setTime(false), 30000);

  /* ── Узлы I–IV ─────────────────────────────── */
  const tabs = $$('[role="tab"]');
  function select(t, focus) {
    tabs.forEach((x) => {
      const on = x === t;
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
      const p = document.getElementById(x.getAttribute('aria-controls'));
      p.hidden = !on;
      if (on && G && !reduce) G.from(p.children, { opacity: 0, y: 14, duration: 0.55, stagger: 0.06, ease: 'power2.out', clearProps: 'all' });
    });
    if (focus) t.focus();
    flowEol();
    if (ST) ST.refresh();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t, false));
    t.addEventListener('keydown', (e) => {
      const k = e.key;
      let j = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') j = (i + 1) % tabs.length;
      if (k === 'ArrowUp' || k === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      if (k === 'Home') j = 0;
      if (k === 'End') j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); select(tabs[j], true); }
    });
  });

  /* ── Цепочки: убрать стрелку в конце строки ─────────────────────────────── */
  const flows = $$('.flow');
  function flowEol() {
    flows.forEach((f) => {
      const items = [...f.children];
      items.forEach((it, i) => {
        const nx = items[i + 1];
        it.classList.toggle('eol', !!nx && nx.offsetTop > it.offsetTop + 4);
      });
    });
  }
  const roFlow = new ResizeObserver(() => flowEol());
  flows.forEach((f) => roFlow.observe(f));

  /* ── Вычерчивание линий при прокрутке ─────────────────────────────── */
  if (G && ST && window.DrawSVGPlugin && !reduce) {
    $$('#sec .draw > *, #sec .wallp').forEach((n) => {
      G.from(n, { drawSVG: 0, duration: 1.4, ease: 'power2.inOut', scrollTrigger: { trigger: '#sec', start: 'top 78%' } });
    });
    G.from('#sec .wallp', { fillOpacity: 0, duration: 1.2, delay: 0.8, scrollTrigger: { trigger: '#sec', start: 'top 78%' } });
    G.from('.ch-dim', { clipPath: 'inset(0 100% 0 0)', duration: 0.9, stagger: 0.18, ease: 'power2.inOut', scrollTrigger: { trigger: '.chain', start: 'top 80%' } });
    G.from('.mani-cite .pos', { clipPath: 'inset(0 100% 0 0)', duration: 1, ease: 'power2.inOut', scrollTrigger: { trigger: '.mani-cite', start: 'top 85%' } });
  }

  /* ── HUD: лист, зона и координаты в миллиметрах ─────────────────────────────── */
  const hud = $('#hud'), hudS = $('#hud-s'), hudC = $('#hud-c'), cross = $('#cross');
  const cx = $('.cx'), cy = $('.cy'), sheet = $('.sheet'), zones = $$('.zones span');
  const navLinks = $$('.nav a');
  const sections = $$('section[data-sheet]');
  const ioSec = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const s = e.target;
    hudS.textContent = `Лист ${s.dataset.sheet} · ${s.dataset.name}`;
    navLinks.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + s.id));
  }), { rootMargin: '-45% 0px -54% 0px' });
  sections.forEach((s) => ioSec.observe(s));

  if (fine) {
    let mx = -1, my = -1, raf = 0;
    const paint = () => {
      raf = 0;
      cx.style.transform = `translateY(${my}px)`;
      cy.style.transform = `translateX(${mx}px)`;
      const r = sheet.getBoundingClientRect();
      const X = (mx - r.left) / MM, Yv = (my - r.top) / MM;
      hudC.textContent = `X ${fmt(X, 1)} · Y ${fmt(Yv, 1)} мм`;
      const zi = Math.floor(((mx - r.left) / r.width) * 8);
      zones.forEach((z, i) => z.classList.toggle('on', i === zi));
    };
    addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      hud.classList.add('on'); cross.classList.add('on');
      if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => {
      hud.classList.remove('on'); cross.classList.remove('on');
      zones.forEach((z) => z.classList.remove('on'));
    });
  }

  /* ── Заявка ─────────────────────────────── */
/* ── Обозначение исполнения ─────────────────────────────── */
  {
    const box = $('#isp'), res = $('#isp-r'), task = $('#f-task');
    let auto = '';
    const groups = $$('.isp-g', box).map((g) => ({ g, code: $('.isp-code', g), ins: $$('input', g) }));
    const picked = (x) => x.ins.filter((i) => i.checked);
    const draw = () => {
      const parts = groups.map((x, n) => {
        const t = picked(x).map((i) => i.value).join(n === 2 ? '+' : '') || '—';
        x.code.textContent = t;
        x.code.classList.toggle('m', t.length > 2 && t.length <= 5);
        x.code.classList.toggle('l', t.length > 5);
        return t;
      });
      res.textContent = 'ДП — ' + parts.join(' . ');
    };
    box.addEventListener('change', draw);
    $('#isp-b').addEventListener('click', () => {
      if (task.value.trim() && task.value !== auto) return;
      auto = res.textContent + '\n' + groups.filter((x) => picked(x).length)
        .map((x) => x.g.dataset.name + ': ' + picked(x).map((i) => i.nextElementSibling.textContent).join(', ')).join('\n');
      task.value = auto;
    });
    draw();
  }

  const form = $('#frm'), alt = $('#alt');
  const TO = 'info@dopusk.space', SUBJ = 'Допуск: заявка на пилот';
  const val = (id) => ($('#' + id).value || '').trim();
  const body = () => [
    'Компания: ' + val('f-co'),
    'Контакт: ' + val('f-ct'),
    'Что хотим автоматизировать: ' + val('f-task'),
    'Документов в месяц: ' + val('f-vol'),
  ].join('\n');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const b = body();
    const mailto = `mailto:${TO}?subject=${encodeURIComponent(SUBJ)}&body=${encodeURIComponent(b.replace(/\n/g, '\r\n'))}`;
    $('#m-ya').href = 'https://mail.yandex.ru/compose?mailto=' + encodeURIComponent(mailto);
    $('#m-gm').href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(TO)}&su=${encodeURIComponent(SUBJ)}&body=${encodeURIComponent(b)}`;
    alt.hidden = false;
    try { window.location.href = mailto; } catch (_) {}
  });
  $('#m-cp').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const text = `Кому: ${TO}\nТема: ${SUBJ}\n\n${body()}`;
    const done = () => { btn.textContent = 'Скопировано'; setTimeout(() => { btn.textContent = 'Скопировать текст'; }, 2000); };
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (_) {}
      ta.remove();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  });

  addEventListener('load', () => { fit(); placeLead(); ST && ST.refresh(); });
}
