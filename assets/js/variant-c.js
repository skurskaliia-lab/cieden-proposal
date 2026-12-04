/* Variant C — interactions for the blocks that only exist in home-c.html.
   Everything is guarded, so a missing block never throws. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- What makes complex product design work: tabs + case panels (home-b) ---------- */
  const hx = $('.hx');
  if (hx) {
    const hxTabs = $$('.hx-tab', hx), hxPanes = $$('.hx-pn', hx), hxBody = $('.hx-p', hx);
    const hxSet = (i, focus) => {
      hx.dataset.on = i;
      hxTabs.forEach((t, n) => { const on = n === i; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
      hxPanes.forEach((p, n) => { p.hidden = n !== i; });
      hxBody.setAttribute('aria-labelledby', hxTabs[i].id);
      if (focus) hxTabs[i].focus();
    };
    hxTabs.forEach((t, i) => t.addEventListener('click', () => hxSet(i)));
    $('.hx-tabs', hx).addEventListener('keydown', e => {
      const cur = hxTabs.findIndex(t => t.classList.contains('on')), last = hxTabs.length - 1;
      const to = { ArrowDown: cur + 1, ArrowRight: cur + 1, ArrowUp: cur - 1, ArrowLeft: cur - 1, Home: 0, End: last }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      hxSet((to + last + 1) % (last + 1), true);
    });
  }


  /* ---------- Client reviews: tabs ---------- */
  const tabs = $$('.rvc-tab');
  if (tabs.length) {
    const panes = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
    const show = (i, focus) => {
      tabs.forEach((t, n) => { const on = n === i; t.classList.toggle('on', on); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
      panes.forEach((p, n) => { if (p) p.hidden = n !== i; });
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => t.addEventListener('click', () => show(i)));
    $('.rvc-tabs').addEventListener('keydown', e => {
      const cur = tabs.findIndex(t => t.classList.contains('on')), last = tabs.length - 1;
      const to = { ArrowRight: cur + 1, ArrowLeft: cur - 1, Home: 0, End: last }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      show((to + last + 1) % (last + 1), true);
    });
  }

  /* ---------- Review decks: one card at a time; pins (map) and chips (topics) stay in sync ---------- */
  $$('.rvd').forEach(deck => {
    const pane = deck.closest('.rvc-pan');
    const cards = $$('.rvd-card', deck);
    const anchors = $$('.rvm-pin, .rvt-c', pane);
    const cur = $('.rvd-cur', deck);
    let i = 0;
    const go = n => {
      i = (n + cards.length) % cards.length;
      cards.forEach((c, k) => c.classList.toggle('on', k === i));
      cur.textContent = i + 1;
      const key = cards[i].dataset.c;
      anchors.forEach(a => { const on = a.dataset.c === key; a.classList.toggle('on', on); a.setAttribute('aria-pressed', on); });
    };
    $$('.rvd-arr', deck).forEach(b => b.addEventListener('click', () => go(i + +b.dataset.step)));
    anchors.forEach(a => a.addEventListener('click', () => go(+a.dataset.q)));
    go(0);
  });

  /* ---------- Selected work: "View case study" follows the pointer ---------- */
  const grid = $('.cw-grid'), cur = $('.cw-cur');
  if (grid && cur && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let x = 0, y = 0, raf = 0;
    const draw = () => { raf = 0; cur.style.left = x + 'px'; cur.style.top = y + 'px'; };
    grid.addEventListener('pointermove', e => {
      x = e.clientX; y = e.clientY;
      cur.classList.toggle('on', !!e.target.closest('.cw'));
      if (!raf) raf = requestAnimationFrame(draw);
    });
    grid.addEventListener('pointerleave', () => cur.classList.remove('on'));
  }
})();
