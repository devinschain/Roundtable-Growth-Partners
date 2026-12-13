/* RGP scroll experience (no dependencies): reveals, split headlines, pinned steps, orbiting seats,
   drawn paths, spotlight cards, magnetic buttons, cursor ring, page fades. Everything degrades to plain content. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && matchMedia('(pointer:fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  var root = document.documentElement;
  var isDesk = function () { return window.innerWidth > 900; };

  /* page fade in / out between pages */
  if (!reduce) {
    document.body.classList.add('pg-in');
    window.addEventListener('pageshow', function (e) { if (e.persisted) document.body.classList.remove('pg-out'); });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
      var u = new URL(a.href, location.href);
      if (u.origin !== location.origin || !/\.html$|\/$/.test(u.pathname) || (u.pathname === location.pathname && u.hash)) return;
      e.preventDefault(); document.body.classList.add('pg-out');
      setTimeout(function () { location.href = a.href; }, 260);
    });
  }

  /* 1. split headlines into words (screen readers still read the original) */
  $$('main h2').forEach(function (h) {
    if (h.closest('.cta-band') || h.classList.contains('split')) return;
    var label = h.textContent.replace(/\s+/g, ' ').trim(), i = 0;
    $$('*', h).concat([h]).forEach(function (el) {
      [].slice.call(el.childNodes).forEach(function (n) {
        if (n.nodeType !== 3 || !n.nodeValue.trim()) return;
        var frag = document.createDocumentFragment();
        n.nodeValue.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
          var s = document.createElement('i'); s.textContent = part; s.style.setProperty('--i', i++);
          w.appendChild(s); frag.appendChild(w);
        });
        el.replaceChild(frag, n);
      });
    });
    h.setAttribute('aria-label', label); h.classList.add('split');
  });

  /* 2. reveal targets */
  var rv = [];
  function mark(sel, o) {
    $$(sel).forEach(function (el) {
      if (el.dataset.rv) return;
      var sibs = el.parentNode ? [].filter.call(el.parentNode.children, function (c) { return c.matches(sel); }) : [el];
      var k = Math.max(0, sibs.indexOf(el));
      el.dataset.rv = '1';
      el.style.setProperty('--x', o.x ? (typeof o.x === 'function' ? o.x(k, sibs.length) : o.x) : '0px');
      el.style.setProperty('--y', o.y || '36px');
      el.style.setProperty('--s', o.s || '1');
      el.style.setProperty('--d', (k * (o.stagger || 0.09)) + 's');
      rv.push(el);
    });
  }
  mark('.pas-col', { x: function (k, n) { return (k - (n - 1) / 2) * 80 + 'px'; }, y: '30px', stagger: .12 });
  mark('.m', { y: '50px', stagger: .13 });
  mark('.ai-card', { y: '50px', stagger: .12 });
  mark('.seat', { y: '44px', stagger: .08 });
  mark('.cs-tcard', { y: '50px', stagger: .12 });
  mark('.aud a', { y: '44px', stagger: .14 });
  mark('.card, .offer, .step', { y: '44px', stagger: .1 });
  mark('.stage', { y: '40px', stagger: .08 });
  mark('.tpl div', { y: '30px', stagger: .06 });
  mark('.res-card', { y: '50px', stagger: .12 });
  mark('.cs-body', { y: '40px' });
  mark('.cs-stats-lg', { y: '30px' });
  mark('.stagelist li', { x: '34px', y: '0px', stagger: .1 });
  mark('.head .lead, .story p, .story .btn, .more, .quote-band blockquote, .quote-band cite, .quote-note', { y: '26px', stagger: .08 });
  mark('.watch-video, .story figure, .flow-fig', { y: '34px', s: '.94' });
  mark('.ai-tiles, .ai-cap', { y: '24px' });
  mark('.rt', { s: '.88', y: '0px' });

  function inView(els, cb, th) {
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(cb); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { cb(e.target); io.unobserve(e.target); } }); }, { threshold: th || 0.14, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }
  inView(rv, function (el) { el.classList.add('in'); setTimeout(function () { el.style.setProperty('--d', '0s'); }, 1700); });
  inView($$('h2.split'), function (h) { h.classList.add('in'); }, 0.3);
  $$('.m .ico').forEach(function (s) { s.parentNode.classList.add('has-ico'); });

  /* 3. AI test squares light up in a wave, a few turn amber */
  var tiles = $$('.ai-tiles i');
  if (tiles.length) inView([$('.ai-tiles')], function () {
    var wins = { 4: 1, 11: 1, 17: 1, 23: 1, 30: 1 };
    tiles.forEach(function (t, i) { setTimeout(function () { t.classList.add('lit'); if (wins[i]) setTimeout(function () { t.classList.add('win'); }, 900); }, i * 55); });
  }, 0.4);

  /* 4. spotlight cards + magnetic buttons + cursor ring */
  $$('.pas-col,.m,.p,.ai-card,.aud a,.cs-tcard,.seat,.stage,.card,.offer,.res-card,.tpl div,.cs-body').forEach(function (c) { c.classList.add('glass'); });
  if (fine && !reduce) {
    document.addEventListener('pointermove', function (e) {
      var c = e.target.closest && e.target.closest('.glass'); if (!c) return;
      var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
    $$('.btn').forEach(function (b) {
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left) / r.width - .5) * 10 + 'px,' + ((e.clientY - r.top) / r.height - .5) * 8 + 'px)'; });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
    var ring = document.createElement('div'); ring.className = 'cur'; ring.setAttribute('aria-hidden', 'true'); document.body.appendChild(ring);
    var cx = -100, cy = -100, tx = -100, ty = -100, shown = false;
    window.addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; if (!shown) { shown = true; ring.classList.add('on'); cx = tx; cy = ty; } }, { passive: true });
    document.addEventListener('pointerover', function (e) { ring.classList.toggle('big', !!(e.target.closest && e.target.closest('a,button,.glass,summary'))); });
    (function loop() { cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18; ring.style.transform = 'translate3d(' + (cx - 16) + 'px,' + (cy - 16) + 'px,0)'; requestAnimationFrame(loop); })();
  }

  /* 5. pinned steps */
  var track = $('.pin-track'), cards = $$('.pin-track .p'), navs = $$('.pin-nav li'), bar = $('.pin-bar i');
  function setStep(n) {
    cards.forEach(function (c, i) { c.classList.toggle('active', i === n); c.classList.toggle('past', i < n); });
    navs.forEach(function (l, i) { l.classList.toggle('on', i === n); l.classList.toggle('done', i < n); });
  }
  function pinMode() { root.classList.toggle('pin-on', !!track && isDesk() && !reduce); }
  pinMode(); setStep(0);
  navs.forEach(function (l, i) {
    l.addEventListener('click', function () {
      if (!root.classList.contains('pin-on')) return;
      var top = track.getBoundingClientRect().top + window.scrollY, span = track.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + span * (i + 0.5) / cards.length, behavior: 'smooth' });
    });
  });

  /* 6. round table: seats arrive, then orbit with scroll */
  var rt = $('.rt'), seats = $$('.rt-seat');
  var base = seats.map(function (g) { var c = g.querySelector('circle'), x = +c.getAttribute('cx'), y = +c.getAttribute('cy'); return { a: Math.atan2(y - 230, x - 230), x: x, y: y }; });
  seats.forEach(function (g, i) { g.style.setProperty('--sd', (0.35 + i * 0.13) + 's'); });
  if (rt) inView([rt], function () { rt.classList.add('seated'); }, 0.25);

  /* 7. drawn path: the stage list line grows with scroll */
  var sl = $('.stagelist'), slItems = $$('.stagelist li');

  /* 8. scroll loop */
  var hero = $('.hero-center .hero-inner'), pars = $$('[data-par]'), ticking = false;
  function update() {
    ticking = false;
    var sy = window.scrollY, vh = window.innerHeight;
    if (hero && !reduce) { hero.style.opacity = String(1 - clamp(sy / (vh * 0.62))); hero.style.transform = 'translate3d(0,' + (sy * 0.26).toFixed(1) + 'px,0)'; }
    if (track && root.classList.contains('pin-on')) {
      var r = track.getBoundingClientRect(), p = clamp(-r.top / Math.max(1, track.offsetHeight - vh));
      setStep(Math.min(cards.length - 1, Math.floor(p * cards.length)));
      if (bar) bar.style.transform = 'scaleY(' + (0.06 + 0.94 * p).toFixed(3) + ')';
    } else if (cards.length) cards.forEach(function (c) { c.classList.add('active'); c.classList.remove('past'); });
    if (rt && !reduce) {
      var rr = rt.getBoundingClientRect(), off = ((rr.top + rr.height / 2 - vh / 2) / vh) * -1.5;
      seats.forEach(function (g, i) { var b = base[i], a = b.a + off; g.setAttribute('transform', 'translate(' + (230 + 172 * Math.cos(a) - b.x).toFixed(1) + ' ' + (230 + 172 * Math.sin(a) - b.y).toFixed(1) + ')'); });
    }
    if (sl) {
      var s = sl.getBoundingClientRect(), pp = clamp((vh * 0.72 - s.top) / Math.max(1, s.height));
      sl.style.setProperty('--prog', pp.toFixed(3));
      slItems.forEach(function (li, i) { li.classList.toggle('lit', pp > (i + 0.35) / slItems.length); });
    }
    if (!reduce) pars.forEach(function (el) { var r2 = el.getBoundingClientRect(), k = parseFloat(el.dataset.par) || 0.06; el.style.setProperty('--py', (((r2.top + r2.height / 2) - vh / 2) * -k).toFixed(1) + 'px'); });
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', function () { pinMode(); update(); });
  update();
})();
