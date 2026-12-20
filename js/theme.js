/* Допуск · ночной режим (для дополнительных страниц) */
{
  const $ = (q) => document.querySelector(q);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
}
