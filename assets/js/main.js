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
    const z = zones.find(z => { const r = z.el.getBoundingClientRect(); return r.top <= y && r.bottom > y; }) || zones[0];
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
  $$('.chal-row[data-situation]').forEach(a => a.addEventListener('click', () => {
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
  const panel = $('#hw-panel');
  if (panel) {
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
    const tabs = $$('.hw-tab');
    const render = (focusSel) => {
      panel.innerHTML = views[st.t]();
      panel.setAttribute('aria-labelledby', tabs[st.t].id);
      if (focusSel) { const el = $(focusSel, panel); el && el.focus({ preventScroll: true }); }
    };
    const selectTab = (i, focus) => {
      st.t = i;
      tabs.forEach((t, n) => {
        t.classList.toggle('on', n === i);
        t.setAttribute('aria-selected', String(n === i));
        t.tabIndex = n === i ? 0 : -1;
      });
      if (focus) tabs[i].focus();
      render();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => selectTab(i));
      t.addEventListener('keydown', e => {
        const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); selectTab((i + k + tabs.length) % tabs.length, true); }
      });
    });
    panel.addEventListener('click', e => {
      const role = e.target.closest('[data-role]'), f = e.target.closest('[data-f]'), s = e.target.closest('[data-s]');
      if (role) { st.role = role.dataset.role; render(`[data-role="${st.role}"]`); }
      else if (f) { st.f = +f.dataset.f; render(`[data-f="${st.f}"]`); }
      else if (s) { st.s = s.dataset.s === 'next' ? Math.min(3, st.s + 1) : 1; render('[data-s]'); }
    });
    render();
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
    const set = reviews.map(card).join('');
    // two identical sets → translateX(-50%) loops seamlessly; the copy is hidden from assistive tech
    track.innerHTML = `<div class="rv-set">${set}</div><div class="rv-set" aria-hidden="true">${set}</div>`;
    // the copy stays hoverable but out of the tab order
    $$('.rv-set:last-child a, .rv-set:last-child button, .rv-set:last-child [tabindex]', track).forEach(n => n.setAttribute('tabindex', '-1'));
    loop.style.setProperty('--rv-dur', `${reviews.length * 6.5}s`);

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
    const stop = (el) => {
      el.classList.remove('playing', 'active');
      const f = el.querySelector('.rv-frame');
      const snd = $('.rv-sound', el);
      snd.setAttribute('aria-pressed', 'false'); snd.setAttribute('aria-label', 'Turn sound on');
      if (f) setTimeout(() => { if (!el.classList.contains('active') && !el.matches(':hover')) f.remove(); }, 450);
    };

    window.addEventListener('message', e => {
      if (!/^https:\/\/player\.vimeo\.com$/.test(e.origin)) return;
      let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
      if (!d || (d.event !== 'play' && d.event !== 'playing' && d.event !== 'timeupdate')) return;
      const f = $$('.rv-frame', track).find(x => x.contentWindow === e.source);
      if (f) f.closest('.rv').classList.add('playing');
    });

    let hovered = 0;
    const pause = (on) => loop.classList.toggle('paused', on || !!loop.querySelector('.rv.active'));
    const live = $$('.rv', track);
    live.forEach(el => {
      el.addEventListener('mouseenter', () => { hovered++; pause(true); if (el.dataset.v) start(el); });
      el.addEventListener('mouseleave', () => { hovered = Math.max(0, hovered - 1); if (el.dataset.v) stop(el); pause(hovered > 0); });
    });
    // keyboard + touch: focus / tap a video card to play it, tap again (or elsewhere) to stop
    $$('.rv-video', track).forEach(el => {
      el.addEventListener('click', e => {
        if (e.target.closest('a, .rv-sound') || window.matchMedia('(hover: hover)').matches) return;
        const on = !el.classList.contains('active');
        $$('.rv.active', track).forEach(o => o !== el && stop(o));
        if (on) { el.classList.add('active'); start(el); } else stop(el);
        pause(on);
      });
      el.addEventListener('keydown', e => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target === el) {
          e.preventDefault();
          const on = !el.classList.contains('active');
          if (on) { el.classList.add('active'); start(el); } else stop(el);
          pause(on);
        }
      });
    });
    document.addEventListener('click', e => {
      if (e.target.closest('.rv-video')) return;
      $$('.rv.active', track).forEach(stop); pause(hovered > 0);
    });

    track.addEventListener('click', e => {
      const b = e.target.closest('.rv-sound');
      if (!b) return;
      e.stopPropagation();
      const el = b.closest('.rv'), f = el.querySelector('.rv-frame');
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
      if (!f) { start(el); return; }
      vimeo(f, 'setMuted', !on);
      vimeo(f, 'setVolume', on ? 1 : 0);
      vimeo(f, 'play');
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

  /* ---------- Process: sticky rail, active step, floating-icon parallax ---------- */
  const lc = $('#process');
  if (lc) {
    const steps = $$('.lc-step', lc);
    const items = $$('.lc-rail li', lc);
    const rail = $('.lc-rail ol', lc);
    const floatHost = $('.lc-hero', lc);
    const setActive = (i) => items.forEach((li, n) => li.classList.toggle('on', n === i));
    setActive(0);

    // entrance
    const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: 0.25 });
    steps.forEach(s => seen.observe(s));
    if (reduced) steps.forEach(s => s.classList.add('in'));

    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight, mid = vh * 0.5;
      // active step = the one crossing the middle of the viewport
      let active = 0;
      steps.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.top <= mid) active = i; });
      setActive(active);
      // progress line through the whole section
      const r = lc.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (mid - r.top) / Math.max(1, r.height - vh * 0.5)));
      rail.style.setProperty('--lc-p', p.toFixed(4));
      // icons drift at different speeds while step 1 is on screen
      if (!reduced && floatHost) {
        const fr = floatHost.getBoundingClientRect();
        if (fr.bottom > 0 && fr.top < vh) floatHost.style.setProperty('--lc-py', `${(-(fr.top + fr.height / 2 - vh / 2) * 0.35).toFixed(1)}px`);
      }
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ---------- decrypted-text hover: letters scramble, then resolve left to right ---------- */
  const DX = '.btn, .lnk, .chal-cta, .ftr-col a, .ftr-bot > a, .people a';
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*+=?';
  const rnd = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
  const escHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const decrypt = (el) => {
    const dx = el._dx;
    if (!dx || el._dxRun || reduced) return;
    el._dxRun = true;
    const text = dx.dataset.text, len = text.length;
    dx.style.width = `${dx.getBoundingClientRect().width}px`;       // no layout jitter while scrambling
    const step = Math.max(1, Math.ceil(len / 14));                   // ~14 ticks whatever the length
    let shown = 0;
    const tick = () => {
      if (shown >= len) { dx.textContent = text; dx.style.width = ''; el._dxRun = false; return; }
      let out = escHtml(text.slice(0, shown));
      let enc = '';
      for (let i = shown; i < len; i++) enc += text[i] === ' ' ? ' ' : rnd();
      dx.innerHTML = `${out}<span class="dx-enc">${escHtml(enc)}</span>`;
      shown += step;
      setTimeout(tick, 42);
    };
    tick();
  };
  const dxSetup = (root = document) => {
    const els = $$(DX, root);
    if (root.matches && root.matches(DX)) els.push(root);
    els.forEach(el => {
      if (el._dx || el.closest('.hdr')) return;                       // the navbar keeps plain text
      const node = [...el.childNodes].find(n => n.nodeType === 3 && n.nodeValue.trim());
      if (!node) return;
      const text = node.nodeValue.trim();
      const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = text;
      const dx = document.createElement('span'); dx.className = 'dx'; dx.setAttribute('aria-hidden', 'true');
      dx.dataset.text = text; dx.textContent = text;
      node.replaceWith(sr, dx);
      el._dx = dx;
      el.addEventListener('mouseenter', () => decrypt(el));
      el.addEventListener('focus', () => decrypt(el));
    });
  };
  dxSetup();
  const hwp = $('#hw-panel');
  if (hwp) new MutationObserver(() => dxSetup(hwp)).observe(hwp, { childList: true });

  /* ---------- page progress rail: Services → FAQ ---------- */
  const prail = $('.page-rail');
  if (prail) {
    const secs = $$('.page-rail a', prail).map(a => document.querySelector(a.getAttribute('href')));
    const lis = $$('.page-rail li', prail);
    const list = $('ol', prail);
    let tick = false;
    const upd = () => {
      tick = false;
      const vh = innerHeight, mid = vh * 0.45;
      const first = secs[0].getBoundingClientRect(), last = secs[secs.length - 1].getBoundingClientRect();
      prail.classList.toggle('show', first.top <= mid && last.bottom >= mid);
      let on = 0;
      secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= mid) on = i; });
      lis.forEach((li, i) => li.classList.toggle('on', i === on));
      const p = Math.min(1, Math.max(0, (mid - first.top) / Math.max(1, last.bottom - first.top)));
      list.style.setProperty('--lc-p', p.toFixed(4));
    };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener('resize', upd);
    upd();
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

    const cio = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      cio.unobserve(en.target);
      const el = en.target, end = +el.dataset.count, t0 = performance.now(), d = 1200;
      const tick = now => {
        const p = Math.min(1, (now - t0) / d), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
        el.textContent = v + '+';
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }), { threshold: .6 });
    $$('[data-count]').forEach(el => cio.observe(el));
  }
})();
