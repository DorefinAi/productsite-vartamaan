/* Vartamaan AI home: floating opening, sliding photo panels, sample desk. Menu, form and footer are in base.js. No libraries. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) document.documentElement.classList.add('calm');
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  var nav = $('#nav');

  /* ---------- floating opening ----------
     Every piece travels outwards from the centre and grows, as if you were moving through a room of incoming stories.
     Scrolling moves you faster; then five pieces of one story fly into a single card. */
  function photo(n) { return '<div class="ph"><img src="/assets/photos/' + n + '-s.webp" alt="" decoding="async" onload="this.parentNode.classList.add(\'in\')"></div>'; }
  function bub(t) { return '<div class="bub" lang="hi">' + t + '</div>'; }
  var bars = ''; for (var b = 0; b < 34; b++) { var h = 3 + Math.abs(Math.sin(b * 1.7) * Math.cos(b * .6)) * 20; bars += '<path d="M' + (b * 5 + 2) + ' ' + (13 - h / 2).toFixed(1) + 'v' + h.toFixed(1) + '"/>'; }
  function voice(t) { return '<div class="voice"><s></s><svg viewBox="0 0 172 26" preserveAspectRatio="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">' + bars + '</svg><span>' + t + '</span></div>'; }
  var THINGS = [ // html, width, height, slot in the story card
    ['<div class="bub" lang="hi">उदयपुर में पर्यटन सीज़न शुरू, झील किनारे के होटल 80% तक बुक।</div>', 300, 104, 'msg'],
    [photo('blue-city'), 168, 210], [photo('train'), 230, 170],
    ['<div class="slug"><span>241226_JDH_BARISH_JALBHARAV_AV</span></div>', 290, 46],
    ['<div class="vid"><img src="/assets/photos/boat-s.webp" alt=""><p><span>PARYATAN_SEASON_1.mp4</span></p></div>', 330, 200, 'video'],
    [photo('window'), 160, 200], [bub('जोधपुर में तेज़ बारिश, कई इलाकों में जलभराव'), 270, 82],
    [photo('hawa-day'), 190, 190],
    ['<div class="mail"><b>Press note: Lake Festival dates</b><small>Outlook, 1 attachment</small></div>', 280, 62, 'mail'],
    [photo('skirts'), 160, 200], [photo('fort'), 230, 177],
    ['<div class="slug"><span>241226_<mark>UDR</mark>_PARYATAN_SEASON_AV</span></div>', 300, 50, 'slug'],
    [photo('field'), 172, 210], ['<div class="file">BYTE_HOTEL_SANGH.mp4</div>', 210, 44],
    [voice('0:42'), 260, 54, 'voice'],
    [photo('sunset'), 160, 205], [bub('बीकानेर ऊंट उत्सव की तैयारियां शुरू'), 250, 78],
    [photo('cart'), 220, 183], [photo('monsoon'), 220, 169],
    ['<div class="mail"><b>Special trains for Pushkar fair</b><small>Outlook</small></div>', 260, 62],
    [photo('palace'), 165, 206], ['<div class="slug"><span>241226_BKN_CAMEL_FESTIVAL_AV</span></div>', 280, 46]
  ];
  var hero = $('.hero'), stage = $('#stage'), cloud = $('#cloud'), h1 = $('#h1'), card = $('#card'), cap = $('.one__cap'), sub = $('#sub'), pauseB = $('#pause'), foot = $('.hero__foot');
  var W = 0, H = 0, fit = 1, small = false, bits = [];
  THINGS.forEach(function (t, i) {
    var el = document.createElement('div'); el.className = 'p'; el.innerHTML = t[0]; cloud.appendChild(el);
    // angle and depth come from two unrelated steps, so neighbours never bunch up
    var a = (i * .7548777 + .06) % 1 * 6.28319;
    bits.push({ el: el, w: t[1], h: t[2], slot: t[3], x: Math.cos(a), y: Math.sin(a), r: .9 + (i * 7 % 5) * .06, p: (i * .5698403 + .3) % 1, order: 0, f: 1 });
  });
  var chosen = bits.filter(function (q) { return q.slot; }); chosen.forEach(function (q, i) { q.order = i; });
  var zones = [];
  function layout() {
    W = stage.clientWidth; H = stage.clientHeight; small = W <= 760;
    card.style.transform = 'none'; fit = Math.min(1, (H - (small ? 190 : 230)) / card.offsetHeight, (W - 24) / card.offsetWidth);
    var sr = stage.getBoundingClientRect();
    bits.forEach(function (q, i) {
      q.off = small && !q.slot && i % 2 === 1; q.el.style.display = q.off ? 'none' : '';
      if (q.slot) { var r = $('[data-slot=' + q.slot + ']', card).getBoundingClientRect(), k = card.getBoundingClientRect(); q.w = r.width; q.h = r.height; q.f = THINGS[i][1] / r.width; q.dx = r.left + r.width / 2 - (k.left + k.width / 2); q.dy = r.top + r.height / 2 - (k.top + k.height / 2); q.cy = k.top + k.height / 2 - sr.top - H / 2; q.cx = k.left + k.width / 2 - sr.left - W / 2; }
      q.el.style.width = q.w + 'px'; q.el.style.height = q.h + 'px';
    });
    zones = [[h1, .26], [sub, 0], [foot, 0]].map(function (z) { return { x: z[0].offsetLeft - W / 2 - (z[0] === h1 ? z[0].offsetWidth / 2 : 0), y: z[0].offsetTop - H / 2 - (z[0] === h1 ? z[0].offsetHeight / 2 : 0), w: z[0].offsetWidth, h: z[0].offsetHeight, min: z[1] }; });
  }
  var S0 = .13, S1 = 1.3, clock = 0, prog = 0, mx = 0, my = 0, tx = 0, ty = 0, paused = false;
  function progress(el) { var r = el.getBoundingClientRect(), d = r.height - innerHeight; return d > 0 ? clamp(-r.top / d, 0, 1) : 0; }
  function draw() {
    var g = clamp((prog - .16) / .5, 0, 1), run = clock + Math.min(prog, .16) * 1.5, base = small ? .74 : 1;
    bits.forEach(function (q) {
      if (q.off) return;
      var p = (q.p + run) % 1, s = S0 * Math.pow(S1 / S0, p), out = 1 + (q.slot ? 0 : ease(g) * 2.2);
      var x = q.x * q.r * W * (small ? .78 : .6) * s * out + mx * s * 34, y = q.y * q.r * H * .66 * s * out + my * s * 24;
      var o = clamp((p - .04) / .46, 0, 1), k = s * base * q.f, z = Math.round(p * 100);
      if (q.slot) { var e = ease(clamp((g - q.order * .07) / .62, 0, 1)); x += (q.cx + q.dx * fit - x) * e; y += (q.cy + q.dy * fit - y) * e; k += (fit - k) * e; o += (1 - o) * Math.min(1, e * 2.5); if (e > 0) z = 120 + q.order; }
      else o *= 1 - clamp(g * 2.2, 0, 1);
      if (g < .3) zones.forEach(function (v) { // pieces grow faint while they pass behind words
        var hw = q.w * k / 2, hh = q.h * k / 2, gx = Math.max(v.x - x - hw, x - hw - v.x - v.w, 0), gy = Math.max(v.y - y - hh, y - hh - v.y - v.h, 0), near = clamp(Math.sqrt(gx * gx + gy * gy) / 46, 0, 1);
        o = Math.min(o, v.min + (1 - v.min) * Math.max(near, clamp(g * 5, 0, 1)));
      });
      q.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + k.toFixed(4) + ')'; q.el.style.opacity = o.toFixed(3); q.el.style.zIndex = z;
    });
    var gone = clamp(g * 3.4, 0, 1), c = clamp((g - .42) / .3, 0, 1);
    h1.style.opacity = 1 - gone; h1.style.transform = 'translate(-50%,-50%) translateY(' + (-46 * gone).toFixed(1) + 'px)'; sub.style.opacity = 1 - gone; sub.style.visibility = foot.style.visibility = gone === 1 ? 'hidden' : ''; foot.style.opacity = 1 - gone;
    card.style.opacity = c; card.style.transform = 'scale(' + (fit * (.93 + .07 * ease(c))).toFixed(4) + ')'; cap.style.opacity = clamp((g - .7) / .25, 0, 1);
  }

  /* ---------- full-screen photos that slide over each other ---------- */
  var panels = $('.panels'), ps = $$('.panel').map(function (el) { return { el: el, img: $('img', el), last: -1 }; }), pp = 0, pg = 0;
  function drawPanels() {
    var n = ps.length, t = pp * (n - 1 + .25);
    ps.forEach(function (q, i) {
      var v = i === 0 ? 1 : clamp((t - (i - 1) - .22) / .78, 0, 1), next = i < n - 1 ? clamp((t - i - .22) / .78, 0, 1) : 0, key = v + next * 10;
      if (key === q.last) return; q.last = key;
      q.el.style.visibility = v === 0 || next === 1 ? 'hidden' : 'visible'; q.el.style.clipPath = v === 1 ? 'none' : 'inset(' + ((1 - v) * 100).toFixed(2) + '% 0 0 0)';
      q.img.style.transform = 'translate3d(0,' + ((1 - v) * 24 - next * 9).toFixed(2) + '%,0)';
    });
  }

  /* ---------- one loop, only while something needs drawing ---------- */
  var raf = 0, prev = 0, rows2 = $('#list'), items = $$('#list li');
  var tp = 0;
  function loop(now) {
    raf = 0; var dt = Math.min(50, now - prev || 16); prev = now; var f = 1 - Math.pow(.86, dt / 16.7);
    prog += (pg - prog) * f; pp += (tp - pp) * f; mx += (tx - mx) * f * .5; my += (ty - my) * f * .5;
    var seen = hero.getBoundingClientRect().bottom > 0;
    if (seen) { if (!paused) clock += dt / 30000 * (1 - clamp((prog - .1) / .1, 0, 1)); draw(); }
    if (Math.abs(tp - pp) > .00002 || ps[0].last < 0) drawPanels();
    var busy = (seen && !paused && prog < .2) || Math.abs(pg - prog) > .0002 || Math.abs(tp - pp) > .00002;
    if (busy && !document.hidden) raf = requestAnimationFrame(loop);
  }
  function wake() { if (!raf && !still) { prev = performance.now(); raf = requestAnimationFrame(loop); } }
  function onScroll() {
    pg = progress(hero); tp = progress(panels);
    var pr = panels.getBoundingClientRect(); nav.classList.toggle('light', pr.top < 42 && pr.bottom > 42); nav.classList.toggle('past', pr.bottom <= 42);
    if (still) { prog = pg > .5 ? .8 : 0; draw(); }
    var mid = innerHeight * .5, best = null, bd = 1e9; items.forEach(function (li) { var r = li.firstElementChild.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid); if (d < bd) { bd = d; best = li; } });
    if (!hover) light(best);
    wake();
  }
  var hover = false; function light(li) { items.forEach(function (q) { q.classList.toggle('on', q === li); }); }
  if (matchMedia('(hover: hover)').matches) { items.forEach(function (li) { li.addEventListener('mouseenter', function () { hover = true; light(li); }); }); rows2.addEventListener('mouseleave', function () { hover = false; }); }
  if (still) rows2.parentNode.classList.add('all');
  pauseB.addEventListener('click', function () { paused = !paused; pauseB.textContent = paused ? 'Play' : 'Pause'; pauseB.setAttribute('aria-pressed', String(paused)); wake(); });
  if (matchMedia('(pointer: fine)').matches) stage.addEventListener('pointermove', function (e) { tx = -(e.clientX / W - .5) * 2; ty = -(e.clientY / H - .5) * 2; wake(); }, { passive: true });
  document.addEventListener('visibilitychange', wake); addEventListener('scroll', onScroll, { passive: true });
  var rw = innerWidth; addEventListener('resize', function () { if (small && innerWidth === rw && Math.abs(stage.clientHeight - H) < 2) return; rw = innerWidth; layout(); draw(); onScroll(); });
  layout(); pg = prog = progress(hero); tp = pp = progress(panels); draw(); if (!still) drawPanels(); onScroll();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layout(); draw(); });

  var rev = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); rev.unobserve(e.target); } }); }, { threshold: .35 });
  $$('.tile').forEach(function (f) { rev.observe(f); });

  /* ---------- sample desk ---------- */
  var ICO = { grid: 'M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z', inbox: 'M2 9l2-6h8l2 6v4H2zM2 9h4l1 2h2l1-2h4', folder: 'M2 4h4l2 2h6v7H2z', feed: 'M3 13h.01M3 8a5 5 0 015 5M3 3a10 10 0 0110 10', person: 'M8 8a3 3 0 100-6 3 3 0 000 6zM2.500 14a5.500 5.500 0 0111 0', shield: 'M8 2l5 2v4c0 3-2 5-5 6-3-1-5-3-5-6V4z' };
  $$('[data-ico]').forEach(function (li) { li.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="' + ICO[li.dataset.ico] + '"/></svg>'); });
  var SRC = { WhatsApp: 'g', Outlook: 'b', 'Reporter app': 'o' }, CHIP = { Found: 'ok', Waiting: 'wait', 'Not found': 'no' };
  function S(id, hi, src, dist, code, foot, slug) { return { id: id, hi: hi, src: src, dist: dist, foot: foot, slug: '241226_' + code + '_' + slug + '_AV', st: 'review' }; }
  var stories = [
    S(1, 'भीलवाड़ा में सांगानेरी गेट पर ज्वेलरी शॉप में चोरी', 'WhatsApp', 'Bhilwara', 'BHL', 'Found', 'JEWELLERY_CHORI'),
    S(2, 'जोधपुर में तेज़ बारिश, कई इलाकों में जलभराव', 'Reporter app', 'Jodhpur', 'JDH', 'Found', 'BARISH_JALBHARAV'),
    S(3, 'बाड़मेर रिफ़ाइनरी का काम 85% पूरा', 'Outlook', 'Barmer', 'BMR', 'Waiting', 'REFINERY_KAAM'),
    S(4, 'कोटा में डेंगू के 40 नए मरीज़', 'WhatsApp', 'Kota', 'KTA', 'Found', 'DENGUE_MARIZ'),
    S(5, 'पुष्कर मेले के लिए स्पेशल ट्रेनें, शेड्यूल जारी', 'Outlook', 'Ajmer', 'AJM', 'Not found', 'PUSHKAR_MELA'),
    S(6, 'बीकानेर ऊंट उत्सव की तैयारियां शुरू', 'WhatsApp', 'Bikaner', 'BKN', 'Found', 'CAMEL_FESTIVAL'),
    S(7, 'सरिस्का में बाघिन ने तीन शावकों को जन्म दिया', 'Reporter app', 'Alwar', 'ALW', 'Found', 'SARISKA_TIGER'),
    S(8, 'सोजत में ट्रक और बस की भिड़ंत, 12 घायल', 'WhatsApp', 'Pali', 'PALI', 'Waiting', 'SOJAT_HADSA')
  ];
  var fresh = S(9, 'उदयपुर में पर्यटन सीज़न शुरू, होटल 80% तक बुक', 'WhatsApp', 'Udaipur', 'UDR', 'Waiting', 'PARYATAN_SEASON');
  var rows = $('#rows'), drawer = $('#drawer'), pop = $('#pop'), filter = 'review', open = null, justIn = null;
  function chip(f) { return '<span class="chip ' + CHIP[f] + '">' + f + '</span>'; }
  function paint() {
    var list = stories.filter(function (s) { return s.st === filter; });
    rows.innerHTML = list.map(function (s) { return '<button type="button" class="row' + (s.id === open ? ' sel' : '') + (s.id === justIn ? ' in' : '') + '" data-id="' + s.id + '"><span lang="hi">' + s.hi + '</span><span><i class="dot ' + SRC[s.src] + '"></i>' + s.src + '</span><span>' + s.dist + '</span><span>' + chip(s.foot) + '</span><span>' + s.dist + ' reporter</span></button>'; }).join('') || '<p class="empty">Nothing here yet. Open a story and ' + (filter === 'approved' ? 'approve' : 'reject') + ' it.</p>';
    justIn = null; $('#count').textContent = stories.filter(function (s) { return s.st === 'review'; }).length;
  }
  function show(id) {
    var s = stories.find(function (q) { return q.id === id; }); if (!s) { open = null; drawer.hidden = true; return paint(); }
    open = id; var files = s.foot === 'Found' ? '<ul><li>' + s.slug + '_1.mp4 <span>182.6 MB</span></li><li>' + s.slug + '_2.mp4 <span>64.1 MB</span></li></ul>' : '<p>' + (s.foot === 'Waiting' ? 'Not on the FTP yet. Still checking.' : 'Nothing turned up. Pick a folder by hand.') + '</p>';
    drawer.innerHTML = '<div class="drawer__t"><span><i class="dot ' + SRC[s.src] + '"></i> ' + s.src + ', ' + s.dist + '</span><button class="drawer__x" type="button" data-a="close" aria-label="Close story">✕</button></div><h3 lang="hi">' + s.hi + '</h3><p class="mono">' + s.slug + '</p><div><p class="ui__h">Footage ' + chip(s.foot) + '</p>' + files + '</div>' +
      (s.st === 'review' ? '<div class="acts"><button type="button" data-a="rejected">Reject</button><button type="button" class="go" data-a="approved">Approve</button></div>' : '<div class="acts"><button type="button" data-a="review">Move back to review</button></div>');
    drawer.hidden = false; paint();
  }
  rows.addEventListener('click', function (e) { var b = e.target.closest('[data-id]'); if (b) { stop(); show(+b.dataset.id); $('.drawer__x').focus({ preventScroll: true }); } });
  drawer.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return; var a = b.dataset.a, id = open;
    if (a !== 'close') stories.find(function (q) { return q.id === id; }).st = a;
    open = null; drawer.hidden = true; if (a !== 'close') setFilter(a); else paint();
    var back = $('[data-id="' + id + '"]'); if (back) back.focus({ preventScroll: true });
  });
  function setFilter(f) { filter = f; $$('.tabs button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.f === f)); }); paint(); }
  $$('.tabs button').forEach(function (b) { b.addEventListener('click', function () { stop(); open = null; drawer.hidden = true; setFilter(b.dataset.f); }); });
  var timers = [];
  function stop() { timers.forEach(clearTimeout); timers = []; pop.hidden = true; }
  function arrive() { // a WhatsApp message lands, becomes a story, and its footage is found
    stop(); stories = stories.filter(function (s) { return s.id !== 9; }); open = null; drawer.hidden = true; setFilter('review');
    fresh.st = 'review'; fresh.foot = 'Waiting'; pop.className = 'pop'; pop.hidden = false;
    function at(ms, f) { timers.push(setTimeout(f, ms)); }
    at(2300, function () { pop.classList.add('out'); stories.unshift(fresh); justIn = 9; paint(); });
    at(2800, function () { pop.hidden = true; });
    at(4600, function () { fresh.foot = 'Found'; paint(); });
    at(5800, function () { if (innerWidth > 940) show(9); });
  }
  $('#replay').addEventListener('click', arrive);
  paint();
  if (still) { fresh.foot = 'Found'; stories.unshift(fresh); paint(); }
  else { var w = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { w.disconnect(); setTimeout(function () { if (!open) arrive(); }, 900); } }, { threshold: .3 }); w.observe($('#win')); }
})();
