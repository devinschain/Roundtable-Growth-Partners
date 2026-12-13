/* RGP hero: a glowing round table (the ring), stars, clouds and a team helping each other up the peak. */
(function () {
  var host = document.querySelector('.hero-media');
  if (!host) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv = document.createElement('canvas');
  host.appendChild(cv);
  var ctx = cv.getContext('2d');
  if (!ctx) return;

  var calm = false, W, H, dpr, M = 40, py, px, R, cy, S;
  var layers = {}, cloudSprite, stars = [], clouds = [], seats = [];
  var mx = 0, my = 0, tx = 0, ty = 0, t0 = performance.now(), running = false, raf = 0;

  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }

  /* ridged noise: sum of folded sines, deterministic */
  function ridged(x, seed) {
    var r = rng(seed), v = 0, a = 1, f = 0.004, tot = 0;
    for (var i = 0; i < 6; i++) { var ph = r() * 6.28; v += a * (1 - Math.abs(Math.sin(x * f + ph))); tot += a; a *= 0.5; f *= 2.1; }
    return v / tot;
  }
  var cacheN = {};
  function nz(x, seed) { return ridged(x, seed); }

  function nearY(x) {
    var dx = Math.abs(x - px);
    var peak = py + Math.pow(dx, 0.98) * 1.08 + (nz(x, 11) - 0.5) * 16 * S * Math.min(1, dx / (60 * S));
    var side = H * 0.975 - nz(x * 0.8, 23) * H * 0.075;
    return Math.min(peak, side);
  }
  function midY(x) { return H * 0.905 - nz(x * 0.7, 37) * H * 0.07; }
  function farY(x) { return H * 0.84 - nz(x * 0.5, 51) * H * 0.09; }

  function build() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    var r = host.getBoundingClientRect();
    W = Math.max(320, r.width); H = Math.max(480, r.height);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    calm = host.hasAttribute('data-calm');
    if (calm) {
      S = Math.max(0.7, H / 900); px = W * (W < 760 ? 0.5 : 0.74); R = Math.min(H * 0.5, W * (W < 760 ? 0.5 : 0.25)); cy = H * 0.5; py = cy + R;
    } else {
      S = H / 900; px = W / 2; py = H * 0.815;
      R = Math.min(H * 0.5, W * (W < 700 ? 0.6 : 0.4)); cy = py - R * 0.985;
    }

    /* A: sky */
    var A = mk(W * dpr, H * dpr), a = A.getContext('2d'); a.scale(dpr, dpr);
    var g = a.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#03060a'); g.addColorStop(0.6, '#060b10'); g.addColorStop(1, '#0a1a1f');
    a.fillStyle = g; a.fillRect(0, 0, W, H);
    var gy = calm ? cy : py;
    var gl = a.createRadialGradient(px, gy, 0, px, gy, Math.max(W, H) * (calm ? 0.42 : 0.55));
    gl.addColorStop(0, 'rgba(207,250,251,.55)'); gl.addColorStop(0.08, 'rgba(92,196,200,.30)'); gl.addColorStop(0.35, 'rgba(23,111,115,.14)'); gl.addColorStop(1, 'rgba(3,6,10,0)');
    a.fillStyle = gl; a.fillRect(0, 0, W, H);
    layers.A = A;

    /* B: ring (pre-rendered glow) */
    var B = mk(W * dpr, H * dpr), b = B.getContext('2d'); b.scale(dpr, dpr);
    function ring(rad, lw, alpha, blur) {
      var cg = b.createConicGradient(0, px, cy);
      cg.addColorStop(0.00, 'rgba(227,165,43,' + alpha * 0.75 + ')');
      cg.addColorStop(0.12, 'rgba(240,200,120,' + alpha * 0.85 + ')');
      cg.addColorStop(0.25, 'rgba(225,252,253,' + alpha + ')');
      cg.addColorStop(0.38, 'rgba(92,196,200,' + alpha * 0.9 + ')');
      cg.addColorStop(0.50, 'rgba(23,111,115,' + alpha * 0.8 + ')');
      cg.addColorStop(0.62, 'rgba(60,90,140,' + alpha * 0.5 + ')');
      cg.addColorStop(0.75, 'rgba(36,49,58,' + alpha * 0.28 + ')');
      cg.addColorStop(0.88, 'rgba(120,90,60,' + alpha * 0.4 + ')');
      cg.addColorStop(1.00, 'rgba(227,165,43,' + alpha * 0.75 + ')');
      b.save(); b.globalCompositeOperation = 'lighter'; b.strokeStyle = cg; b.lineWidth = lw; b.shadowColor = 'rgba(92,196,200,.55)'; b.shadowBlur = blur;
      b.beginPath(); b.arc(px, cy, rad, 0, 6.2832); b.stroke(); b.restore();
    }
    ring(R, 14 * S + 4, 0.22, 60 * S + 10);
    ring(R, 5 * S + 1.5, 0.55, 22 * S + 6);
    ring(R, 1.6, 1, 6);
    var o = b.createRadialGradient(px, cy, R * 1.02, px, cy, R * 1.34);
    o.addColorStop(0, 'rgba(92,196,200,.05)'); o.addColorStop(1, 'rgba(92,196,200,0)');
    b.fillStyle = o; b.beginPath(); b.arc(px, cy, R * 1.34, 0, 6.2832); b.fill();
    b.strokeStyle = 'rgba(160,200,205,.10)'; b.lineWidth = 1; b.beginPath(); b.arc(px, cy, R * 1.22, 0, 6.2832); b.stroke();
    var inn = b.createRadialGradient(px, cy, R * 0.2, px, cy, R);
    inn.addColorStop(0, 'rgba(0,0,0,0)'); inn.addColorStop(1, 'rgba(92,196,200,.05)');
    b.fillStyle = inn; b.beginPath(); b.arc(px, cy, R, 0, 6.2832); b.fill();
    layers.B = B;

    if (!calm) {
    /* ridges, built with side margin M so parallax never exposes an edge */
    function ridge(fn, fill, strokeG) {
      var c = mk((W + 2 * M) * dpr, H * dpr), x = c.getContext('2d'); x.scale(dpr, dpr); x.translate(M, 0);
      x.beginPath(); x.moveTo(-M, H + 4);
      for (var i = -M; i <= W + M; i += 3) x.lineTo(i, fn(i));
      x.lineTo(W + M, H + 4); x.closePath(); x.fillStyle = fill; x.fill();
      if (strokeG) { x.strokeStyle = strokeG(x); x.lineWidth = 1.4; x.beginPath(); for (var j = -M; j <= W + M; j += 2) { if (j === -M) x.moveTo(j, fn(j)); else x.lineTo(j, fn(j)); } x.stroke(); }
      return { c: c, x: x };
    }
    var far = ridge(farY, (function () { var gg = a.createLinearGradient(0, H * 0.7, 0, H); gg.addColorStop(0, 'rgba(40,66,74,.55)'); gg.addColorStop(1, 'rgba(10,20,25,.95)'); return gg; })());
    var mid = ridge(midY, (function () { var gg = a.createLinearGradient(0, H * 0.8, 0, H); gg.addColorStop(0, '#0b161b'); gg.addColorStop(1, '#05090c'); return gg; })());
    var C = mk((W + 2 * M) * dpr, H * dpr), cc = C.getContext('2d');
    cc.drawImage(far.c, 0, 0); cc.drawImage(mid.c, 0, 0); layers.C = C;

    var near = ridge(nearY, '#020406', function (x) { var gg = x.createLinearGradient(M + px - W * 0.22, 0, M + px + W * 0.22, 0); gg.addColorStop(0, 'rgba(207,250,251,0)'); gg.addColorStop(0.5, 'rgba(225,252,253,.7)'); gg.addColorStop(1, 'rgba(207,250,251,0)'); return gg; });
    /* the team: a chain of figures helping each other up the left slope */
    var x = near.x; x.fillStyle = '#010203'; x.strokeStyle = '#010203'; x.lineCap = 'round'; x.lineJoin = 'round';
    var u = Math.max(0.95, S * 1.5), step = 21 * u;
    function figure(fx, lean, reachUp, reachDown, crouch) {
      var fy = nearY(fx) + 1, hgt = (crouch ? 17 : 22) * u, hx = fx + lean * u;
      x.lineWidth = 3.4 * u;
      x.beginPath(); x.moveTo(fx - 3 * u, fy); x.lineTo(fx, fy - hgt * 0.45); x.lineTo(fx + 3.5 * u, fy); x.stroke();
      x.lineWidth = 4.6 * u;
      x.beginPath(); x.moveTo(fx, fy - hgt * 0.45); x.lineTo(hx, fy - hgt); x.stroke();
      x.beginPath(); x.arc(hx + lean * 0.15 * u, fy - hgt - 4.2 * u, 3.9 * u, 0, 6.2832); x.fill();
      x.lineWidth = 2.6 * u;
      if (reachUp) { x.beginPath(); x.moveTo(hx, fy - hgt * 0.9); x.lineTo(hx + reachUp[0] * u, fy - hgt * 0.9 + reachUp[1] * u); x.stroke(); }
      if (reachDown) { x.beginPath(); x.moveTo(hx, fy - hgt * 0.85); x.lineTo(hx + reachDown[0] * u, fy - hgt * 0.85 + reachDown[1] * u); x.stroke(); }
    }
    figure(px + 2 * u, 0, null, [-13, 9], false);
    figure(px - step, 3, [12, -10], [-12, 8], true);
    figure(px - 2 * step, 3.5, [12, -9], [-12, 8], true);
    figure(px - 3 * step, 4, [12, -9], null, true);
    figure(px + 30 * u, -2, null, null, false);
    layers.D = near.c;

    }
    /* cloud sprite */
    var cs = mk(520, 190), c2 = cs.getContext('2d'), rr = rng(7);
    for (var i = 0; i < 22; i++) {
      var cx2 = 60 + rr() * 400, cy2 = 70 + rr() * 80, rad = 36 + rr() * 54, al = 0.05 + rr() * 0.11;
      var cg2 = c2.createRadialGradient(cx2, cy2, 0, cx2, cy2, rad);
      cg2.addColorStop(0, 'rgba(205,228,232,' + al + ')'); cg2.addColorStop(1, 'rgba(205,228,232,0)');
      c2.fillStyle = cg2; c2.fillRect(cx2 - rad, cy2 - rad, rad * 2, rad * 2);
    }
    cloudSprite = cs;
    var rc = rng(5); clouds = [];
    for (var k = 0; k < 9; k++) clouds.push({ x: rc() * (W + 500) - 250, y: H * (0.835 + rc() * 0.11), s: (0.8 + rc() * 1.2) * Math.max(0.7, S), v: (6 + rc() * 10) * (k % 2 ? 1 : -1) * 0.6, a: 0.28 + rc() * 0.32 });

    var rs = rng(3); stars = [];
    var n = Math.round(W * H / 5500);
    for (var s = 0; s < n; s++) stars.push({ x: rs() * W, y: rs() * H * 0.85, r: 0.3 + rs() * 1.1, p: rs() * 6.28, f: 0.4 + rs() * 1.6, a: 0.25 + rs() * 0.75 });
    seats = []; var names = 7;
    for (var q = 0; q < names; q++) seats.push({ a: -1.5708 + q * 6.2832 / names, you: q === names - 1 });
  }

  function frame(now) {
    var t = (now - t0) / 1000;
    var fade = reduce ? 1 : ease(t / 2.4), ringA = reduce ? 1 : ease((t - 0.5) / 2.2), seatA = reduce ? 1 : ease((t - 1.6) / 1.6);
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.globalAlpha = 1; ctx.drawImage(layers.A, 0, 0);
    ctx.globalAlpha = fade;
    var D = dpr, sy = Math.min(window.scrollY || 0, H * 1.3);
    /* stars */
    ctx.fillStyle = '#e8f6f7';
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i], tw = 0.55 + 0.45 * Math.sin(t * s.f + s.p);
      ctx.globalAlpha = fade * s.a * tw;
      var sx = (s.x + mx * 5 * s.r) * D, syy = (s.y + my * 3 * s.r + sy * 0.05 * s.r) * D, sz = Math.max(1, s.r * D);
      ctx.fillRect(sx, syy, sz, sz);
    }
    /* ring + seats */
    var breath = 0.9 + 0.1 * Math.sin(t * 0.7);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = ringA * breath; ctx.drawImage(layers.B, mx * 8 * D, (my * 4 + sy * 0.22) * D);
    for (var q = 0; q < seats.length; q++) {
      var st = seats[q], ang = st.a + t * 0.035;
      var x = px + Math.cos(ang) * R + mx * 8, y = cy + Math.sin(ang) * R + my * 4 + sy * 0.22;
      var pulse = 0.7 + 0.3 * Math.sin(t * 1.3 + q * 1.7);
      var rad = (st.you ? 16 : 11) * Math.max(0.8, S) * (0.9 + 0.2 * pulse);
      var g = ctx.createRadialGradient(x * D, y * D, 0, x * D, y * D, rad * D);
      var col = st.you ? '255,196,80' : '150,235,240';
      g.addColorStop(0, 'rgba(' + col + ',' + (0.95 * seatA) + ')'); g.addColorStop(0.25, 'rgba(' + col + ',' + (0.35 * seatA) + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
      ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect((x - rad) * D, (y - rad) * D, rad * 2 * D, rad * 2 * D);
    }
    ctx.globalCompositeOperation = 'source-over';
    /* ridges, clouds, foreground */
    ctx.globalAlpha = fade;
    if (layers.C) ctx.drawImage(layers.C, (-M + mx * 8) * D, sy * 0.1 * D);
    for (var c = 0; layers.C && c < clouds.length; c++) {
      var cl = clouds[c]; if (!reduce) { cl.x += cl.v * 0.016; if (cl.x > W + 260) cl.x = -520 * cl.s; if (cl.x < -520 * cl.s - 20) cl.x = W + 260; }
      ctx.globalAlpha = fade * cl.a;
      ctx.drawImage(cloudSprite, (cl.x + mx * 12) * D, cl.y * D - 95 * cl.s * D, 520 * cl.s * D, 190 * cl.s * D);
    }
    ctx.globalAlpha = fade;
    if (layers.D) ctx.drawImage(layers.D, (-M + mx * 14) * D, 0);
    /* low clouds in front of the foreground, for depth */
    ctx.globalAlpha = fade * 0.3;
    for (var c2 = 0; layers.D && c2 < 3; c2++) {
      var cl2 = clouds[c2 * 3]; ctx.drawImage(cloudSprite, ((cl2.x * 1.3) % (W + 500) - 250 + mx * 18) * D, (H * 0.955) * D - 60 * D, 520 * 1.1 * D, 190 * 0.7 * D);
    }
    ctx.globalAlpha = 1;
    if (running && !reduce) raf = requestAnimationFrame(frame);
  }

  function start() { if (running || reduce) return; running = true; raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  build();
  frame(performance.now() + (reduce ? 99999 : 0));
  if (!reduce) {
    start();
    new IntersectionObserver(function (e) { e[0].isIntersecting ? start() : stop(); }, { threshold: 0.01 }).observe(host);
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    if (matchMedia('(pointer:fine)').matches) window.addEventListener('pointermove', function (e) { tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });
  }
  var rz; new ResizeObserver(function () { clearTimeout(rz); rz = setTimeout(function () { build(); if (reduce || !running) frame(performance.now() + (reduce ? 99999 : 0)); }, 120); }).observe(host);
  host.classList.add('ready');
})();
