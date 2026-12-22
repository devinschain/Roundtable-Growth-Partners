/* Growth Opportunity Diagnostic: 14 questions, about 4 minutes. Scores run in the browser. */
(function () {
  var root = document.getElementById('dx'); if (!root) return;
  var track = window.rgpTrack || function () {};

  var PROFILE = [
    { id: 'role', q: 'Which best describes you?', why: 'We use this to point you to the right next step.', opts: [
      ['Investor: private equity, family office or sponsor', 'investor'], ['Owner or executive of a company', 'operator'], ['Advisor, agency or other partner', 'partner']] },
    { id: 'revenue', q: 'Roughly how large is the business you are thinking about?', why: 'Annual revenue band.', opts: [
      ['Under $5M', 'lt5'], ['$5M to $25M', '5-25'], ['$25M to $100M', '25-100'], ['Over $100M', 'gt100'], ['Not applicable', 'na']] },
    { id: 'owner', q: 'How is it owned?', why: 'Ownership changes how decisions get made.', opts: [
      ['Private equity backed', 'pe'], ['Family owned', 'family'], ['Founder or owner led', 'founder'], ['Independent sponsor or search fund', 'sponsor'], ['Other', 'other']] }
  ];
  var A = ['Not yet', 'Sometimes', 'Usually', 'Always'];
  var QS = [
    { p: 'test', q: 'Before a growth initiative starts, do you set the metric, budget and decision rule first?', why: 'Decision rules turn results into a clear go, hold or stop.', opts: A },
    { p: 'test', q: 'How many structured tests (one question, one owner) did you run in the last 12 months?', why: 'Small, real-market tests are the cheapest way to learn.', opts: ['None', '1 or 2', '3 to 5', '6 or more'] },
    { p: 'test', q: 'Do you measure a baseline before each initiative begins?', why: 'Without a baseline, improvement cannot be proven.', opts: A },
    { p: 'test', q: 'Are results recorded, including the failures?', why: 'Recorded failures stop teams from paying twice for the same lesson.', opts: ['No', 'Informally', 'In a shared document', 'In a system reviewed monthly'] },
    { p: 'part', q: 'How many partner or referral channels actively bring you customers?', why: 'Partners can add reach faster than hiring.', opts: ['None', 'One', 'Two or three', 'Four or more'] },
    { p: 'part', q: 'Are scope, success measures and exit terms written down for each partner?', why: 'Clear terms keep partnerships low risk.', opts: ['No', 'For some', 'For most', 'For all'] },
    { p: 'part', q: 'Do you rank partner candidates against a rubric before committing time?', why: 'A rubric keeps instinct from picking the flashy option.', opts: ['No', 'Informally', 'Written criteria', 'A scored rubric we review'] },
    { p: 'acq', q: 'Do you have a written view on when to buy rather than build or partner?', why: 'A thesis comes before a target.', opts: ['No', 'A rough idea', 'Written down', 'Written and agreed by the owners'] },
    { p: 'acq', q: 'Do you have a pipeline of tuck-in candidates?', why: 'Smaller deals add momentum without the complexity.', opts: ['None', 'A few names', 'A tracked list', 'Active conversations'] },
    { p: 'acq', q: 'Is integration planned, with an owner and a 100-day plan, before a deal closes?', why: 'Most acquisition value is won or lost after close.', opts: ['Never', 'Sometimes', 'Usually', 'Always'] }
  ];
  var ECON = true;
  var NAMES = { test: 'Testing', part: 'Partnerships', acq: 'Acquisitions' };
  var MOVES = {
    test: 'Pick one idea, set the metric and decision rule first, and run the smallest real-world test.',
    part: 'Score your partner candidates against one written rubric, then pilot the top one with exit terms in writing.',
    acq: 'Write a one-page buy, build or partner thesis, then shortlist two tuck-in candidates against it.'
  };
  var steps = PROFILE.concat(QS).concat(ECON ? [{ econ: true }] : []);
  var ans = {}, i = 0, started = false;

  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function render() {
    root.innerHTML = '';
    var total = steps.length, card = el('div', 'dx-card');
    var pr = el('div', 'prog', '<i style="width:' + Math.round(i / total * 100) + '%"></i>');
    card.appendChild(pr);
    card.appendChild(el('div', 'prog-l', '<span>Question ' + (i + 1) + ' of ' + total + '</span><span>About ' + Math.max(1, Math.ceil((total - i) * 0.25)) + ' min left</span>'));
    var s = steps[i];
    if (s.econ) {
      card.appendChild(el('h2', '', 'What does a customer cost, and what is one worth?'));
      card.appendChild(el('p', 'why', 'Optional. Rough numbers are fine. This gives you your LTV to CAC read.'));
      card.insertAdjacentHTML('beforeend',
        '<label for="ltv"><b>Average lifetime value of a customer ($)</b></label><input id="ltv" type="number" min="0" inputmode="numeric" value="' + esc(ans.ltv || '') + '" placeholder="e.g. 24000">' +
        '<label for="cac"><b>Average cost to win a customer ($)</b></label><input id="cac" type="number" min="0" inputmode="numeric" value="' + esc(ans.cac || '') + '" placeholder="e.g. 6000">');
    } else {
      card.appendChild(el('h2', '', esc(s.q)));
      card.appendChild(el('p', 'why', esc(s.why)));
      var box = el('div', 'opts'), key = s.id || ('q' + i);
      s.opts.forEach(function (o, k) {
        var label = Array.isArray(o) ? o[0] : o, val = Array.isArray(o) ? o[1] : k;
        var b = el('button', 'opt', '<i></i><span>' + esc(label) + '</span>'); b.type = 'button';
        b.setAttribute('aria-pressed', ans[key] === val);
        b.addEventListener('click', function () {
          ans[key] = val;
          if (!started) { started = true; track('diagnostic_start', {}); }
          box.querySelectorAll('.opt').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
          nxt.disabled = false;
          setTimeout(function () { go(1); }, 260);
        });
        box.appendChild(b);
      });
      card.appendChild(box);
    }
    var nav = el('div', 'dx-nav'), back = el('button', 'btn line sm', 'Back'), nxt = el('button', 'btn sm', i === total - 1 ? 'See my results' : 'Next');
    back.type = nxt.type = 'button'; back.disabled = i === 0;
    nxt.disabled = !s.econ && ans[s.id || ('q' + i)] === undefined;
    back.addEventListener('click', function () { go(-1); }); nxt.addEventListener('click', function () { go(1); });
    nav.appendChild(back); nav.appendChild(nxt); card.appendChild(nav);
    root.appendChild(card);
    if (i > 0) root.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function go(d) {
    if (steps[i].econ) { ans.ltv = (document.getElementById('ltv') || {}).value || ''; ans.cac = (document.getElementById('cac') || {}).value || ''; }
    if (i + d >= steps.length) return results();
    i = Math.max(0, i + d); render();
  }

  function score() {
    var sum = { test: 0, part: 0, acq: 0 }, cnt = { test: 0, part: 0, acq: 0 };
    QS.forEach(function (q, k) { var v = ans['q' + (k + PROFILE.length)]; sum[q.p] += (typeof v === 'number' ? v : 0); cnt[q.p]++; });
    var out = {}; Object.keys(sum).forEach(function (p) { out[p] = Math.round(sum[p] / (cnt[p] * 3) * 100); });
    out.all = Math.round((out.test + out.part + out.acq) / 3);
    return out;
  }
  function fit(sc) {
    var revOK = ['5-25', '25-100', 'gt100'].indexOf(ans.revenue) > -1;
    var ownOK = ['pe', 'family', 'founder', 'sponsor'].indexOf(ans.owner) > -1;
    var gap = Math.min(sc.test, sc.part, sc.acq) < 60;
    if (ans.role === 'partner') return 'partner';
    if ((revOK || ans.role === 'investor') && (ownOK || ans.role === 'investor') && gap) return 'high';
    return revOK || ownOK ? 'medium' : 'early';
  }
  function econ() {
    var l = parseFloat(ans.ltv), c = parseFloat(ans.cac); if (!(l > 0 && c > 0)) return null;
    var r = l / c, t = r < 1 ? 'Each customer costs more to win than they return. Fix this before adding spend.' :
      r < 3 ? 'Below the common 3 to 1 rule of thumb. Lifting lifetime value or cutting cost to win both help.' :
        r <= 5 ? 'In the healthy range of the common 3 to 1 rule of thumb. Growth spend is likely earning its keep.' :
          'Well above the common 3 to 1 rule of thumb. You may be under-investing in growth.';
    return { r: r.toFixed(1), t: t };
  }

  function results() {
    var sc = score(), f = fit(sc), e = econ(), order = ['test', 'part', 'acq'].sort(function (a, b) { return sc[a] - sc[b]; });
    var low = order[0];
    track('diagnostic_complete', { fit: f, score: sc.all, weakest: low });
    root.innerHTML = '';
    var card = el('div', 'dx-card');
    card.appendChild(el('div', 'res-head', '<p class="eyebrow">Your growth readiness</p><div class="res-score">' + sc.all + '<small> / 100</small></div><p class="why" style="margin-top:8px">Average across the three pillars. Higher means more proven practice already in place.</p>'));
    var bars = el('div', 'pbars');
    ['test', 'part', 'acq'].forEach(function (p) {
      bars.appendChild(el('div', 'pb' + (p === low ? ' low' : ''), '<div class="t"><b>' + NAMES[p] + '</b><span>' + sc[p] + '</span></div><i><b data-w="' + sc[p] + '"></b></i>'));
    });
    card.appendChild(bars);
    card.appendChild(el('div', 'callout', '<h3>Your biggest opening: ' + NAMES[low] + '</h3><p>' + MOVES[low] + '</p>'));
    if (e) card.appendChild(el('div', 'callout', '<h3>LTV to CAC: ' + e.r + ' to 1</h3><p>' + e.t + '</p>'));
    var nextH = f === 'high' ? 'Your answers point to a strong fit for a first conversation' : f === 'partner' ? 'Thanks. Tell us how you would like to work together' : 'Get this read in your inbox';
    var nextP = f === 'high' ? 'Book 20 minutes with Devin. Your scores go with you, so the call starts at the answer, not the questions.' : f === 'partner' ? 'We will follow up about how referrals work.' : 'We will send your results with one practical idea a month. No sales sequence.';
    card.appendChild(el('h2', '', nextH)); card.appendChild(el('p', 'why', nextP));
    var form = el('form', 'form'); form.setAttribute('data-rgp-form', 'diagnostic'); form.style.boxShadow = 'none';
    form.innerHTML = '<div class="g"><div class="f"><label for="dn">Name</label><input id="dn" name="name" required autocomplete="name"></div><div class="f"><label for="de">Work email</label><input id="de" type="email" name="email" required autocomplete="email"></div><div class="f full"><label for="dc">Company (optional)</label><input id="dc" name="company" autocomplete="organization"></div></div>' +
      '<input class="hp" tabindex="-1" autocomplete="off" name="website" aria-hidden="true"><button class="btn" type="submit">' + (f === 'high' ? 'Send my scores and book a call' : 'Email me my results') + '</button>' +
      '<p class="ok">Thank you. ' + (f === 'high' ? 'Devin will be in touch to confirm a time.' : 'Your results are on their way.') + '</p><p class="note">We use your details only to reply. See the <a href="privacy.html">privacy policy</a>.</p>';
    card.appendChild(form);
    if (f === 'high') card.appendChild(el('p', 'note', '<a data-book="diagnostic-results" href="contact.html#contact-form">Prefer to go straight to the calendar? Book a call</a>'));
    root.appendChild(card);
    var meta = { role: ans.role, revenue: ans.revenue, owner: ans.owner, fit: f, score_testing: sc.test, score_partnerships: sc.part, score_acquisitions: sc.acq, score_overall: sc.all, ltv_cac: e ? e.r : '', subject: 'Diagnostic result' };
    form.addEventListener('submit', function (ev) {
      ev.preventDefault(); if (form.website.value) return;
      var p = { name: form.name.value, email: form.email.value, company: form.company.value, form: 'diagnostic' };
      for (var k in meta) p[k] = meta[k];
      var b = form.querySelector('button[type=submit]'); b.disabled = true;
      window.rgpSubmit(form, p, function () { track('form_submit', { form: 'diagnostic', fit: f }); form.classList.add('sent'); });
    });
    setTimeout(function () { card.querySelectorAll('.pb i b').forEach(function (b) { b.style.width = b.getAttribute('data-w') + '%'; }); }, 80);
    root.scrollIntoView({ block: 'start', behavior: 'smooth' });
    document.querySelectorAll('[data-book]').forEach(function (a) { var C = window.RGP || {}; if (C.BOOKING_URL) { a.href = C.BOOKING_URL; a.target = '_blank'; } });
  }
  render();
})();
