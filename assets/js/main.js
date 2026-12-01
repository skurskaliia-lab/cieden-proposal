(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ARROW = '<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>';

  /* ---------- footer logo = header logo ---------- */
  const ftrLogo = $('.ftr .logo');
  if (ftrLogo) ftrLogo.innerHTML = $('.hdr .logo').innerHTML;

  /* ---------- header ---------- */
  const hdr = $('.hdr');
  /* header follows the background of the section under it */
  const zones = $$('main > section, .ftr').map(el => {
    let bg = getComputedStyle(el).backgroundColor;
    if (/rgba\(0, 0, 0, 0\)|transparent/.test(bg)) bg = getComputedStyle(document.body).backgroundColor;
    const [r, g, b] = bg.match(/\d+(\.\d+)?/g).map(Number);
    return { el, bg, light: (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.6 };
  });
  let current = null, ticking = false;
  const syncHeader = () => {
    ticking = false;
    hdr.classList.toggle('scrolled', window.scrollY > 8);
    const hr = hdr.getBoundingClientRect(); const y = hr.top + Math.min(hr.height, 60) / 2;
    // the zone under the header; in a gap between sections (margins) keep the last section above it
    const z = zones.find(z => { const r = z.el.getBoundingClientRect(); return r.top <= y && r.bottom > y; })
      || [...zones].reverse().find(z => z.el.getBoundingClientRect().top <= y) || zones[0];
    if (z === current) return;
    current = z;
    hdr.style.setProperty('--hdr-bg', z.bg);
    hdr.classList.toggle('light', z.light);
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = z.bg;
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(syncHeader); } };
  syncHeader();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  const scrim = document.createElement('div');
  scrim.className = 'nav-scrim';
  document.body.appendChild(scrim);
  const ddBtns = $$('.nav-btn[aria-controls]');
  new MutationObserver(() => scrim.classList.toggle('on', ddBtns.some(b => b.getAttribute('aria-expanded') === 'true')))
    .observe(document.querySelector('.nav'), { subtree: true, attributes: true, attributeFilter: ['aria-expanded'] });
  scrim.addEventListener('click', () => ddBtns.forEach(b => b.setAttribute('aria-expanded', 'false')));
  const closeAll = (except) => ddBtns.forEach(b => b !== except && b.setAttribute('aria-expanded', 'false'));
  ddBtns.forEach(btn => {
    const item = btn.parentElement;
    let t;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') === 'true';
      closeAll(btn);
      btn.setAttribute('aria-expanded', String(!open));
    });
    item.addEventListener('mouseenter', e => {
      if (e.pointerType === 'touch') return;
      clearTimeout(t); closeAll(btn); btn.setAttribute('aria-expanded', 'true');
    });
    item.addEventListener('mouseleave', () => { t = setTimeout(() => btn.setAttribute('aria-expanded', 'false'), 120); });
  });
  document.addEventListener('click', e => { if (!e.target.closest('.nav-item')) closeAll(); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = ddBtns.find(b => b.getAttribute('aria-expanded') === 'true');
    closeAll(); open && open.focus();
  });
  $$('.dd a').forEach(a => a.addEventListener('click', () => closeAll()));

  const burger = $('.burger'), mnav = $('#mnav');
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!open));
    burger.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
    mnav.hidden = open;
  });
  $$('#mnav a').forEach(a => a.addEventListener('click', () => {
    burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu'); mnav.hidden = true;
  }));

  /* ---------- "Where can we help?" rows preselect the situation in the form ---------- */
  $$('[data-situation]').forEach(a => a.addEventListener('click', () => {
    const r = $(`.sit input[value="${a.dataset.situation}"]`);
    if (r) r.checked = true;
  }));

  /* ---------- AI lab: 4 phases ---------- */
  const lab = $('[data-lab]');
  if (lab) {
    const caps = [
      'We start with one task, described the way your users talk about it.',
      'AI turns three different ways to do it into clickable prototypes. A designer reviews each one.',
      'Your users try each prototype on realistic data.',
      'Together we pick the flow that worked best and build it.'
    ];
    const steps = $$('.lab-steps li', lab), cap = $('.lab-cap', lab);
    let cur = 0, holdUntil = 0, visible = false;
    const set = (i, held = false) => {
      cur = i;
      lab.className = `lab ph${i}${held ? ' held' : ''}`;
      steps.forEach((li, n) => {
        li.className = n < i ? 'done' : n === i ? 'cur' : '';
        $('button', li).setAttribute('aria-current', n === i ? 'step' : 'false');
      });
      cap.textContent = caps[i];
    };
    steps.forEach((li, n) => $('button', li).addEventListener('click', () => { holdUntil = Date.now() + 9000; set(n, true); }));
    if (reduced) set(3, true);
    else {
      set(0);
      new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: .35 }).observe(lab);
      setInterval(() => {
        if (!visible || lab.matches(':hover') || Date.now() < holdUntil) return;
        set((cur + 1) % 4);
      }, 3200);
    }
  }

  /* ---------- How we think: interactive panels ---------- */
  const hwPanels = $$('.hwx-panel');
  if (hwPanels.length) {
    const st = { t: 0, role: 'pm', f: 0, s: 1 };
    const cap = (name, sub, href) =>
      `<div class="hw-cap"><span class="hw-case"><b>${name}</b> · ${sub}</span><a class="lnk" href="${href}" target="_blank" rel="noopener">Read the case${ARROW}</a></div>`;
    const road = [
      { name: 'Online booking', col: 0, note: 'Front-desk staff asked for it most. It reuses the existing calendar, so it ships first.', v: 'High', e: 'Low' },
      { name: 'Visit reminders', col: 0, note: 'Fewer no-shows for every clinic, built on the same booking data.', v: 'High', e: 'Low' },
      { name: 'Lab results inbox', col: 1, note: 'Doctors need it daily, but it depends on lab integrations, so it follows booking.', v: 'High', e: 'Medium' },
      { name: 'Custom reports', col: 2, note: 'Only admins asked for it. A spreadsheet export covers the need for now.', v: 'Medium', e: 'High' }
    ];
    const views = [
      () => cap('Interior Design', 'Interview and mockup', 'https://cieden.com/interior-design-project-management-software') +
        `<div class="hw-c hw-q"><span class="hw-lb">Interview notes · Project manager</span><p>“Clients should never see our purchase price or supplier notes. They need their price and a way to approve.”</p></div>
        <div class="hw-c" style="display:flex;flex-direction:column;gap:16px">
          <div class="hw-head"><div><b>Oak dining table</b><div class="hw-mt">Living room · Selection 4 of 12</div></div>
            <div class="hw-seg" role="group" aria-label="View as">
              <button type="button" data-role="pm" class="${st.role === 'pm' ? 'on' : ''}" aria-pressed="${st.role === 'pm'}">Project manager</button>
              <button type="button" data-role="client" class="${st.role === 'client' ? 'on' : ''}" aria-pressed="${st.role === 'client'}">Client</button>
            </div></div>
          ${st.role === 'pm'
            ? `<div class="hw-rows"><div><span>Purchase price</span><b>$1,240</b></div><div><span>Client price</span><b>$1,690</b></div><div><span>Status</span><span class="hw-chip">Awaiting client</span></div></div>
               <div class="hw-note"><b>Internal note</b> Supplier lead time is 6 weeks. Confirm before the client approves.</div>`
            : `<div class="hw-rows"><div><span>Your price</span><b>$1,690</b></div><div><span>Delivery</span><b>6–8 weeks</b></div></div>
               <div class="hw-btns"><span class="hw-btn hw-btn-p">Approve selection</span><span class="hw-btn">Request a change</span></div>`}
        </div>`,
      () => cap('Clinicmaster', 'Competitor analysis', 'https://cieden.com/article-enterprise-emr') +
        `<div class="hw-cmp">
          <div class="hw-c hw-scr"><span class="hw-lb">Competitor A</span><div class="hw-cal"><i></i><i></i><i class="hl"></i><i></i><i></i><i></i></div><span class="hw-pin">1</span><span class="hw-mt">Rescheduling sits inside the edit form</span></div>
          <div class="hw-c hw-scr"><span class="hw-lb">Competitor B</span><div class="hw-cal"><i></i><i class="hl"></i><i></i><i></i><i></i><i></i></div><span class="hw-pin">2</span><span class="hw-mt">A separate screen, 3 steps away</span></div>
        </div>
        <div class="hw-c hw-q"><span class="hw-lb">Designer note · Decision</span><p>Both tools hide rescheduling. Front-desk staff move appointments all day, so we put it on the calendar card itself.</p></div>`,
      () => {
        const col = (c, lb) => `<div class="hw-col"><span class="hw-lb">${lb}</span>${road.map((r, i) => r.col === c
          ? `<button type="button" class="hw-f${st.f === i ? ' on' : ''}" data-f="${i}" aria-pressed="${st.f === i}">${r.name}</button>` : '').join('')}</div>`;
        const r = road[st.f];
        return cap('Clinicmaster', 'Product roadmap', 'https://cieden.com/article-enterprise-emr') +
          `<div class="hw-road">${col(0, 'Now')}${col(1, 'Next')}${col(2, 'Later')}</div>
          <div class="hw-c hw-q"><span class="hw-lb">Team note · ${r.name}</span><p>${r.note}</p><div class="hw-score"><span>User value <b>${r.v}</b></span><span>Effort <b>${r.e}</b></span></div></div>`;
      },
      () => {
        const s = st.s, li = (n, label) => `<li class="${s > n ? 'done' : s === n ? 'cur' : ''}"><span class="dot" aria-hidden="true"></span>${label}</li>`;
        const actions = s === 1
          ? `<button type="button" class="hw-btn hw-btn-p" data-s="next">Approve as advisor</button><span class="hw-btn">Return with a comment</span>`
          : s === 2
            ? `<button type="button" class="hw-btn hw-btn-p" data-s="next">Approve as principal</button><span class="hw-btn">Return with a comment</span>`
            : `<span class="hw-chip hw-chip-ok">Approved</span><button type="button" class="hw-btn" data-s="reset">Replay scenario</button>`;
        return cap('Way2B1', 'Budget approval prototype', 'https://cieden.com/wealth-management-ux-design') +
          `<div class="hw-c" style="display:flex;flex-direction:column;gap:16px">
            <div class="hw-head" style="align-items:start"><div><b>Family travel, Q3</b><div class="hw-mt">Expense · Submitted by the family office</div></div><b style="font-size:22px;font-variant-numeric:tabular-nums">$8,400</b></div>
            <div><div class="hw-mt" style="display:flex;justify-content:space-between"><span>Travel budget</span><span>$21,600 of $30,000</span></div><div class="hw-bar"><i style="width:72%"></i></div></div>
            <ol class="hw-steps"><li class="done"><span class="dot" aria-hidden="true"></span>Submitted</li>${li(1, 'Advisor review')}${li(2, 'Principal approval')}</ol>
            <div class="hw-btns">${actions}</div>
          </div>
          <p class="hw-mt" style="margin:0">Accountants and advisors checked this logic on realistic data before development.</p>`;
      }
    ];
    // each step card has its own live panel
    const render = (i, focusSel) => {
      const el = hwPanels[i];
      el.innerHTML = views[i]();
      if (focusSel) { const f = $(focusSel, el); f && f.focus({ preventScroll: true }); }
    };
    hwPanels.forEach((el, i) => {
      render(i);
    });
    // the card crossing the middle of the screen picks the text on the left
    const hwCards = $$('.hwx-card'), hwLines = $$('.hwx-line');
    const setOn = (i) => { hwLines.forEach((l, n) => l.classList.toggle('on', n === i)); hwCards.forEach((c, n) => c.classList.toggle('on', n === i)); };
    const pickHw = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setOn(+e.target.dataset.i); }), { rootMargin: '-45% 0px -45% 0px' });
    hwCards.forEach(c => pickHw.observe(c));
    setOn(0);
  }

  /* ---------- Reviews ---------- */
  const reviews = [
    { n: 'Bruce Yang', r: 'Head of Product at Way2B1', id: 'bruce-yang', v: '1096796090', li: 'thebruceyang' },
    { n: 'Mitchell Nick', r: 'Co-founder of RevvedUp', id: 'mitchell-nick', v: '1158476414', li: 'mitchnick' },
    { n: 'Vlad Shlosberg', r: 'CEO at Foqal', id: 'vlad-shlosberg', v: '1096796109', li: 'vshlos' },
    { n: 'Simran Butalia', r: 'VP Engineering at BeBop Technology', id: 'simran-butalia', q: 'They have a great sense of UX. They understand not only the business requirements of a product but also its creative vision.', li: 'sbutalia' },
    { n: 'Marcelo Fujimoto', r: 'Co-founder & CEO at Tandom', id: 'marcelo-fujimoto', v: '1158472987', li: 'marcelofujimoto' },
    { n: 'Lina Forcier', r: 'CEO & Co-Founder at Factually Health', id: 'lina-forcier', v: '1096796082', li: 'linaforcier' },
    { n: 'Annie Do', r: 'Lead of Health Initiatives at Factually Health', id: 'annie-do', v: '1096796149', li: 'annie-do-1893b6149' },
    { n: 'Rob Reinhardt', r: 'Senior Manager, Product Design at Apollo.io', id: 'rob-reinhardt', q: 'For over three years, the Cieden team has been a reliable partner in our global environment, consistently helping us move the needle on key initiatives.', li: 'robreinhardt' },
    { n: 'Nader Amiri', r: 'Founder of el Grocer', id: 'nader-amiri', q: 'The new design has contributed to a significant increase in conversions. The team is creative, helpful, and highly motivated, qualities that have led to an expanded role.', li: 'nader-amiri-0545349' },
    { n: 'Lukasz Siemaszko', r: 'Head of Digital Product at Lykon', id: 'lukasz-siemaszko', v: '1096796118', li: 'lukaszsiemaszko' },
    { n: 'Victoria George', r: 'VP of Product at Kairos', id: 'victoria-george', v: '1096796129', li: 'victoriawhaley' },
    { n: 'Michael Segal', r: 'CEO of Skylight', id: 'michael-segal', q: 'Their ability to work quickly and follow instructions is impressive. Following an effective workflow, Cieden meets deadlines and produces satisfying deliverables.', li: 'michaelsegal' },
    { n: 'Stéphane Zanoni', r: 'Chief Technology Officer at Kairos', id: 'stephane-zanoni', v: '1096796141', li: 'stephanezanoni' },
    { n: 'Paul Goode', r: 'CEO at Glucotrack, Inc.', id: 'paul-goode', v: '1158478436', li: 'paulgoodeglucotrack' }
  ];
  const loop = $('.rv-loop');
  if (loop) {
    const track = $('.rv-track', loop);
    const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    const who = x => `<div class="rv-who"><img src="assets/img/reviews/${x.id}.webp" alt="" loading="lazy" width="44" height="44">
        <b>${esc(x.n)} <a href="https://www.linkedin.com/in/${x.li}/" target="_blank" rel="noopener" aria-label="${esc(x.n)} on LinkedIn">in</a></b>
        <span>${esc(x.r)}</span></div>`;
    const card = x => x.v
      ? `<article class="rv rv-video" data-v="${x.v}" tabindex="0" aria-label="Video review from ${esc(x.n)}, ${esc(x.r)}">
          <img class="rv-poster" src="assets/img/reviews/${x.id}-video.webp" alt="" loading="lazy">
          <span class="rv-play" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 1.5v13L14 8z"/></svg></span>
          <span class="rv-name" aria-hidden="true">${esc(x.n)}</span>
          <button type="button" class="rv-sound" aria-pressed="false" aria-label="Turn sound on">
            <svg class="off" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m17 9 5 6M22 9l-5 6"/></svg>
            <svg class="on" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>
          </button>
          ${who(x)}
        </article>`
      : `<article class="rv rv-quote">
          <svg viewBox="0 0 34 26" aria-hidden="true"><path d="M0 26V15.3C0 6.9 4.5 1.8 13.2 0l1.4 3.9C10 5.3 7.7 8 7.4 12.2h6.3V26H0zm19.6 0V15.3C19.6 6.9 24.1 1.8 32.8 0l1.2 3.9c-4.6 1.4-6.9 4.1-7.2 8.3h6.3V26H19.6z"/></svg>
          <p>${esc(x.q)}</p>
          ${who(x)}
        </article>`;
    const order = ['bruce-yang','mitchell-nick','simran-butalia','vlad-shlosberg','marcelo-fujimoto','lina-forcier','rob-reinhardt','annie-do','lukasz-siemaszko','nader-amiri','victoria-george','stephane-zanoni','michael-segal','paul-goode'];
    const set = order.map(id => reviews.find(r => r.id === id)).map(card).join('');
    // two identical sets → translateX(-50%) loops seamlessly; the copy is hidden from assistive tech
    track.innerHTML = `<div class="rv-set">${set}</div><div class="rv-set" aria-hidden="true">${set}</div>`;
    // the copy stays hoverable but out of the tab order
    $$('.rv-set:last-child a, .rv-set:last-child button, .rv-set:last-child [tabindex]', track).forEach(n => n.setAttribute('tabindex', '-1'));
    loop.style.setProperty('--rv-dur', `${reviews.length * 6.5}s`);
    // the strip moves on its own and can be dragged; hover/sound pauses the drift
    const setW = () => track.firstElementChild.offsetWidth;
    const speed = () => setW() / (reviews.length * 6.5);              // px per second
    let rx = 0, last = performance.now(), drag = null, moved = 0;
    const wrap = () => { const w = setW(); if (!w) return; rx = ((rx % w) - w) % w; };
    const frame = (now) => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!drag && !loop.classList.contains('paused') && !reduced) rx -= speed() * dt;
      wrap();
      track.style.transform = `translate3d(${rx.toFixed(2)}px,0,0)`;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    loop.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('a, .rv-sound')) return;
      drag = { x: e.clientX, rx }; moved = 0; loop.classList.add('dragging');
      loop.setPointerCapture(e.pointerId);
    });
    loop.addEventListener('pointermove', e => {
      if (!drag) return;
      moved = Math.max(moved, Math.abs(e.clientX - drag.x));
      rx = drag.rx + (e.clientX - drag.x);
    });
    const endDrag = () => { drag = null; loop.classList.remove('dragging'); };
    loop.addEventListener('pointerup', endDrag);
    loop.addEventListener('pointercancel', endDrag);
    // a drag is not a click (no sound toggle)
    loop.addEventListener('click', e => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); moved = 0; } }, true);


    const vimeo = (frame, method, value) => {
      try { frame.contentWindow.postMessage(JSON.stringify(value === undefined ? { method } : { method, value }), 'https://player.vimeo.com'); } catch {}
    };
    // the iframe is sized to "cover" the 9:16 card using the poster's proportions
    const start = (el) => {
      if (el.querySelector('.rv-frame')) return;
      const img = $('.rv-poster', el);
      const ratio = (img.naturalWidth && img.naturalHeight) ? img.naturalWidth / img.naturalHeight : 9 / 16;
      const w = el.clientWidth, h = el.clientHeight;
      let fw = w, fh = w / ratio;
      if (fh < h) { fh = h; fw = h * ratio; }
      const f = document.createElement('iframe');
      f.className = 'rv-frame';
      f.title = 'Video review';
      f.allow = 'autoplay; fullscreen; picture-in-picture';
      f.style.width = `${Math.ceil(fw) + 2}px`;
      f.style.height = `${Math.ceil(fh) + 2}px`;
      f.src = `https://player.vimeo.com/video/${el.dataset.v}?autoplay=1&muted=1&loop=1&controls=0&title=0&byline=0&portrait=0&dnt=1&playsinline=1&autopause=0`;
      // reveal the video only once Vimeo reports it is actually playing; until then the poster stays
      f.addEventListener('load', () => { vimeo(f, 'addEventListener', 'play'); vimeo(f, 'addEventListener', 'playing'); });
      el.insertBefore(f, img.nextSibling);
    };
    window.addEventListener('message', e => {
      if (!/^https:\/\/player\.vimeo\.com$/.test(e.origin)) return;
      let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
      if (!d || (d.event !== 'play' && d.event !== 'playing' && d.event !== 'timeupdate')) return;
      const f = $$('.rv-frame', track).find(x => x.contentWindow === e.source);
      if (f) f.closest('.rv').classList.add('playing');
    });

    // every video plays muted on loop while it is near the screen (iframes are created/removed on demand)
    const near = new IntersectionObserver(es => es.forEach(e => {
      const el = e.target;
      if (e.isIntersecting) start(el);
      else if (!el.classList.contains('sound')) { const f = el.querySelector('.rv-frame'); if (f) { f.remove(); el.classList.remove('playing'); } }
    }), { root: null, rootMargin: '0px 200px 0px 200px', threshold: 0 });
    $$('.rv-video', track).forEach(el => near.observe(el));

    // hover: the strip stops and the person card pops up (CSS); click toggles sound on that video
    let hovered = 0;
    const pause = () => loop.classList.toggle('paused', hovered > 0 || !!loop.querySelector('.rv.sound'));
    $$('.rv', track).forEach(el => {
      el.addEventListener('mouseenter', () => { hovered++; pause(); });
      el.addEventListener('mouseleave', () => { hovered = Math.max(0, hovered - 1); pause(); });
    });
    const setSound = (el, on) => {
      const f = el.querySelector('.rv-frame');
      el.classList.toggle('sound', on);
      const b = $('.rv-sound', el);
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
      if (!f) { if (on) start(el); return; }
      vimeo(f, 'setMuted', !on);
      vimeo(f, 'setVolume', on ? 1 : 0);
      vimeo(f, 'play');
    };
    const toggle = (el) => {
      const on = !el.classList.contains('sound');
      $$('.rv.sound', track).forEach(o => o !== el && setSound(o, false));   // one voice at a time
      setSound(el, on);
      pause();
    };
    $$('.rv-video', track).forEach(el => {
      el.addEventListener('click', e => { if (e.target.closest('a')) return; e.stopPropagation(); toggle(el); });
      el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === el) { e.preventDefault(); toggle(el); } });
    });
    document.addEventListener('click', e => {
      if (e.target.closest('.rv-video')) return;
      $$('.rv.sound', track).forEach(o => setSound(o, false)); pause();
    });
  }

  /* ---------- Contact form → opens the visitor's mail app ---------- */
  const form = $('.cform');
  if (form) {
    const err = $('.form-err', form);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = form.name.value.trim(), email = form.email.value.trim();
      const okMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      form.name.setAttribute('aria-invalid', String(!name));
      form.email.setAttribute('aria-invalid', String(!okMail));
      if (!name || !okMail) {
        err.textContent = !name ? 'Please add your name.' : 'Please add a valid work email.';
        err.hidden = false;
        (!name ? form.name : form.email).focus();
        return;
      }
      err.hidden = true;
      const sit = (form.querySelector('input[name="situation"]:checked') || {}).value;
      const body = [`Name: ${name}`, `Email: ${email}`, sit ? `Situation: ${sit}` : '', '', form.message.value.trim()].filter((l, i) => l || i > 2).join('\n');
      window.location.href = `mailto:hello@cieden.com?subject=${encodeURIComponent('Project details from ' + name)}&body=${encodeURIComponent(body)}`;
    });
  }

  /* ---------- AI in practice: elements glide between keyframes in step with the scroll ---------- */
  const ais = $('.ais');
  if (ais) {
    const stage = $('.ais-stage', ais);
    const els = $$('[data-k]', ais).map(el => ({ el, k: el.dataset.k }));
    // [x, y, scale, opacity] per keyframe (px from the scene centre)
    const H = 0, K = {
      canvas: [[0, -30, 1, 1], [-240, -40, .92, 1], [-480, -60, .75, 0], [-480, -70, .7, 0], [-480, -70, .7, 0], [-480, -70, .7, 0]],
      prompt: [[40, 100, 1, 1], [-200, 110, .92, 1], [-480, 130, .75, 0], [-480, 130, .7, 0], [-480, 130, .7, 0], [-480, 130, .7, 0]],
      c1: [[-230, -110, 1, 1], [60, -60, .7, 0], [60, -60, .6, 0], [60, -60, .6, H], [60, -60, .6, H], [60, -60, .6, H]],
      c2: [[220, -90, 1, 1], [200, -40, .7, 0], [200, -40, .6, 0], [200, -40, .6, H], [200, -40, .6, H], [200, -40, .6, H]],
      c3: [[-200, 150, 1, 1], [100, 120, .7, 0], [100, 120, .6, 0], [100, 120, .6, H], [100, 120, .6, H], [100, 120, .6, H]],
      a: [[60, 100, .6, 0], [140, 0, .85, .95], [-210, 0, 1, 1], [-210, -20, .95, 1], [-330, 10, .82, .25], [-380, 20, .78, 0]],
      b: [[60, 100, .6, 0], [190, 15, .85, .95], [0, 0, 1, 1], [0, -20, .95, 1], [0, -30, 1.1, 1], [0, -50, 1.14, 1]],
      c: [[60, 100, .6, 0], [240, 30, .85, .95], [210, 0, 1, 1], [210, -20, .95, 1], [330, 10, .82, .25], [380, 20, .78, 0]],
      test: [[0, 230, .9, 0], [0, 230, .9, 0], [0, 220, .9, 0], [0, 165, 1, 1], [0, 220, .9, 0], [0, 240, .9, 0]],
      ship: [[0, 250, .9, 0], [0, 250, .9, 0], [0, 250, .9, 0], [0, 250, .9, 0], [0, 175, 1, 1], [0, 165, 1, 1]],
      cd: [[150, 150, 1, 1], [-90, 170, 1, 1], [-330, 160, 1, 0], [-330, 160, 1, 0], [90, 135, 1, 1], [110, 120, 1, 1]],
      ca: [[-170, 40, 1, 1], [120, 110, 1, 1], [100, 80, 1, 1], [260, 90, 1, 0], [260, 90, 1, 0], [260, 90, 1, 0]],
      cu: [[260, 160, 1, 0], [260, 160, 1, 0], [180, 120, 1, 0], [60, 40, 1, 1], [140, -20, 1, 0], [140, -20, 1, 0]],
    };
    const TEXT = [0, 0, 1, 2, 3, 3];
    const n = TEXT.length;
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    let tick = false, cur = -1;
    const update = () => {
      tick = false;
      const r = ais.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      const f = p * (n - 1), i = Math.min(n - 2, Math.floor(f));
      // hold each keyframe for a moment, then glide to the next
      const t = ease(Math.min(1, Math.max(0, (f - i - .2) / .6)));
      els.forEach(({ el, k }) => {
        const a = K[k][i], b = K[k][i + 1];
        const v = a.map((x, m) => x + (b[m] - x) * t);
        el.style.transform = `translate(-50%, -50%) translate(${v[0].toFixed(1)}px, ${v[1].toFixed(1)}px) scale(${v[2].toFixed(3)})`;
        el.style.opacity = v[3].toFixed(3);
      });
      const step = TEXT[Math.round(f)];
      if (step !== cur) { cur = step; stage.dataset.step = step; }
    };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update);
    update();
  }

  /* ---------- FAQ: collapsed by default; the answer wrapper eases open and closed ---------- */
  $$('.faq details').forEach(d => {
    const sum = $('summary', d), p = $('p', d);
    const box = document.createElement('div'); box.className = 'faq-a';
    p.replaceWith(box); box.appendChild(p);
    let anim = null, opening = false;
    const run = (open) => {
      opening = open;
      const from = d.open ? box.getBoundingClientRect().height : 0;   // a closed answer still reports its height
      if (open) d.open = true;
      const to = open ? box.scrollHeight : 0;
      anim && anim.cancel();
      if (reduced) { d.open = open; return; }
      anim = box.animate([{ height: `${from}px`, opacity: open ? 0 : 1 }, { height: `${to}px`, opacity: open ? 1 : 0 }],
        { duration: open ? 520 : 380, easing: 'cubic-bezier(.4, 0, .2, 1)' });
      anim.onfinish = () => { anim = null; if (!open) d.open = false; };
    };
    sum.addEventListener('click', e => { e.preventDefault(); run(anim ? !opening : !d.open); });
  });

  /* ---------- Dot Button: every button gets a dot that grows into a fill on hover ---------- */
  $$('.btn, .dd-feat em').forEach(b => {
    if (!b.querySelector(':scope > .dot')) b.insertAdjacentHTML('beforeend', '<span class="dot" aria-hidden="true"></span>');
  });

  /* ---------- Selected work: endless drag strip with parallax ---------- */
  const cdView = $('.cd-view');
  if (cdView) {
    const src = $$('.cd', cdView);
    const n = src.length;
    const track = $('.cd-track', cdView);
    // three copies so a card is always available on both sides
    for (let c = 0; c < 2; c++) src.forEach(el => track.appendChild(el.cloneNode(true)));
    const els = $$('.cd', track);
    els.forEach((el, j) => { if (j >= n) { el.setAttribute('aria-hidden', 'true'); el.querySelectorAll('a').forEach(a => a.tabIndex = -1); } });
    const total = els.length;
    // the strip spans the full viewport; cards line up with the content column and run off both edges
    let W = 0, L = 0, wide = 0, narrow = 0, gap = 16;
    const measure = () => {
      const vw = cdView.clientWidth;
      L = cdView.parentElement.querySelector('.wrap').getBoundingClientRect().left - cdView.getBoundingClientRect().left;
      W = vw - L;
      const mobile = innerWidth <= 900;
      wide = mobile ? W * .86 : Math.min(W * .62, 920);
      narrow = mobile ? W * .62 : Math.min(W * .3, 440);
      gap = mobile ? 12 : 20;
      cdView.style.setProperty('--cd-wide', `${wide}px`);
    };
    measure();
    let pos = 0, target = 0, vel = 0, dragging = false, startX = 0, startPos = 0, lastX = 0, lastT = 0, moved = 0;
    const step = () => narrow + gap;
    const layout = () => {
      const base = Math.floor(pos), frac = pos - base;
      // card `base` is (1-frac) wide, card base+1 is frac wide; everything else narrow
      const widthOf = k => k === base ? narrow + (wide - narrow) * (1 - frac) : k === base + 1 ? narrow + (wide - narrow) * frac : narrow;
      const xOf = (k) => {
        let x = L - frac * (narrow + gap);       // shift by one narrow slot per unit of pos
        if (k >= base) { for (let m = base; m < k; m++) x += widthOf(m) + gap; }
        else { for (let m = k; m < base; m++) x -= widthOf(m) + gap; }
        return x;
      };
      els.forEach((el, j) => {
        // pick the copy of this element whose virtual index sits nearest the visible window
        const k = j + total * Math.round((pos + 3 - j) / total);
        const w = widthOf(k), x = xOf(k);
        const a = Math.max(0, 1 - Math.abs(k - pos) * 1.6);
        el.style.width = `${w}px`;
        el.style.transform = `translate3d(${x}px,0,0)`;
        el.style.setProperty('--a', a.toFixed(3));
        el.classList.toggle('on', a > .6);
        const img = el.firstElementChild.firstElementChild;
        img.style.transform = `translate3d(${(-(x - L + w / 2 - W * .35) * .06).toFixed(1)}px,0,0) scale(1.04)`;
        el.style.visibility = (x > L + W + 40 || x + w < -40) ? 'hidden' : 'visible';
      });
    };
    let raf = 0;
    const tick = () => {
      raf = 0;
      if (!dragging) {
        const d = target - pos;
        pos += d * 0.12;
        if (Math.abs(d) < 0.0008) pos = target;
      }
      layout();
      if (dragging || pos !== target) raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    cdView.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      dragging = true; moved = 0; startX = lastX = e.clientX; startPos = pos; lastT = performance.now(); vel = 0;
      cdView.classList.add('dragging'); cdView.setPointerCapture(e.pointerId); kick();
    });
    cdView.addEventListener('pointermove', e => {
      if (!dragging) return;
      const now = performance.now();
      vel = (e.clientX - lastX) / Math.max(1, now - lastT); lastX = e.clientX; lastT = now;
      moved = Math.max(moved, Math.abs(e.clientX - startX));
      pos = startPos - (e.clientX - startX) / step();
    });
    const end = () => {
      if (!dragging) return;
      dragging = false; cdView.classList.remove('dragging');
      target = Math.round(pos - (vel * 140) / step());   // a quick flick carries on to the next case
      if (Math.abs(target - startPos) > 3) target = startPos + Math.sign(target - startPos) * 3;
      kick();
    };
    cdView.addEventListener('pointerup', end);
    cdView.addEventListener('pointercancel', end);
    // a click (not a drag) on a narrow card brings it forward
    cdView.addEventListener('click', e => {
      if (moved > 6) { e.preventDefault(); e.stopPropagation(); return; }
      const card = e.target.closest('.cd');
      if (!card || card.classList.contains('on') || e.target.closest('a')) return;
      const j = els.indexOf(card);
      target = j + total * Math.round((pos + 2 - j) / total); kick();
    }, true);
    cdView.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { target = Math.round(target) + 1; kick(); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { target = Math.round(target) - 1; kick(); e.preventDefault(); }
    });
    addEventListener('resize', () => { measure(); layout(); });
    layout();
  }

  /* ---------- reveal on scroll + stat counters ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    const targets = $$('main > section:not(.hero) .wrap > *, .wk, .phase, .stat');
    targets.forEach(el => el.classList.add('rv-in'));
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('seen');
      io.unobserve(en.target);
    }), { rootMargin: '0px 0px -8% 0px' });
    targets.forEach(el => io.observe(el));

    // numbers start at 0 and count up only once they are fully on screen (after the row has faded in)
    const counters = $$('[data-count]');
    counters.forEach(el => { el.textContent = '0+'; });
    const cio = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      cio.unobserve(en.target);
      const el = en.target, end = +el.dataset.count, d = 1800;
      setTimeout(() => {
        const t0 = performance.now();
        const tick = now => {
          const p = Math.min(1, (now - t0) / d), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
          el.textContent = v + '+';
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, 350);
    }), { threshold: 1, rootMargin: '0px 0px -12% 0px' });
    counters.forEach(el => cio.observe(el));
  }
})();
