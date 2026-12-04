/* ==========================================================================
   GentaDeck storefront  -  script.js   (vanilla JS, no dependencies)
   ========================================================================== */
(function () {
  'use strict';

  /* ======================================================================
     1. STORE CONFIG  -  the only block you edit for prices, links, provider
     ====================================================================== */
  var CHECKOUT = {
    provider: 'Lemon Squeezy',        // shown in the footer and policies. Polar.sh later: 'Polar'
    // Variant number -> checkout URL. Migrasi Polar.sh (Januari 2027): ganti 15 link di bawah dengan Checkout Link Polar
    // (https://buy.polar.sh/polar_cl_...) dan ubah provider menjadi 'Polar'. Domain Polar sudah diizinkan di CHECKOUT_ALLOW.
    //  1 Finance | 2 Digital Marketing | 3 Business Plan | 4 Product Management
    //  5 A+B | 6 A+C | 7 A+D | 8 B+C | 9 B+D | 10 C+D
    //  11 A+B+C | 12 A+B+D | 13 A+C+D | 14 B+C+D | 15 all four
    links: {
      1: 'https://gentadeck.lemonsqueezy.com/checkout/buy/3f491aeb-aa70-49c3-8286-c47454356ab4',
      2: 'https://gentadeck.lemonsqueezy.com/checkout/buy/01ac9161-9c70-4f23-a8cd-acc93648aec7',
      3: 'https://gentadeck.lemonsqueezy.com/checkout/buy/03c85ae7-2ac8-449f-ad4c-2df3a64aef2d',
      4: 'https://gentadeck.lemonsqueezy.com/checkout/buy/41c5e0c6-5385-453f-a36e-fa594a7c2733',
      5: 'https://gentadeck.lemonsqueezy.com/checkout/buy/f5e064dc-0c00-404c-a48f-d8eec6f43c7c',
      6: 'https://gentadeck.lemonsqueezy.com/checkout/buy/c559ec94-56bc-4855-94a4-571f74d4c0b1',
      7: 'https://gentadeck.lemonsqueezy.com/checkout/buy/67a03ec3-c4f2-4ae8-8837-3a8edb37cdc3',
      8: 'https://gentadeck.lemonsqueezy.com/checkout/buy/94012856-87ae-4d67-af93-9df92dc31e8b',
      9: 'https://gentadeck.lemonsqueezy.com/checkout/buy/0bdadd62-0edb-4dd7-b0f3-3274b2f7af90',
      10: 'https://gentadeck.lemonsqueezy.com/checkout/buy/6fc8ce68-4b9c-4890-bc0d-8c814ee01f51',  
      11: 'https://gentadeck.lemonsqueezy.com/checkout/buy/17e49156-2521-4c1a-9449-9701d9f4234e',  
      12: 'https://gentadeck.lemonsqueezy.com/checkout/buy/9cb38892-0c9c-4528-9f01-49e22f4a1b23',
      13: 'https://gentadeck.lemonsqueezy.com/checkout/buy/c5693ad3-ecae-41b8-8c77-10f434c14a48',
      14: 'https://gentadeck.lemonsqueezy.com/checkout/buy/036b88be-bfde-4dd2-9c12-a965b2c7552a',
	  15: 'https://gentadeck.lemonsqueezy.com/checkout/buy/c809b7de-ad77-44d1-a17c-64ab23b7e148'
    }
  };
  var PRICE = { 1: 19, 2: 34, 3: 43, 4: 49 };   // launch price in USD by number of decks (same as before)
  var REGULAR = 29;                             // regular single-deck price (shown crossed out)
  var EMAIL = 'gentadeck@gmail.com';
  var BEHANCE = '';                             // paste your Behance profile URL to show it in the footer

  /* Media: previews/<slug>-01.jpg ... -10.jpg  (unchanged naming) */
  var MEDIA = { dir: 'previews/', ext: 'jpg', count: 10 };
  var DECKS = [
    { slug: 'finance',            name: 'Finance',            title: 'Finance Presentation Template',            video: 'Y6ThP63pJlQ', p1: '#0B2A4A', p2: '#1596AB', slides: 109, charts: 44 },
    { slug: 'digital-marketing',  name: 'Digital Marketing',  title: 'Digital Marketing Presentation Template',  video: 'uw4VEY2uuqI', p1: '#2E1F6B', p2: '#E5487F', slides: 118, charts: 33 },
    { slug: 'business-plan',      name: 'Business Plan',      title: 'Business Plan Presentation Template',      video: 'b3C5iNvTvJs', p1: '#0F4C5C', p2: '#F2B84B', slides: 105, charts: 23 },
    { slug: 'product-management', name: 'Product Management', title: 'Product Management Presentation Template', video: 'RCpK0tsQfGc', p1: '#2B2F3A', p2: '#38BDF8', slides: 108, charts: 19 }
  ];
  var COMBOS = ['A','B','C','D','AB','AC','AD','BC','BD','CD','ABC','ABD','ACD','BCD','ABCD']; // = variants 1..15

  /* ====================================================================== */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  /* security helpers */
  function esc(v) { return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function safeYtId(id) { return /^[A-Za-z0-9_-]{11}$/.test(String(id)) ? String(id) : ''; }
  /* Allow-list checkout: hanya pola persis di bawah ini yang dipakai sebagai href.
     - Lemon Squeezy: aktif sampai migrasi selesai (hapus barisnya setelah semua link diganti).
     - Polar.sh: hanya host buy.polar.sh dan Checkout Link tetap (polar_cl_...). URL sesi sementara (polar_c_...) sengaja tidak diizinkan.
     Jangan memakai embed checkout Polar (data-polar-checkout + script CDN): CSP script-src 'self' dan frame-src akan memblokirnya. Tautan biasa tidak terkena CSP. */
  var CHECKOUT_ALLOW = [
    /^https:\/\/gentadeck\.lemonsqueezy\.com\/checkout\/buy\/[0-9a-f-]{36}$/i,
    /^https:\/\/buy\.polar\.sh\/polar_cl_[A-Za-z0-9_-]{8,}$/
  ];
  function safeCheckout(u) { return typeof u === 'string' && u.length < 300 && CHECKOUT_ALLOW.some(function (re) { return re.test(u); }) ? u : ''; }
  function safeHttps(u) { try { var x = new URL(u); return x.protocol === 'https:' ? x.href : ''; } catch (e) { return ''; } }
  function safeEmail(m) { return /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(m) ? m : ''; }
  function imgUrl(d, n) { return MEDIA.dir + DECKS[d].slug + '-' + pad(n) + '.' + MEDIA.ext; }
  function ytPoster(id, q) {
    id = safeYtId(id); if (!id) return '';   /* hardening: ID selalu divalidasi sebelum masuk URL/innerHTML */
    q = /^(maxresdefault|hqdefault|mqdefault)$/.test(q) ? q : 'maxresdefault';
    return 'https://i.ytimg.com/vi/' + id + '/' + q + '.jpg';
  }
  function safeColor(c) { return /^#[0-9a-f]{3,8}$/i.test(String(c)) ? String(c) : ''; }
  function usd(x) { return '$' + x.toFixed(2); }
  function pct(was, now) { return Math.round((was - now) / was * 100); }

  var toastEl = $('#toast'), toastT;
  function say(msg) { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 4000); }

  /* ---- config -> page ---- */
  $$('[data-pay]').forEach(function (e) { e.textContent = CHECKOUT.provider; });
  $$('[data-price]').forEach(function (e) { e.textContent = '$' + PRICE[e.dataset.price]; });
  $$('[data-regular]').forEach(function (e) { e.textContent = '$' + REGULAR; });
  $$('[data-off]').forEach(function (e) { e.textContent = pct(REGULAR, PRICE[1]) + '% off'; });
  $$('[data-email]').forEach(function (e) { e.textContent = EMAIL; if (e.tagName === 'A' && safeEmail(EMAIL)) e.href = 'mailto:' + EMAIL; });
  $$('[data-perslide]').forEach(function (e) { var d = +e.dataset.perslide; e.textContent = 'About ' + usd(PRICE[1] / DECKS[d].slides) + ' per slide'; });
  var allSlides = DECKS.reduce(function (a, d) { return a + d.slides; }, 0);
  $$('[data-allper]').forEach(function (e) { e.textContent = 'About ' + usd(PRICE[4] / allSlides) + ' per slide across ' + allSlides + ' slides'; });
  $$('[data-allper-stat]').forEach(function (e) { e.textContent = usd(PRICE[4] / allSlides); });
  if (BEHANCE && safeHttps(BEHANCE)) { var b = $('#behance'); b.href = safeHttps(BEHANCE); b.parentNode.hidden = false; }

  /* ---- checkout buttons (provider-agnostic: every buy button is <a data-variant>) ---- */
  function setLink(a, v) {
    var url = safeCheckout(CHECKOUT.links[v]);
    a.dataset.variant = v;
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.removeAttribute('aria-disabled'); }
    else { a.href = '#templates'; a.removeAttribute('target'); a.setAttribute('aria-disabled', 'true'); }
  }
  $$('a[data-variant]').forEach(function (a) { setLink(a, +a.dataset.variant); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-variant]');
    if (a && a.getAttribute('aria-disabled') === 'true') { e.preventDefault(); say('Checkout for this option opens soon. Email ' + EMAIL + ' to order now.'); }
  });

  /* ---- email: fallback for visitors without an email app (mailto does nothing there) ---- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="mailto:"]');
    if (!a) return;
    var left = false;
    function gone() { left = true; }
    window.addEventListener('blur', gone, { once: true });
    document.addEventListener('visibilitychange', gone, { once: true });
    setTimeout(function () {
      window.removeEventListener('blur', gone);
      document.removeEventListener('visibilitychange', gone);
      if (left) return;   /* an email app or tab took focus, so mailto worked */
      var copied = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(EMAIL) : Promise.reject();
      copied.then(function () { say('No email app opened? We copied ' + EMAIL + '. Paste it into your email.'); },
                  function () { say('No email app opened? Write to ' + EMAIL + '.'); });
    }, 1200);
  });

  /* ---- images: a missing file just leaves the deck-colour gradient ---- */
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t.tagName !== 'IMG') return;
    if (t.dataset.poster) { if (t.dataset.poster === '1') { t.dataset.poster = '2'; t.src = ytPoster(t.dataset.id, 'hqdefault'); } else t.remove(); return; }
    if (t.hasAttribute('data-fallback')) t.remove();
  }, true);
  function sweep() { $$('img[data-fallback]').forEach(function (im) { if (im.complete && im.naturalWidth === 0) im.remove(); }); }
  sweep(); window.addEventListener('load', sweep);
  $$('img[data-poster]').forEach(function (im) { im.addEventListener('load', function () { if (im.dataset.poster === '1' && im.naturalWidth <= 120) { im.dataset.poster = '2'; im.src = ytPoster(im.dataset.id, 'hqdefault'); } }); });

  /* ---- YouTube facade: loads the player only on click ---- */
  function playVideo(frame, id, title) {
    id = safeYtId(id); if (!id) return;
    title = esc(title);
    frame.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="' + title + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    var f = $('iframe', frame); if (f) f.focus();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.vbtn[data-yt]');
    if (b) playVideo(b.parentNode, b.dataset.yt, b.dataset.title || 'GentaDeck video');
  });

  /* ---- header: mobile menu + active section ---- */
  var menuBtn = $('#menuBtn'), nav = $('#nav');
  function setMenu(o) { nav.classList.toggle('open', o); menuBtn.setAttribute('aria-expanded', o); }
  menuBtn.onclick = function () { setMenu(!nav.classList.contains('open')); };
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', function (e) { if (!e.target.closest('.site-header')) setMenu(false); });
  if ('IntersectionObserver' in window) {
    var links = $$('#nav a'), map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting && map[x.target.id]) { links.forEach(function (l) { l.removeAttribute('aria-current'); }); map[x.target.id].setAttribute('aria-current', 'true'); } });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* ---- template carousel ---- */
  var rail = $('#rail'), cards = $$('.card', rail), prev = $('#prev'), next = $('#next'), count = $('#count');
  function step() { return cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : rail.clientWidth; }
  function sync() {
    var atEnd = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
    var k = atEnd ? cards.length - 1 : Math.max(0, Math.min(cards.length - 1, Math.round(rail.scrollLeft / step())));
    count.textContent = (k + 1) + '/' + cards.length;
    prev.disabled = rail.scrollLeft < 4; next.disabled = atEnd;
  }
  next.onclick = function () { rail.scrollBy({ left: step() }); };
  prev.onclick = function () { rail.scrollBy({ left: -step() }); };
  rail.addEventListener('scroll', function () { requestAnimationFrame(sync); }, { passive: true });
  rail.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); } if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); } });
  window.addEventListener('resize', sync); sync();
  var drag = null, moved = false;
  rail.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; drag = { x: e.clientX, s: rail.scrollLeft }; moved = false; });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return; var dx = e.clientX - drag.x;
    if (Math.abs(dx) > 6 && !moved) { moved = true; rail.style.scrollSnapType = 'none'; rail.style.scrollBehavior = 'auto'; }
    if (moved) rail.scrollLeft = drag.s - dx;
  });
  window.addEventListener('pointerup', function () {
    if (!drag) return; var was = moved; drag = null;
    if (was) { var t = Math.round(rail.scrollLeft / step()) * step(); rail.style.scrollBehavior = ''; rail.style.scrollSnapType = ''; rail.scrollTo({ left: t }); }
  });
  rail.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

  /* ---- bundle builder ---- */
  var opts = $$('#opts input'), bBtn = $('#bBuy');
  function bundle() {
    var sel = []; opts.forEach(function (c, i) { if (c.checked) sel.push(i); });
    var n = sel.length, v = n ? COMBOS.indexOf(sel.map(function (i) { return 'ABCD'.charAt(i); }).join('')) + 1 : 0;
    var now = n ? PRICE[n] : 0, reg = REGULAR * n, slides = sel.reduce(function (a, i) { return a + DECKS[i].slides; }, 0);
    $('#bPrice').textContent = '$' + now;
    $('#bWas').textContent = n > 1 ? '$' + reg : '';
    $('#bSave').textContent = n ? 'Save $' + (reg - now) + ' (' + pct(reg, now) + '%) vs. regular prices' : 'Select at least one template';
    $('#bPer').textContent = n ? 'About ' + usd(now / slides) + ' per slide across ' + slides + ' slides' : '';
    $('#bTitle').textContent = n === 4 ? 'The complete GentaDeck bundle' : n ? n + (n > 1 ? ' templates' : ' template') + ' selected' : 'Build your bundle';
    if (v) setLink(bBtn, v); else { bBtn.dataset.variant = ''; bBtn.href = '#bundle'; bBtn.setAttribute('aria-disabled', 'true'); }
  }
  opts.forEach(function (c) { c.addEventListener('change', bundle); }); bundle();

  /* ---- slide gallery tabs ---- */
  var gtabs = $$('#gtabs .tab'), gpanels = $$('.grid10');
  function selG(k) { gtabs.forEach(function (t, i) { t.setAttribute('aria-selected', i === k); t.tabIndex = i === k ? 0 : -1; }); gpanels.forEach(function (p, i) { p.hidden = i !== k; }); }
  gtabs.forEach(function (t, i) { t.onclick = function () { selG(i); }; });
  $('#gtabs').addEventListener('keydown', function (e) {
    var i = gtabs.indexOf(document.activeElement), n = gtabs.length;
    if (i < 0) return;
    if (e.key === 'ArrowRight') i = (i + 1) % n; else if (e.key === 'ArrowLeft') i = (i - 1 + n) % n; else return;
    e.preventDefault(); selG(i); gtabs[i].focus();
  });
  selG(0);

  /* ---- lightbox: video (if any) + 10 slides, 16:9 ---- */
  var lb = $('#lb'), lbFrame = $('#lbFrame'), lbStrip = $('#lbStrip'), lbTitle = $('#lbTitle'), lbCount = $('#lbCount'), lbBuy = $('#lbBuy');
  var cur = { d: 0, i: 0, items: [] };
  function itemsFor(d) {
    var a = [], n; if (DECKS[d].video) a.push({ t: 'v' });
    for (n = 1; n <= MEDIA.count; n++) a.push({ t: 'i', n: n });
    return a;
  }
  function renderStage() {
    var D = DECKS[cur.d], it = cur.items[cur.i];
    lbFrame.style.setProperty('--p1', safeColor(D.p1)); lbFrame.style.setProperty('--p2', safeColor(D.p2));
    if (it.t === 'v') {
      lbFrame.innerHTML = '<button class="vbtn" type="button" data-yt="' + esc(safeYtId(D.video)) + '" data-title="' + esc(D.title) + ' video" aria-label="Play video: ' + esc(D.title) + '"><img class="poster" data-poster="1" data-id="' + esc(safeYtId(D.video)) + '" src="' + ytPoster(safeYtId(D.video)) + '" alt="" width="1280" height="720"><span class="play"><svg aria-hidden="true"><use href="#i-play"/></svg></span></button>';
    } else {
      lbFrame.innerHTML = '<img src="' + imgUrl(cur.d, it.n) + '" alt="' + esc(D.title) + ', slide ' + it.n + ' of ' + MEDIA.count + '" width="1600" height="900">';
      var im = $('img', lbFrame);
      im.addEventListener('error', function () { im.remove(); lbFrame.insertAdjacentHTML('beforeend', '<div class="missing">Slide preview not available yet</div>'); });
      var nx = cur.items[(cur.i + 1) % cur.items.length]; if (nx.t === 'i') new Image().src = imgUrl(cur.d, nx.n);
    }
    lbCount.textContent = (cur.i + 1) + ' / ' + cur.items.length;
    $$('.lb-th', lbStrip).forEach(function (t, j) { t.setAttribute('aria-current', j === cur.i); });
    var c = lbStrip.children[cur.i]; if (c && c.scrollIntoView) c.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }
  function go(i) { var m = cur.items.length; cur.i = (i + m) % m; renderStage(); }
  function openLB(d, idx) {
    var D = DECKS[d]; cur = { d: d, i: idx || 0, items: itemsFor(d) };
    lbTitle.textContent = D.title;
    lbStrip.innerHTML = '';
    cur.items.forEach(function (it, j) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'lb-th';
      b.style.setProperty('--p1', safeColor(D.p1)); b.style.setProperty('--p2', safeColor(D.p2));
      b.setAttribute('aria-label', it.t === 'v' ? 'Video preview' : 'Slide ' + it.n);
      b.innerHTML = it.t === 'v'
        ? '<img data-fallback loading="lazy" src="' + ytPoster(D.video, 'mqdefault') + '" alt=""><span class="mini-play"><svg aria-hidden="true"><use href="#i-play"/></svg></span>'
        : '<img data-fallback loading="lazy" src="' + imgUrl(d, it.n) + '" alt="">';
      b.onclick = function () { go(j); };
      lbStrip.appendChild(b);
    });
    $('#lbPrice').textContent = '$' + PRICE[1];
    $('#lbWas').textContent = '$' + REGULAR;
    $('#lbPer').textContent = 'About ' + usd(PRICE[1] / D.slides) + ' per slide · ' + D.slides + ' slides';
    setLink(lbBuy, d + 1);
    renderStage();
    if (!lb.open) lb.showModal();
    lb.scrollTop = 0;
  }
  $('#lbPrev').onclick = function () { go(cur.i - 1); };
  $('#lbNext').onclick = function () { go(cur.i + 1); };
  $('#lbClose').onclick = function () { lb.close(); };
  lb.addEventListener('keydown', function (e) {
    if (e.target.closest('iframe')) return;
    if (e.key === 'ArrowRight') go(cur.i + 1); else if (e.key === 'ArrowLeft') go(cur.i - 1);
  });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  lb.addEventListener('close', function () {
    lbFrame.innerHTML = '';
    if (/^#template-/.test(location.hash)) { try { history.replaceState(null, '', location.pathname + location.search); } catch (x) { location.hash = '#templates'; } }
  });
  var pending = null, sx = null; var stage = $('#lbStage');
  stage.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch' || e.pointerType === 'pen') sx = e.clientX; });
  stage.addEventListener('pointerup', function (e) { if (sx === null) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) go(cur.i + (dx < 0 ? 1 : -1)); });
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-lb]');
    if (!t) return;
    var d = +t.dataset.lb, n = t.dataset.slide ? +t.dataset.slide : 0;
    pending = n ? (DECKS[d].video ? n : n - 1) : 0;
    if (location.hash === '#template-' + 'abcd'.charAt(d)) { openLB(d, pending); pending = null; }
    else location.hash = '#template-' + 'abcd'.charAt(d);   // deep link; route() opens the viewer
  });

  /* ---- policies ---- */
  var ptabs = $$('#ptabs .tab'), ppanels = $$('.pol-panel'), KEYS = ['refund', 'license', 'privacy', 'terms'];
  function selP(k) { ptabs.forEach(function (t, i) { t.setAttribute('aria-selected', i === k); t.tabIndex = i === k ? 0 : -1; }); ppanels.forEach(function (p, i) { p.hidden = i !== k; }); }
  ptabs.forEach(function (t, i) { t.onclick = function () { selP(i); }; });
  $('#ptabs').addEventListener('keydown', function (e) {
    var i = ptabs.indexOf(document.activeElement), n = ptabs.length;
    if (i < 0) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') i = (i + 1) % n; else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') i = (i - 1 + n) % n; else return;
    e.preventDefault(); selP(i); ptabs[i].focus();
  });
  selP(0);

  /* ---- hash routing ---- */
  function route() {
    var h = location.hash, m = /^#template-([a-d])$/.exec(h), p = /^#(refund|license|privacy|terms)$/.exec(h);
    if (m) { var dd = m[1].charCodeAt(0) - 97; openLB(dd, pending !== null ? pending : (lb.open && cur.d === dd ? cur.i : 0)); pending = null; return; }
    if (h === '#template-all') { if (lb.open) lb.close(); var bs = $('#bundle'); if (bs) bs.scrollIntoView(); return; }
    if (lb.open) lb.close();
    if (p) { selP(KEYS.indexOf(p[1])); $('#policy').scrollIntoView(); }
  }
  window.addEventListener('hashchange', route); route();
})();
