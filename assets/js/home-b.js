// home-b only: live mock-ups in "AI-native design for real product challenges"
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sec = $('#practice');
  if (!sec) return;

  /* ---------- the interfaces are drawn at 760x520 and scaled to the column ---------- */
  const shots = $$('.ip-shot', sec);
  const fit = () => shots.forEach(s => s.style.setProperty('--k', (s.clientWidth / 760).toFixed(4)));
  new ResizeObserver(fit).observe(sec); fit();

  /* ---------- Omnilert: locations list ---------- */
  const LOC = [
    { n: 'AEC: Arlington', on: false, u: 6, addr: '750 Market St, San Francisco', util: 77, cams: 11, app: 0, issue: true },
    { n: 'AEC: Dallas', on: false, u: 6, addr: '2200 Ross Ave, Dallas', util: 12, cams: 4, app: 1 },
    { n: 'AEC: NYC HQ', on: true, u: 63, addr: '11 Hudson Yards, New York', util: 63, cams: 38, app: 6, issue: true },
    { n: 'AEC: San Francisco', on: true, u: 45, addr: '1 Market St, San Francisco', util: 45, cams: 22, app: 3 },
    { n: 'AEC: Chicago', on: false, u: 8, addr: '233 S Wacker Dr, Chicago', util: 8, cams: 9, app: 1 },
    { n: 'AEC: Boston', on: true, u: 59, addr: '100 Federal St, Boston', util: 59, cams: 17, app: 2 },
    { n: 'AEC: Denver', on: true, u: 73, addr: '1801 California St, Denver', util: 73, cams: 14, app: 2, issue: true },
  ];
  const list = $('.om-list', sec), count = $('.om-count', sec);
  let filter = null, open = 0;
  const drawOm = (animate) => {
    const rows = LOC.map((l, i) => ({ l, i })).filter(({ l }) => !filter || (filter === 'inactive' ? !l.on : l.issue)).slice(0, 6);
    list.innerHTML = rows.map(({ l, i }) => `
      <div class="om-row${open === i ? ' open' : ''}" data-i="${i}">
        <span class="om-box"></span><span class="om-loc">${l.n}</span><span class="om-grp">General</span>
        <span class="om-st${l.on ? ' on' : ''}">${l.on ? 'Active' : 'Inactive'}</span>
        <span class="om-util"><span class="om-bar"><i class="${l.u > 55 ? 'hi' : ''}" data-w="${l.u}"></i></span>${l.u}%</span>
      </div>
      <div class="om-more${open === i ? ' open' : ''}">
        <div><span>Address</span><b style="font:500 10.5px/1.3 var(--f-text)">${l.addr}</b></div>
        <div><span>System utilization</span><b>${l.util}%</b><em>GPU decoder · worst metric</em></div>
        <div><span>Total cameras</span><b>${l.cams}</b><em>${Math.max(1, l.cams - 2)} active streams</em></div>
        <div><span>Assigned appliances</span><b>${l.app}</b><em>${l.app} online</em></div>
      </div>`).join('');
    count.textContent = filter ? `${rows.length} of 243 locations` : '243 locations';
    const bars = $$('.om-bar i', list);
    const grow = () => bars.forEach(b => { b.style.width = b.dataset.w + '%'; });
    if (animate && !reduced) requestAnimationFrame(() => requestAnimationFrame(grow)); else grow();
  };
  list.addEventListener('click', e => {
    const r = e.target.closest('.om-row'); if (!r) return;
    const i = +r.dataset.i; open = open === i ? -1 : i;
    $$('.om-row', list).forEach(x => x.classList.toggle('open', +x.dataset.i === open));
    $$('.om-more', list).forEach(x => x.classList.toggle('open', x.previousElementSibling && +x.previousElementSibling.dataset.i === open));
  });
  $$('.om-chip', sec).forEach(c => c.addEventListener('click', () => {
    filter = filter === c.dataset.filter ? null : c.dataset.filter;
    $$('.om-chip', sec).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.filter === filter)));
    open = -1; drawOm(true);
  }));
  $$('.om-chip', sec).forEach(x => x.setAttribute('aria-pressed', 'false'));
  drawOm(false);
  $$('.om-bar i', list).forEach(b => { b.style.width = '0'; });

  /* ---------- Tandom: the agent conversation plays when it comes into view ---------- */
  const msgs = $('.td-msgs', sec);
  const script = [
    { who: 'me', html: 'Book 12 pallets from Chicago to Dallas, pick-up Friday morning.' },
    { who: 'ai', typing: 900, html: '<small>Tandom · checked 14 carriers</small>Here are the best three options for Friday 8:00–10:00:' +
      '<div class="td-opts">' +
      '<button type="button" class="td-opt" data-o="0"><b>$1,840</b><span>Swift · ETA Sat</span></button>' +
      '<button type="button" class="td-opt on" data-o="1"><b>$1,960</b><span>Knight · ETA Fri</span></button>' +
      '<button type="button" class="td-opt" data-o="2"><b>$2,210</b><span>JB Hunt · ETA Fri</span></button>' +
      '</div><div class="td-acts"><button type="button" class="td-btn" data-act="book">Approve and book</button><button type="button" class="td-btn ghost" data-act="edit">Change pick-up</button></div>' },
  ];
  let played = false, timers = [];
  const add = (cls, html) => { const m = document.createElement('div'); m.className = `td-m ${cls}`; m.innerHTML = html; msgs.appendChild(m); requestAnimationFrame(() => requestAnimationFrame(() => m.classList.add('in'))); return m; };
  const play = () => {
    timers.forEach(clearTimeout); timers = []; msgs.innerHTML = '';
    let t = 300;
    script.forEach(s => {
      if (s.typing) {
        const at = t; timers.push(setTimeout(() => { add('td-ai td-wait', '<span class="td-typing"><i></i><i></i><i></i></span>'); }, at));
        t += s.typing;
        timers.push(setTimeout(() => { const w = $('.td-wait', msgs); if (w) w.remove(); add(`td-${s.who}`, s.html); }, t));
      } else timers.push(setTimeout(() => add(`td-${s.who}`, s.html), t));
      t += 700;
    });
  };
  msgs.addEventListener('click', e => {
    const o = e.target.closest('.td-opt');
    if (o) { $$('.td-opt', msgs).forEach(x => x.classList.toggle('on', x === o)); return; }
    const a = e.target.closest('[data-act]'); if (!a) return;
    const box = a.closest('.td-acts');
    if (a.dataset.act === 'book') {
      const pick = $('.td-opt.on', msgs);
      box.innerHTML = '<span class="td-ok">✓ Booked</span>';
      setTimeout(() => add('td-ai', `<small>Tandom</small>Booked with ${pick.querySelector('span').textContent.split(' ·')[0]} for ${pick.querySelector('b').textContent}. I’ll send the BOL and track the pick-up.`), 500);
      setTimeout(play, 6500);                       // loop the story
    } else {
      add('td-me', 'Make it Friday afternoon instead.');
      setTimeout(() => add('td-ai', '<small>Tandom</small>Updated. Knight still has a 14:00 slot at the same rate.'), 700);
    }
  });
  if (reduced) { play(); }
  else new IntersectionObserver(([en]) => { if (en.isIntersecting && !played) { played = true; play(); drawOm(true); } }, { threshold: .35 }).observe(sec);
})();
