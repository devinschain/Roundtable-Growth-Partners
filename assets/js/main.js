/* Roundtable Growth Partners: shared behaviour. No dependencies. */
(function () {
  var C = window.RGP || {};
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.dataLayer = window.dataLayer || [];

  /* ---- tracking helper: pushes to dataLayer (GTM/GA4 picks these up) ---- */
  function track(name, data) {
    var o = { event: name }; for (var k in data) o[k] = data[k];
    window.dataLayer.push(o);
  }
  window.rgpTrack = track;
  if (C.GTM_ID) {
    (function (w, d, s, l, i) { w[l] = w[l] || []; w[l].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
      var f = d.getElementsByTagName(s)[0], j = d.createElement(s); j.async = true;
      j.src = 'https://www.googletagmanager.com/gtm.js?id=' + i; f.parentNode.insertBefore(j, f);
    })(window, document, 'script', 'dataLayer', C.GTM_ID);
  }

  /* ---- where did this visitor come from? keep it for the whole visit ---- */
  var q = new URLSearchParams(location.search), src = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'org', 'event', 'ref'].forEach(function (k) { if (q.get(k)) src[k] = q.get(k); });
  try {
    if (Object.keys(src).length) sessionStorage.setItem('rgp_src', JSON.stringify(src));
    else src = JSON.parse(sessionStorage.getItem('rgp_src') || '{}');
  } catch (e) {}
  window.rgpSource = function () {
    var s = src.org ? 'network:' + src.org : src.event ? 'event:' + src.event : src.utm_source ? src.utm_source : (document.referrer ? new URL(document.referrer).hostname : 'direct');
    return s;
  };

  /* ---- nav ---- */
  var b = document.querySelector('.menu'), n = document.getElementById('nav');
  if (b && n) {
    b.addEventListener('click', function () { var o = n.classList.toggle('open'); b.setAttribute('aria-expanded', o); });
    n.addEventListener('click', function (e) { if (e.target.tagName === 'A') { n.classList.remove('open'); b.setAttribute('aria-expanded', false); } });
  }
  var hdr = document.querySelector('header.site');
  function sc() { if (hdr) hdr.classList.toggle('scrolled', window.scrollY > 30); }
  addEventListener('scroll', sc, { passive: true }); sc();

  /* ---- booking links: scheduler if configured, otherwise the contact form ---- */
  document.querySelectorAll('[data-book]').forEach(function (a) {
    if (C.BOOKING_URL) { a.href = C.BOOKING_URL; a.target = '_blank'; a.rel = 'noopener'; }
    a.addEventListener('click', function () { track('book_call_click', { location: a.getAttribute('data-book') || 'page', page: location.pathname }); });
  });
  document.querySelectorAll('[data-track]').forEach(function (a) {
    a.addEventListener('click', function () { track('cta_click', { cta: a.getAttribute('data-track'), page: location.pathname }); });
  });
  document.querySelectorAll('.bookslot').forEach(function (el) { if (!C.BOOKING_URL) el.classList.add('hidden'); });
  document.querySelectorAll('[data-booking-embed]').forEach(function (el) {
    if (C.BOOKING_URL) { var f = document.createElement('iframe'); f.src = C.BOOKING_URL; f.title = 'Book a call'; f.loading = 'lazy'; f.style.cssText = 'width:100%;height:680px;border:0;border-radius:16px'; el.appendChild(f); }
  });

  /* ---- scroll reveals (content is visible without JS) ---- */
  var rv = [].slice.call(document.querySelectorAll('.rv'));
  if (reduce || !('IntersectionObserver' in window)) rv.forEach(function (e) { e.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    rv.forEach(function (e) { io.observe(e); });
  }

  /* ---- scorecard: filter tabs, dot field, count-up ---- */
  var sco = document.querySelector('.score');
  if (sco) {
    var tabs = sco.querySelectorAll('.tabs button'), rows = sco.querySelectorAll('.row');
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (x) { x.setAttribute('aria-selected', x === t); });
        var f = t.getAttribute('data-f');
        rows.forEach(function (r) { r.hidden = !(f === 'all' || r.getAttribute('data-k') === f); });
        track('scorecard_filter', { filter: f });
      });
    });
    var dots = sco.querySelector('.dots');
    if (dots) {
      /* 50 sample ideas: 5 fund first, 11 pilot with care, 19 park, 15 stop */
      var plan = [].concat(rep('f', 5), rep('p', 11), rep('k', 19), rep('s', 15));
      plan.forEach(function (c, i) { var d = document.createElement('i'); d.className = ''; d.setAttribute('data-c', c); dots.appendChild(d); });
      var ds = dots.querySelectorAll('i');
      var paint = function () { ds.forEach(function (d, i) { setTimeout(function () { d.className = d.getAttribute('data-c') === 's' ? '' : d.getAttribute('data-c'); }, reduce ? 0 : i * 22); }); };
      if ('IntersectionObserver' in window && !reduce) {
        var o2 = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { paint(); o2.disconnect(); } }, { threshold: .3 }); o2.observe(dots);
      } else paint();
    }
    function rep(c, n) { var a = []; for (var i = 0; i < n; i++) a.push(c); return a; }
    sco.querySelectorAll('[data-count]').forEach(function (el) {
      var to = +el.getAttribute('data-count');
      if (reduce || !('IntersectionObserver' in window)) { el.textContent = to; return; }
      el.textContent = '0';
      var o3 = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return; o3.disconnect();
        var t0 = performance.now();
        (function step(now) { var p = Math.min(1, (now - t0) / 1200); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(t0);
      }, { threshold: .5 }); o3.observe(el);
    });
  }

  /* ---- weight bars animate in ---- */
  document.querySelectorAll('.weights').forEach(function (w) {
    if (reduce || !('IntersectionObserver' in window)) { w.classList.add('in'); return; }
    var o4 = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { w.classList.add('in'); o4.disconnect(); } }, { threshold: .3 }); o4.observe(w);
  });

  /* ---- network page: "For members of [organization]" ---- */
  var orgEl = document.querySelectorAll('[data-org]');
  if (orgEl.length) {
    var org = (q.get('org') || '').replace(/[<>]/g, '').slice(0, 60);
    orgEl.forEach(function (el) { el.textContent = org || 'your community'; });
    document.querySelectorAll('[data-org-link]').forEach(function (a) { if (org) a.href = a.getAttribute('href') + (a.href.indexOf('?') > -1 ? '&' : '?') + 'org=' + encodeURIComponent(org); });
  }
  document.querySelectorAll('[data-pass-src]').forEach(function (a) {
    var s = Object.keys(src).map(function (k) { return k + '=' + encodeURIComponent(src[k]); }).join('&');
    if (s) a.href += (a.href.indexOf('?') > -1 ? '&' : '?') + s;
  });

  /* ---- forms ---- */
  window.rgpSubmit = function (form, payload, done) {
    payload.source = window.rgpSource(); payload.page = location.pathname; payload.org = src.org || ''; payload.sent_at = new Date().toISOString();
    if (C.FORM_ENDPOINT) {
      fetch(C.FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) })
        .then(function (r) { if (!r.ok) throw 0; done(true); }).catch(function () { mailFallback(payload); done(false); });
    } else { mailFallback(payload); done(false); }
  };
  function mailFallback(p) {
    var lines = Object.keys(p).filter(function (k) { return p[k] && k !== 'website'; }).map(function (k) { return k.replace(/_/g, ' ') + ': ' + p[k]; });
    var s = encodeURIComponent((p.subject || 'Growth conversation') + ' (' + (p.name || 'website') + ')');
    location.href = 'mailto:' + (C.EMAIL || '') + '?subject=' + s + '&body=' + encodeURIComponent(lines.join('\n'));
  }
  document.querySelectorAll('form[data-rgp-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (f.website && f.website.value) return; /* honeypot */
      var p = {}; new FormData(f).forEach(function (v, k) { p[k] = v; });
      p.form = f.getAttribute('data-rgp-form');
      var btn = f.querySelector('button[type=submit]'); if (btn) { btn.disabled = true; btn.textContent = 'Sending'; }
      window.rgpSubmit(f, p, function () {
        track('form_submit', { form: p.form, role: p.role || '', source: window.rgpSource() });
        f.classList.add('sent'); if (btn) { btn.disabled = false; }
      });
    });
    var started = false;
    f.addEventListener('focusin', function () { if (!started) { started = true; track('form_start', { form: f.getAttribute('data-rgp-form') }); } });
  });

  var y = document.getElementById('y'); if (y) y.textContent = new Date().getFullYear();
})();
