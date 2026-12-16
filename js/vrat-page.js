/* =====================================================================
   TITHI & VRAT PAGES (vrat.html) — Ekadashi, Purnima, Amavasya, Pradosh
   Vrat, Sankashti Chaturthi, Masik Shivratri and Sankranti.
     /<slug>  (e.g. /ekadashi; vrat.html?name=<slug> also works)
   Content: Admin → Tithi & Vrat pages (SITE_CONTENT.vratPages); until the
   admin has saved it, content/vrat-pages.default.json.
   "Upcoming" dates are worked out for the visitor's place with the same
   Panchang as the Tithi & Utsav page (js/panchang/vrats.js); the place is
   the one chosen there (localStorage "tu-place"), else New Delhi.
   All text is inserted as text, never as HTML.
   ===================================================================== */

(function () {
  'use strict';

  var SITE = 'Hindu.International';
  var ORDER = ['upcoming', 'about', 'vidhi', 'doavoid', 'samagri', 'katha', 'rules', 'significance', 'benefits'];

  /* ---------- helpers ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null && text !== '') n.textContent = text;
    return n;
  }
  function str(v) { return v == null ? '' : String(v).trim(); }
  function list(a) { return Array.isArray(a) ? a.filter(function (x) { return x && typeof x === 'object'; }) : []; }
  function texts(a) { return list(a).map(function (x) { return str(x.text); }).filter(Boolean); }
  function isMedia(p) { return /^(assets|uploads)\/[\w\-./]+$/.test(p || '') && p.indexOf('..') === -1; }
  function paras(value) { return str(value).split(/\n\s*\n/).map(str).filter(Boolean); }
  function lines(node, value) {
    str(value).split('\n').forEach(function (line, i) {
      if (i) node.appendChild(el('br'));
      node.appendChild(document.createTextNode(line));
    });
    return node;
  }
  /* a PNG comes as a much lighter WebP copy (same size, same transparency, made by media.php);
     if that copy cannot load, the original PNG is used */
  function light(path) { return /\.png$/i.test(path) ? 'media.php?src=' + encodeURIComponent(path) + '&w=0&f=webp' : path; }
  function setLight(img, path) {
    var w = light(path);
    if (w !== path) img.onerror = function () { img.onerror = null; img.removeAttribute('srcset'); img.src = path; };
    img.src = w;
  }
  function image(path, alt, cls) {
    if (!isMedia(path)) return null;
    var img = el('img', cls);
    setLight(img, path);
    img.alt = str(alt);
    img.loading = 'lazy';
    img.decoding = 'async';
    return img;
  }
  function lotus() {
    var d = el('div', 'vp-lotus');
    d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<svg viewBox="0 0 64 30"><path d="M32 4c3.6 4.3 3.6 12.9 0 18.8-3.6-5.9-3.6-14.5 0-18.8z"/><path d="M32 22.8c-1.4-6.4-5.7-10.8-10-11.5 0 5.8 3.6 10 10 11.5z"/><path d="M32 22.8c1.4-6.4 5.7-10.8 10-11.5 0 5.8-3.6 10-10 11.5z"/><path d="M32 22.8c-5.7 0-11.5-2.9-14.3-6.5 4.3-1.4 8.6 0 11.5 2.9"/><path d="M32 22.8c5.7 0 11.5-2.9 14.3-6.5-4.3-1.4-8.6 0-11.5 2.9"/><path d="M22 26.4c6.4 1.6 13.6 1.6 20 0"/></svg>';
    return d;
  }
  function bullets(items, cls) {
    var ul = el('ul', 'vp-dots' + (cls ? ' ' + cls : ''));
    items.forEach(function (t) { ul.appendChild(el('li', null, t)); });
    return ul;
  }
  function heading(box, num, title) {
    var h = el('h2', 'vp-h');
    if (num) h.appendChild(el('span', 'vp-h__num', num + '. '));
    h.appendChild(document.createTextNode(title));
    box.appendChild(h);
    return h;
  }
  function textBlock(box, value) {
    var wrap = el('div', 'vp-text');
    paras(value).forEach(function (p) { wrap.appendChild(el('p', null, p)); });
    box.appendChild(wrap);
    return wrap;
  }

  /* ---------- style controls (Admin: global style + per-page "Style changes") ---------- */
  var FONTS = { serif: 'var(--font-serif)', sans: 'var(--font-sans)', deva: "'Noto Serif Devanagari', 'Nirmala UI', serif", georgia: "Georgia, 'Times New Roman', serif" };
  function hex(v) { v = str(v); return /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(v) ? v : ''; }
  function px(v) { v = str(v); return /^\d{1,3}$/.test(v) ? v + 'px' : ''; }
  function applyStyle(node, s) {
    if (!node || !s) return;
    function set(name, value) { if (value) node.style.setProperty(name, value); }
    set('--vp-h-font', FONTS[str(s.headingFont)] || '');
    set('--vp-h-size', px(s.headingSize));
    set('--vp-h-weight', /^[4-7]00$/.test(str(s.headingWeight)) ? str(s.headingWeight) : '');
    set('--vp-h-color', hex(s.headingColor));
    set('--vp-h-align', /^(left|center|right|justify)$/.test(str(s.headingAlign)) ? str(s.headingAlign) : '');
    set('--vp-h-space', px(s.headingSpace));
    set('--vp-t-font', FONTS[str(s.textFont)] || '');
    set('--vp-t-size', px(s.textSize));
    set('--vp-t-color', hex(s.textColor));
    set('--vp-t-align', /^(left|center|right|justify)$/.test(str(s.textAlign)) ? str(s.textAlign) : '');
    set('--vp-lh', /^1\.\d{1,2}$/.test(str(s.lineHeight)) ? str(s.lineHeight) : '');
    set('--vp-ls', /^-?0(\.\d{1,2}em)?$/.test(str(s.letterSpacing)) ? str(s.letterSpacing) : '');
    set('--vp-p-space', px(s.paraSpace));
    set('--vp-bg', hex(s.bg || s.cardBg));
    set('--vp-border', hex(s.borderColor || s.cardBorder));
    set('--vp-bw', px(s.borderWidth));
    set('--vp-radius', px(s.radius));
    set('--vp-pad', px(s.padding));
    set('--vp-gap', px(s.sectionGap));
    [['bellImage', '--vp-bell'], ['lotusLeft', '--vp-lotus-l'], ['lotusRight', '--vp-lotus-r']].forEach(function (d) {
      if (isMedia(s[d[0]])) set(d[1], 'url("/' + s[d[0]] + '")');
    });
  }

  /* ---------- Panchang: the next date of this vrat at the visitor's place ---------- */
  var FALLBACK = { name: 'New Delhi', country: 'India', lat: 28.6139, lon: 77.209, tz: 'Asia/Kolkata' };
  var RASHI = ['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrishchika', 'Dhanu', 'Makar', 'Kumbha', 'Meena'];
  var WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function savedPlace() {
    try {
      var p = JSON.parse(localStorage.getItem('tu-place') || 'null');
      if (p && isFinite(p.lat) && isFinite(p.lon) && p.tz) { new Intl.DateTimeFormat('en-US', { timeZone: p.tz }); return p; }
    } catch (e) { /* storage blocked or bad value */ }
    return null;
  }
  function placeLabel(p) { return (p.near ? 'Near ' : '') + p.name + (p.country ? ', ' + p.country : ''); }
  function pad(n) { return ('0' + n).slice(-2); }
  function isoOf(o) { return o.y + '-' + pad(o.m) + '-' + pad(o.d); }
  function dateOf(iso) { var p = iso.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function longDate(iso) { var d = dateOf(iso); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }
  function weekday(iso) { return WD[dateOf(iso).getUTCDay()]; }

  /* Vrat dates from two days before 'from' to 75 days after, worked out once per page and kept in this
     browser for the day (the Tithi & Utsav page keeps a whole year, used here when it is there) */
  var LISTS = {}, ISO_TIME = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?Z$/;
  function stored(name, test) {
    try {
      var raw = localStorage.getItem(name); if (!raw) return null;
      var c = JSON.parse(raw, function (k, val) { return typeof val === 'string' && ISO_TIME.test(val) ? new Date(val) : val; });
      return c && typeof c.k === 'string' && test(c.k) ? c.v : null;
    } catch (e) { return null; }
  }
  function vratList(place, fromIso, todayIso) {
    var here = [(+place.lat).toFixed(3), (+place.lon).toFixed(3), +place.elev || 0, place.tz].join('|');
    var key = here + '|' + fromIso;
    if (LISTS[key]) return LISTS[key];
    var all = null;
    if (fromIso === todayIso) {
      all = stored('tu-calc-v1', function (k) { return k.indexOf('vr4-20261210.fest3-20261209|' + here + '|' + todayIso + '|') === 0; })
        || stored('vp-calc-v1', function (k) { return k === 'vr4-20261210|' + key; });
    }
    if (!all) {
      var f = fromIso.split('-');
      var start = new Date(Date.UTC(+f[0], +f[1] - 1, +f[2] - 2)), end = new Date(Date.UTC(+f[0], +f[1] - 1, +f[2] + 75));
      all = window.PanchangVrats.list(place, start.toISOString().slice(0, 10), end.toISOString().slice(0, 10));
      if (fromIso === todayIso) { try { localStorage.setItem('vp-calc-v1', JSON.stringify({ k: 'vr4-20261210|' + key, v: all })); } catch (e) { /* storage off */ } }
    }
    return (LISTS[key] = all);
  }

  function nextOccurrence(key, place, fromIso) {
    var P = window.Panchang, V = window.PanchangVrats;
    if (!P || !V) return null;
    var today = P.localDate(new Date(), place.tz);
    var todayIso = isoOf(today);
    var from = fromIso && fromIso > todayIso ? fromIso : todayIso;
    var all = vratList(place, from, todayIso);
    var now = new Date();
    var found = (all[key] || []).filter(function (x) {
      return x.date >= from || (from === todayIso && x.type === 'ekadashi' && x.parana && x.parana.end > now);
    })[0];
    return found || null;
  }

  function autoValue(kind, item, place) {
    var P = window.Panchang;
    if (!item || !P) return '';
    var tz = place.tz;
    function t(d, withDate) { return d ? P.fmt(d, tz, withDate) : ''; }
    function range(s) { return s ? t(s.start) + ' – ' + t(s.end) : ''; }
    switch (kind) {
      case 'name': return item.name || '';
      case 'month': return item.month || '';
      case 'pakshaType': return (item.paksha ? item.paksha + ' Pradosh' : '') + (item.name ? ' (' + item.name + ')' : '');
      case 'date': return longDate(item.date);
      case 'day': return weekday(item.date);
      case 'tithiStart': return item.tithi ? t(item.tithi.start, true) : '';
      case 'tithiEnd': return item.tithi ? t(item.tithi.end, true) : '';
      case 'paranaDate': return item.parana ? longDate(isoOf(item.parana.day)) : '';
      case 'paranaTime': return item.parana ? t(item.parana.start) + ' – ' + t(item.parana.end) : '';
      case 'pradoshKaal': return range(item.muhurat);
      case 'moonrise': return item.moonrise ? t(item.moonrise) : 'No moonrise';
      case 'afterMoonrise': return item.moonrise ? 'After moonrise (' + t(item.moonrise) + ')' : 'After moonrise';
      case 'nishita': return item.nishita ? 'Nishita Kaal: ' + range(item.nishita) : '';
      case 'sankrantiTime': return item.moment ? t(item.moment, true) : '';
      case 'transit':
        var r = RASHI.indexOf(item.rashi);
        return r < 0 ? '' : RASHI[(r + 11) % 12] + ' to ' + RASHI[r];
      case 'punyaKaal': return range(item.punya);
      case 'mahaPunyaKaal': return range(item.maha);
      case 'moonriseLabel': return item.moonrise ? 'Moonrise: ' + t(item.moonrise) : '';
      case 'aparahna':
        var sa = window.PanchangVrats.sunOn(place, item.date);
        return sa && sa.len ? 'Aparahna Kaal: ' + t(sa.part(3)) + ' – ' + t(sa.part(4)) : '';
      case 'sunrise':
      case 'sunset':
        var sun = window.PanchangVrats.sunOn(place, item.date);
        return t(kind === 'sunrise' ? sun.rise : sun.set);
      default: return '';
    }
  }

  /* ---------- sections ---------- */
  function show(box, on) { box.hidden = !on; return on; }

  function renderHero(box, v) {
    box.textContent = '';
    box.className = 'vp-hero vp-tone--' + (v.tone === 'navy' ? 'navy' : 'maroon');
    var media = el('div', 'vp-hero__media' + (v.heroFocus ? ' is-' + str(v.heroFocus) : ''));
    var img = image(v.heroImage, v.heroImageAlt);
    if (img) {
      img.loading = 'eager';
      img.setAttribute('fetchpriority', 'high');
      /* phones get a lighter copy of the same banner (media.php), big screens the original */
      if (/\.(jpe?g|png|webp)$/i.test(str(v.heroImage))) {
        var sized = function (w) { return 'media.php?src=' + encodeURIComponent(str(v.heroImage)) + '&w=' + w; };
        img.srcset = sized(480) + ' 480w, ' + sized(828) + ' 828w, ' + light(str(v.heroImage)) + ' 1600w';
        img.sizes = isMedia(v.heroImageMobile) ? '100vw' : '(max-width: 680px) 140vw, 100vw';          /* a phone shows only the right part of it, larger */
      }
      if (isMedia(v.heroImageMobile)) {          /* own picture for phones */
        var pic = el('picture'), src = el('source');
        src.media = '(max-width: 680px)';
        src.srcset = v.heroImageMobile;
        if (/\.(jpe?g|png|webp)$/i.test(str(v.heroImageMobile))) {
          var msized = function (w) { return 'media.php?src=' + encodeURIComponent(str(v.heroImageMobile)) + '&w=' + w; };
          src.srcset = msized(480) + ' 480w, ' + msized(828) + ' 828w, ' + light(str(v.heroImageMobile)) + ' 1600w';
          src.sizes = '100vw';
        }
        pic.appendChild(src);
        pic.appendChild(img);
        media.appendChild(pic);
      } else media.appendChild(img);
    }
    box.appendChild(media);
    if (img) { box.classList.add('vp-hero--photo'); textShade(img, box); }
    if (img && window.VratAnim) {          /* gentle movement in the banner, on big screens and phones */
      var banner = function (p) { return p ? { path: p, url: light(p) } : null; };
      window.VratAnim.attach(media, banner(str(v.heroImage)), isMedia(v.heroImageMobile) ? banner(str(v.heroImageMobile)) : null);
    }
    var bell = el('span', 'vp-hero__bell'); bell.setAttribute('aria-hidden', 'true');
    var lot = el('span', 'vp-hero__lotus'); lot.setAttribute('aria-hidden', 'true');
    box.appendChild(bell); box.appendChild(lot);
    var inner = el('div', 'container vp-hero__inner');
    var text = el('div', 'vp-hero__text');
    var h1 = lines(el('h1', 'vp-hero__title'), str(v.heroTitle) || str(v.name));
    h1.id = 'page-title';
    text.appendChild(h1);
    text.appendChild(lotus());
    if (str(v.heroText)) text.appendChild(el('p', 'vp-hero__intro', str(v.heroText)));
    inner.appendChild(text);
    box.appendChild(inner);
  }

  /* the text sits on the picture: light letters where its left side is dark, dark letters where it is light */
  function textShade(img, box) {
    var read = function () {
      try {
        var c = document.createElement('canvas'), w = 48, h = 24, x = c.getContext('2d');
        c.width = w; c.height = h;
        x.drawImage(img, 0, 0, img.naturalWidth * .45, img.naturalHeight, 0, 0, w, h);
        var d = x.getImageData(0, 0, w, h).data, sum = 0;
        for (var i = 0; i < d.length; i += 4) sum += .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2];
        box.classList.remove('vp-hero--dark', 'vp-hero--light');
        box.classList.add(sum / (d.length / 4) < 150 ? 'vp-hero--dark' : 'vp-hero--light');
      } catch (e) { /* picture from another site: keep the default colours */ }
    };
    img.addEventListener('load', read);
    if (img.complete && img.naturalWidth) read();
  }

  /* ---------- Your location + date (demo designs: ?demo=1, 2 or 3) ---------- */
  var DEMO = (location.search.match(/[?&]demo=([123])\b/) || [])[1] || '3';   /* 3 = the approved design */
  var PICK = { place: null, from: '' };   /* from: '' = today */
  var BROWSER_TZ = (function () { try { var z = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata'; return z === 'Asia/Calcutta' ? 'Asia/Kolkata' : z; } catch (e) { return 'Asia/Kolkata'; } })();
  function getJSON(url) { return fetch(url, { headers: { Accept: 'application/json' } }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function savePlace(p) { try { localStorage.setItem('tu-place', JSON.stringify(p)); } catch (e) { /* storage blocked */ } }
  function shortDate(iso) { var d = dateOf(iso); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()].slice(0, 3) + ' ' + d.getUTCFullYear(); }
  var ICON = {
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    gps: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
  };

  /* builds the control; onChange() redraws the table */
  function picker(onChange) {
    var wrap = el('div', 'vp-pick vp-pick--d' + DEMO);
    var today = window.Panchang ? isoOf(window.Panchang.localDate(new Date(), PICK.place.tz)) : '';
    var labels = DEMO === '2' ? ['Location', 'From date'] : ['Your Location', 'Check Date'];

    var locBox = el('div', 'vp-pick__item vp-pick__item--loc');
    locBox.innerHTML = '<span class="vp-pick__ico">' + ICON.pin + '</span>';
    var locTxt = el('span', 'vp-pick__txt');
    locTxt.appendChild(el('small', null, labels[0]));
    var locBtn = el('button', 'vp-pick__btn');
    locBtn.type = 'button';
    locBtn.setAttribute('aria-haspopup', 'dialog');
    locBtn.setAttribute('aria-expanded', 'false');
    locTxt.appendChild(locBtn);
    locBox.appendChild(locTxt);

    var dateBox = el('label', 'vp-pick__item vp-pick__item--date');
    dateBox.innerHTML = '<span class="vp-pick__ico">' + ICON.cal + '</span>';
    var dateTxt = el('span', 'vp-pick__txt');
    dateTxt.appendChild(el('small', null, labels[1]));
    var dateShow = el('span', 'vp-pick__val');
    dateTxt.appendChild(dateShow);
    dateBox.appendChild(dateTxt);
    var input = el('input', 'vp-pick__date');
    input.type = 'date';
    input.setAttribute('aria-label', 'Show the date on or after this day');
    if (today) { input.min = today; input.value = PICK.from || today; }
    dateBox.appendChild(input);

    function paint() {
      locBtn.innerHTML = '';
      locBtn.appendChild(document.createTextNode(placeLabel(PICK.place)));
      locBtn.insertAdjacentHTML('beforeend', ICON.down);
      dateShow.innerHTML = '';
      dateShow.appendChild(document.createTextNode(PICK.from && PICK.from !== today ? shortDate(PICK.from) : 'Today, ' + (today ? shortDate(today) : '')));
      dateShow.insertAdjacentHTML('beforeend', ICON.down);
    }
    input.addEventListener('change', function () { PICK.from = input.value || ''; paint(); onChange(); });
    dateBox.addEventListener('click', function (e) {
      if (e.target === input) return;
      try { input.showPicker(); } catch (er) { input.focus(); }
    });

    /* city search: current location (GPS) or any city */
    var pop = el('div', 'vp-pop');
    pop.hidden = true;
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Choose your location');
    var gps = el('button', 'vp-pop__gps');
    gps.type = 'button';
    gps.innerHTML = ICON.gps;
    gps.appendChild(document.createTextNode('Use my current location'));
    var q = el('input', 'vp-pop__q');
    q.type = 'search';
    q.placeholder = 'Search city, e.g. Varanasi, London';
    q.setAttribute('aria-label', 'Search any city, town or country');
    var ul = el('ul', 'vp-pop__list');
    var msg = el('p', 'vp-pop__msg');
    pop.appendChild(gps); pop.appendChild(q); pop.appendChild(ul); pop.appendChild(msg);
    locBox.appendChild(pop);

    function setPlace(p) {
      PICK.place = p;
      savePlace(p);
      paint();
      onChange();
    }
    function close() { pop.hidden = true; locBtn.setAttribute('aria-expanded', 'false'); }
    locBtn.addEventListener('click', function () {
      pop.hidden = !pop.hidden;
      locBtn.setAttribute('aria-expanded', pop.hidden ? 'false' : 'true');
      if (!pop.hidden) { q.value = ''; ul.innerHTML = ''; msg.textContent = ''; setTimeout(function () { q.focus(); }, 30); }
    });
    document.addEventListener('click', function (e) { if (!pop.hidden && !locBox.contains(e.target)) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { close(); locBtn.focus(); } });
    var results = [], timer;
    q.addEventListener('input', function () {
      clearTimeout(timer);
      var s = q.value.trim();
      if (s.length < 2) { ul.innerHTML = ''; msg.textContent = ''; return; }
      timer = setTimeout(function () {
        msg.textContent = 'Searching…';
        getJSON('panchang-place.php?q=' + encodeURIComponent(s)).then(function (r) {
          if (q.value.trim() !== s) return;
          results = r || [];
          msg.textContent = results.length ? '' : 'No place found. Try a nearby bigger town.';
          ul.innerHTML = '';
          results.forEach(function (c, i) {
            var li = el('li'), b = el('button', null, c.name);
            b.type = 'button';
            b.setAttribute('data-i', String(i));
            b.appendChild(el('small', null, [c.region, c.country].filter(Boolean).join(', ')));
            li.appendChild(b);
            ul.appendChild(li);
          });
        }).catch(function () { msg.textContent = 'Search is not available right now. Please try again.'; });
      }, 300);
    });
    ul.addEventListener('click', function (e) {
      var b = e.target.closest('[data-i]');
      if (!b) return;
      setPlace(results[+b.getAttribute('data-i')]);
      close();
    });
    gps.addEventListener('click', function () { locate(true, function (p) { setPlace(p); close(); }, function (t) { msg.textContent = t; }); });

    wrap.appendChild(locBox);
    wrap.appendChild(dateBox);
    paint();
    wrap.repaint = paint;
    return wrap;
  }

  /* GPS position → place (the town name comes from our list of places) */
  function locate(manual, done, say) {
    if (!navigator.geolocation) { if (manual) say('This browser cannot share location. Please search your city.'); return; }
    if (manual) say('Finding your location…');
    navigator.geolocation.getCurrentPosition(function (pos) {
      var lat = +pos.coords.latitude.toFixed(4), lon = +pos.coords.longitude.toFixed(4);
      var p = { name: 'Your location', country: '', lat: lat, lon: lon, tz: BROWSER_TZ, gps: true };
      getJSON('panchang-place.php?lat=' + lat + '&lon=' + lon).then(function (c) {
        if (c) { p.name = c.name; p.region = c.region; p.country = c.country; p.near = c.km > 8; if (c.tz) p.tz = c.tz; }
        done(p);
      }).catch(function () { done(p); });
    }, function () { if (manual) say('Location permission was not given. Please search your city.'); },
    { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
  }

  /* first visit: browser time zone at once, then the visitor's own location if allowed */
  function autoPlace(apply) {
    var saved = savedPlace();
    if (saved && !saved.gps) return;
    if (!saved && BROWSER_TZ !== 'Asia/Kolkata') {
      getJSON('panchang-place.php?tz=' + encodeURIComponent(BROWSER_TZ)).then(function (c) { if (c && !savedPlace()) apply(c, false); }).catch(function () {});
    }
    function go() { locate(false, function (p) { apply(p, true); }, function () {}); }
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'geolocation' }).then(function (s) { if (s.state !== 'denied') go(); }).catch(go);
    } else go();
  }

  function renderUpcoming(box, v, num) {
    var rows = list(v.upcomingRows).filter(function (r) { return str(r.label); });
    if (!show(box, !!(str(v.upcomingTitle) || rows.length))) return;
    if (!box.isConnected) return;   /* first pass only checks whether the box shows */
    heading(box, num, str(v.upcomingTitle));
    if (str(v.upcomingIntro)) box.appendChild(el('p', 'vp-intro', str(v.upcomingIntro)));
    if (!PICK.place) PICK.place = savedPlace() || FALLBACK;
    var body = el('div', 'vp-up');
    var table = el('dl', 'vp-up__table');
    function fill() {
      var item = null;
      try { item = nextOccurrence(str(v.vrat), PICK.place, PICK.from); } catch (e) { item = null; }
      table.innerHTML = '';
      rows.forEach(function (r) {
        var val = str(r.value) || autoValue(str(r.auto), item, PICK.place) || 'See your local Panchang';
        var row = el('div');
        row.appendChild(el('dt', null, str(r.label) + ':'));
        row.appendChild(el('dd', null, val));
        table.appendChild(row);
      });
      return item;
    }
    var item = fill();
    body.appendChild(table);
    var img = image(v.upcomingImage, '', 'vp-up__img');
    if (img) body.appendChild(img); else body.classList.add('is-solo');

    if (DEMO) {
      var pick = picker(fill);
      if (DEMO === '2') box.appendChild(pick);
      box.appendChild(body);
      if (DEMO !== '2') box.appendChild(pick);
      autoPlace(function (p, save) { PICK.place = p; if (save) savePlace(p); pick.repaint(); fill(); });
    } else {
      box.appendChild(body);
      if (item) {
        var loc = el('p', 'vp-up__place');
        loc.appendChild(document.createTextNode('Timings shown for ' + placeLabel(PICK.place) + '. '));
        var a = el('a', null, 'Change city');
        a.href = 'tithi-utsav#tu-location';
        loc.appendChild(a);
        box.appendChild(loc);
      }
    }
    if (str(v.upcomingNote)) box.appendChild(el('p', 'vp-note', str(v.upcomingNote)));
  }

  function renderAbout(box, v, num) {
    if (!show(box, !!(str(v.aboutTitle) || str(v.aboutText)))) return;
    heading(box, num, str(v.aboutTitle));
    textBlock(box, v.aboutText);
    var img = image(v.aboutImage, '', 'vp-card__art vp-card__art--about');
    if (img) box.appendChild(img);
  }

  function renderVidhi(box, v, num) {
    var steps = texts(v.vidhiSteps);
    if (!show(box, !!(str(v.vidhiTitle) || steps.length))) return;
    heading(box, num, str(v.vidhiTitle));
    if (str(v.vidhiIntro)) box.appendChild(el('p', 'vp-intro', str(v.vidhiIntro)));
    var ol = el('ol', 'vp-steps');
    steps.forEach(function (s) { ol.appendChild(el('li', null, s)); });
    box.appendChild(ol);
  }

  function renderDoAvoid(box, v, num) {
    var yes = texts(v.doList), no = texts(v.avoidList);
    if (!show(box, !!(yes.length || no.length))) return;
    heading(box, num, str(v.doAvoidTitle));
    var two = el('div', 'vp-da');
    [[yes, v.doTitle, 'do'], [no, v.avoidTitle, 'avoid']].forEach(function (x) {
      if (!x[0].length) return;
      var col = el('div', 'vp-da__col vp-da__col--' + x[2]);
      col.appendChild(el('h3', 'vp-da__h', str(x[1]) || (x[2] === 'do' ? 'What to Do' : 'What to Avoid')));
      col.appendChild(bullets(x[0]));
      two.appendChild(col);
    });
    box.appendChild(two);
  }

  function renderSamagri(box, v, num) {
    var items = texts(v.samagriList);
    if (!show(box, !!(str(v.samagriTitle) || items.length))) return;
    heading(box, num, str(v.samagriTitle));
    if (str(v.samagriIntro)) box.appendChild(el('p', 'vp-intro', str(v.samagriIntro)));
    box.appendChild(bullets(items, 'vp-dots--orange'));
    var img = image(v.samagriImage, '', 'vp-card__art vp-card__art--samagri');
    if (img) box.appendChild(img);
  }

  function renderText(box, title, text, num) {
    if (!show(box, !!(str(title) || str(text)))) return;
    heading(box, num, str(title));
    textBlock(box, text);
  }

  function renderRules(box, v, num) {
    var rules = list(v.rulesList).filter(function (r) { return str(r.text) || str(r.bold); });
    if (!show(box, !!(str(v.rulesTitle) || rules.length))) return;
    heading(box, num, str(v.rulesTitle));
    if (str(v.rulesIntro)) box.appendChild(el('p', 'vp-intro', str(v.rulesIntro)));
    var ul = el('ul', 'vp-dots vp-dots--orange');
    rules.forEach(function (r) {
      var li = el('li');
      if (str(r.bold)) { li.appendChild(el('b', null, str(r.bold))); li.appendChild(document.createTextNode(' ')); }
      li.appendChild(document.createTextNode(str(r.text)));
      ul.appendChild(li);
    });
    box.appendChild(ul);
    if (str(v.rulesNote)) box.appendChild(el('p', 'vp-rules-note' + (v.rulesNoteItalic === false ? '' : ' is-italic'), str(v.rulesNote)));
  }

  function renderBenefits(box, v, num) {
    var items = texts(v.benefitsList);
    if (!show(box, !!(str(v.benefitsTitle) || items.length))) return;
    heading(box, num, str(v.benefitsTitle));
    if (str(v.benefitsIntro)) box.appendChild(el('p', 'vp-intro', str(v.benefitsIntro)));
    box.appendChild(bullets(items, 'vp-dots--orange'));
  }

  function renderFaq(box, v) {
    var faqs = list(v.faqs).filter(function (f) { return str(f.q) && str(f.a); });
    if (!show(box, faqs.length > 0)) return;
    var inner = el('div', 'container vp-faq__inner');
    var h = el('h2', 'vp-faq__title', str(v.faqTitle) || 'Frequently Asked Questions');
    inner.appendChild(h);
    var wrap = el('div', 'vp-faq__list');
    faqs.forEach(function (f, i) {
      var d = el('details', 'vp-faq__item');
      var s = el('summary');
      s.appendChild(el('span', null, 'Q' + (i + 1) + '. ' + str(f.q)));
      s.insertAdjacentHTML('beforeend', '<svg class="vp-faq__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>');
      d.appendChild(s);
      var a = el('div', 'vp-faq__a');
      paras(f.a).forEach(function (p) { a.appendChild(el('p', null, p)); });
      d.appendChild(a);
      wrap.appendChild(d);
    });
    inner.appendChild(wrap);
    box.appendChild(inner);
    var l = el('span', 'vp-faq__lotus vp-faq__lotus--left'), r = el('span', 'vp-faq__lotus vp-faq__lotus--right');
    l.setAttribute('aria-hidden', 'true'); r.setAttribute('aria-hidden', 'true');
    box.appendChild(l); box.appendChild(r);
  }

  /* ---------- page ---------- */
  function currentSlug() {
    var q = '';
    try { q = (new URLSearchParams(location.search).get('name') || '').toLowerCase(); } catch (e) { q = ''; }
    if (/^[a-z0-9-]+$/.test(q)) return q;
    return location.pathname.replace(/^\/+|\/+$/g, '').replace(/\.html$/i, '').toLowerCase();
  }

  function setMeta(sel, attr, value) {
    var n = document.head.querySelector(sel);
    if (n && value) n.setAttribute(attr, value);
  }
  function applySeo(v) {
    var title = str(v.seoTitle) || str(v.name) + ': Date, Significance & Puja Vidhi | ' + SITE;
    var desc = str(v.seoDescription) || str(v.heroText);
    var url = location.origin + '/' + str(v.slug);
    document.title = title;
    setMeta('meta[name="description"]', 'content', desc);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', desc);
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('link[rel="canonical"]', 'href', url);
    if (isMedia(v.heroImage)) setMeta('meta[property="og:image"]', 'content', location.origin + '/' + v.heroImage);
  }

  function render(data) {
    var main = document.getElementById('main');
    var slug = currentSlug();
    var v = list(data && data.items).filter(function (x) { return str(x.slug) === slug && x.show !== false; })[0];
    if (!v) {
      document.title = 'Page not found | ' + SITE;
      var hero = document.getElementById('vp-hero');
      hero.innerHTML = '';
      var c = el('div', 'container vp-missing');
      c.appendChild(el('h1', 'vp-hero__title', 'This page could not be found'));
      var p = el('p'); p.appendChild(document.createTextNode('See all vrat and festival dates on ')); var a = el('a', null, 'Tithi & Utsav'); a.href = 'tithi-utsav'; p.appendChild(a); p.appendChild(document.createTextNode('.'));
      c.appendChild(p);
      hero.appendChild(c);
      return;
    }
    applySeo(v);
    applyStyle(main, data.style);
    list(v.styles).filter(function (s) { return str(s.section) === 'all'; }).forEach(function (s) { applyStyle(main, s); });
    main.classList.add('vp-tone--' + (v.tone === 'navy' ? 'navy' : 'maroon'));
    if (DEMO) main.classList.add('vp-demo', 'vp-demo--' + DEMO);
    main.classList.add('vp-page--' + str(v.slug).replace(/[^a-z0-9-]/g, ''));

    renderHero(document.getElementById('vp-hero'), v);
    var renderers = {
      upcoming: renderUpcoming, about: renderAbout, vidhi: renderVidhi, doavoid: renderDoAvoid, samagri: renderSamagri,
      katha: function (b, x, n) { renderText(b, x.kathaTitle, x.kathaText, n); },
      rules: renderRules,
      significance: function (b, x, n) { renderText(b, x.significanceTitle, x.significanceText, n); },
      benefits: renderBenefits
    };
    var num = 0;
    ORDER.forEach(function (key) {
      var box = document.getElementById('vp-' + key);
      box.textContent = '';
      var probe = el('div');
      renderers[key](probe, v, 0);
      if (probe.hidden) { box.hidden = true; return; }
      num += 1;
      renderers[key](box, v, num);
    });
    /* a row whose boxes are all hidden is hidden too; a lone box takes the full row */
    Array.prototype.forEach.call(document.querySelectorAll('.vp-row'), function (row) {
      var shown = Array.prototype.filter.call(row.children, function (c) { return !c.hidden; }).length;
      row.hidden = shown === 0;
      row.setAttribute('data-count', String(shown));
    });
    renderFaq(document.getElementById('vp-faq'), v);
    renderMore(data, v);

    list(v.styles).forEach(function (s) {
      var key = str(s.section);
      if (key === 'all') return;
      applyStyle(document.querySelector('[data-sec="' + key + '"]'), s);
    });
  }

  /* ---------- "Other Tithi & Vrat" carousel above the FAQ ----------
     The other vrat pages, soonest first, with the next date for the visitor's place from the same
     Panchang as "Upcoming" (js/panchang/vrats.js). No date is shown when the Panchang cannot give one.
     Layers (each can be animated on its own): background scene → river glow → diyas →
     card pictures → frosted glass → text and date badge → arrows. Endless loop, no dots. */
  var MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function nextDates(keys, place) {
    var P = window.Panchang, V = window.PanchangVrats, out = {};
    if (!P || !V) return out;
    try {
      var today = isoOf(P.localDate(new Date(), place.tz));
      var all = vratList(place, today, today);
      keys.forEach(function (k) { var x = (all[k] || []).filter(function (i) { return i.date >= today; })[0]; if (x) out[k] = x.date; });
      out._today = today;
    } catch (e) { /* Panchang not ready: the cards show without dates */ }
    return out;
  }
  function daysBetween(a, b) { return Math.round((dateOf(b) - dateOf(a)) / 864e5); }
  function svgIcon(html, cls) { var s = el('span', cls); s.setAttribute('aria-hidden', 'true'); s.innerHTML = html; return s; }
  var ICON_CAL = '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2"/></svg>';

  function renderMore(data, v) {
    var others = list(data.items).filter(function (x) { return x.show !== false && str(x.slug) && str(x.slug) !== str(v.slug); });
    if (!others.length) return;
    var place = PICK.place || savedPlace() || FALLBACK;
    var dates = nextDates(others.map(function (x) { return str(x.vrat); }), place);
    others.sort(function (a, b) { return (dates[str(a.vrat)] || '9999') < (dates[str(b.vrat)] || '9999') ? -1 : 1; });

    var sec = el('section', 'vp-more');
    sec.setAttribute('aria-labelledby', 'vp-more-title');

    /* background: the picture, its lower part (river) behind the cards. Its own diyas, lotus and bells
       are cut out so they stay in view and can move: the diyas float on a strip of water below the cards,
       the bells hang in the top-right corner. The diyas drift on the water, flames flicker, the water
       ripples, the lotus sways, the bells swing and petals drift down. Nothing is drawn on top. */
    var bg = el('div', 'vp-more__bg');
    bg.setAttribute('aria-hidden', 'true');
    var style = (data && data.style) || {};
    var own = isMedia(str(style.moreBackground)) ? str(style.moreBackground) : '';
    var anim = own ? '' : (location.search.match(/[?&]anim=([12])\b/) || [])[1] || '1';
    var art = el('div', 'vp-more__art');
    var IMG = 'assets/images/vrat/more-';
    function pos(n, b, W, H) { n.style.cssText = 'left:' + (b[0] / W * 100) + '%;top:' + (b[1] / H * 100) + '%;width:' + (b[2] / W * 100) + '%;height:' + (b[3] / H * 100) + '%'; return n; }
    function layer(tag, cls, src, box, parent) {
      var n = el(tag, cls);
      if (src) { n.alt = ''; n.setAttribute('data-src', src); }
      if (box) pos(n, box, 1600, 700);
      (parent || art).appendChild(n);
      return n;
    }
    var BELLS = [[1298, 0, 74, 118], [1359, 0, 74, 146], [1420, 0, 74, 110]], BR = 1494, bells = [];
    layer('img', 'vp-more__scene', own || IMG + 'bg-clean.jpg');
    if (!own) {
      if (anim) {
        sec.classList.add('vp-more--anim', 'vp-more--a' + anim);
        if (!document.getElementById('vp-ripple')) {
          var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          svg.setAttribute('class', 'vp-more__svg');
          svg.innerHTML = '<filter id="vp-ripple" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.005 0.07" numOctaves="2" seed="4"><animate attributeName="baseFrequency" dur="9s" values="0.005 0.07;0.006 0.09;0.005 0.07" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" scale="12" xChannelSelector="R" yChannelSelector="G"/></filter>';
          document.body.appendChild(svg);
        }
        layer('img', 'vp-more__ripple', IMG + 'bg-clean.jpg');
        layer('span', 'vp-more__sun', '', [333, 243, 140, 140]);
      }
      layer('img', 'vp-more__lotus', IMG + 'lotus.png', [1328, 522, 270, 140]);
      /* the picture's four diyas: the big one with the flowers bobs in place, the three small ones
         sit a little lower (on the water below the cards) and drift to and fro */
      [[1, [60, 480, 200, 170], [85, 8, 28, 104]], [2, [306, 582, 156, 146], [66, 8, 22, 62]], [3, [885, 570, 178, 158], [78, 12, 24, 68]], [4, [1194, 598, 116, 130], [52, 9, 18, 47]]].forEach(function (d) {
        var b = d[1], f = d[2];
        var w = layer('span', 'vp-more__diya vp-more__diya--' + d[0], '', b);
        if (d[0] > 1) w.appendChild(pos(el('span', 'vp-more__refl'), [b[2] * .1, b[3] * .58, b[2] * .8, b[3] * .4], b[2], b[3]));
        layer('img', 'vp-more__diya-img', IMG + 'diya-' + d[0] + '.png', null, w);
        var g = f[2] * 3.4;
        w.appendChild(pos(el('span', 'vp-more__glow'), [f[0] + f[2] / 2 - g / 2, f[1] + f[3] * .45 - g / 2, g, g], b[2], b[3]));
        var fl = el('img', 'vp-more__fl'); fl.alt = ''; fl.setAttribute('data-src', IMG + 'flame-' + d[0] + '.png');
        w.appendChild(pos(fl, f, b[2], b[3]));
      });
      if (anim) {
        /* petals drifting down */
        [[60, 1, 0], [230, 2, -4], [1080, 1, -7], [1260, 2, -2.5], [420, 1, -9.5], [1500, 1, -5.5], [150, 2, -12]].forEach(function (p, i) {
          var fall = el('span', 'vp-more__fall vp-more__fall--' + (i % 3 + 1));
          fall.style.left = (p[0] / 16) + '%';
          fall.style.animationDelay = p[2] + 's';
          layer('img', 'vp-more__petal', IMG + 'petal-' + p[1] + '.png', [0, 280 + (i % 3) * 25, p[1] === 1 ? 30 : 34, p[1] === 1 ? 17 : 19], fall);
          art.appendChild(fall);
        });
      }
      /* the bells hang from the top edge of the band */
      bells = BELLS.map(function (b, i) {
        var n = el('img', 'vp-more__bell vp-more__bell--' + (i + 1));
        n.alt = ''; n.setAttribute('data-src', IMG + 'bell-' + (i + 1) + '.png');
        bg.appendChild(n);
        return n;
      });
    }
    bg.insertBefore(art, bg.firstChild);
    sec.appendChild(bg);
    /* the band keeps its height; only a strip below the cards is added, as tall as the diyas need.
       The picture is anchored at the bottom (on a phone, its right side: diya, lotus). */
    function fit() {
      var W = sec.clientWidth, H, s, P;
      if (own) { H = sec.clientHeight; s = Math.max(W / 1600, H / 700); }
      else {
        sec.style.paddingBottom = '';
        var base = sec.clientHeight - parseFloat(getComputedStyle(sec).paddingBottom);
        s = W / 1600;
        for (var k = 0; k < 4; k++) { P = Math.round(104 * s); H = base + P; s = Math.max(W / 1600, H / 700); }
        P = Math.round(104 * s); H = base + P;
        sec.style.paddingBottom = P + 'px';
      }
      var w = 1600 * s, h = 700 * s, left = !own && w > 2 * W ? W - w : (W - w) / 2, top = own ? (H - h) * 0.22 : H - h;
      art.style.cssText = 'width:' + w + 'px;height:' + h + 'px;left:' + left + 'px;top:' + top + 'px';
      var q = (W < 761 ? .5 : .85) * s, R = W < 761 ? W - 4 : Math.min(W, left + BR * s);
      bells.forEach(function (n, i) {
        var b = BELLS[i];
        n.style.cssText = 'left:' + (R - (BR - b[0]) * q) + 'px;top:0;width:' + (b[2] * q) + 'px;height:' + (b[3] * q) + 'px';
      });
    }

    var wrap = el('div', 'container vp-more__inner');
    var head = el('div', 'vp-more__head');
    var tw = el('div', 'vp-more__titles');
    var h = el('h2', 'vp-more__title');
    h.id = 'vp-more-title';
    h.appendChild(document.createTextNode('Other '));
    h.appendChild(el('span', 'vp-more__accent', 'Tithi & Vrat'));
    tw.appendChild(h);
    tw.appendChild(svgIcon('<svg viewBox="0 0 240 24"><path d="M0 12h92M148 12h92"/><circle cx="96" cy="12" r="2.4"/><circle cx="144" cy="12" r="2.4"/><path d="M120 4c3 3.6 3 10.8 0 15.6-3-4.8-3-12 0-15.6zM120 19.6c-1.2-5.4-4.8-9-8.4-9.6 0 4.8 3 8.4 8.4 9.6zM120 19.6c1.2-5.4 4.8-9 8.4-9.6 0 4.8-3 8.4-8.4 9.6z"/></svg>', 'vp-more__orn'));
    head.appendChild(tw);
    wrap.appendChild(head);

    var stage = el('div', 'vp-more__stage');
    var prev = el('button', 'vp-more__btn vp-more__btn--prev'), next = el('button', 'vp-more__btn vp-more__btn--next');
    prev.type = next.type = 'button';
    prev.setAttribute('aria-label', 'Previous'); next.setAttribute('aria-label', 'Next');
    prev.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
    next.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
    var view = el('div', 'vp-more__view');
    var track = el('ul', 'vp-more__track');

    others.forEach(function (x, i) {
      var key = str(x.vrat), iso = dates[key], n = iso ? daysBetween(dates._today, iso) : -1;
      var li = el('li', 'vp-mc' + (i === 0 && iso ? ' is-next' : ''));
      li.style.setProperty('--i', i);
      var a = el('a', 'vp-mc__link');
      a.href = str(x.slug);
      a.setAttribute('aria-label', str(x.name) + (iso ? ', ' + weekday(iso) + ' ' + longDate(iso) : '') + ': view details');
      var media = el('span', 'vp-mc__media');
      var pic = [str(x.cardImage), str(x.heroImage), str(x.aboutImage)].filter(isMedia)[0];
      if (pic) { var im = el('img', 'vp-mc__img'); im.alt = ''; im.setAttribute('data-src', pic); media.appendChild(im); }
      a.appendChild(media);
      if (iso) {
        var d = dateOf(iso), badge = el('span', 'vp-mc__badge');
        badge.appendChild(el('b', null, MON3[d.getUTCMonth()]));
        var dd = el('span', 'vp-mc__day');
        dd.appendChild(el('strong', null, String(d.getUTCDate())));
        dd.appendChild(el('small', null, WD[d.getUTCDay()].slice(0, 3)));
        badge.appendChild(dd);
        a.appendChild(badge);
      }
      var glass = el('span', 'vp-mc__glass');
      glass.appendChild(el('b', 'vp-mc__name', str(x.name)));
      var row = el('span', 'vp-mc__row');
      if (iso) {
        var pill = el('span', 'vp-mc__count');
        pill.appendChild(svgIcon(ICON_CAL, 'vp-mc__cal'));
        pill.appendChild(document.createTextNode(n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : 'In ' + n + ' days'));
        row.appendChild(pill);
      }
      row.appendChild(el('span', 'vp-mc__more', 'View details →'));
      glass.appendChild(row);
      a.appendChild(glass);
      li.appendChild(a);
      track.appendChild(li);
    });
    view.appendChild(track);
    stage.appendChild(prev);
    stage.appendChild(view);
    stage.appendChild(next);
    wrap.appendChild(stage);
    sec.appendChild(wrap);
    var faq = document.getElementById('vp-faq');
    faq.parentNode.insertBefore(sec, faq);
    fit();
    window.addEventListener('resize', fit);
    window.addEventListener('load', fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

    /* endless loop: slide one card, then move that card to the other end without a jump */
    var busy = false;
    function shift() {
      var c = track.children[0];
      return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || 0) : 0;
    }
    function fits() { return track.children.length <= Math.round(view.clientWidth / Math.max(1, shift())); }
    function slide(dir) {
      if (busy || fits()) return;
      busy = true;
      var w = shift();
      if (dir > 0) {
        track.style.transition = '';
        track.style.transform = 'translateX(' + (-w) + 'px)';
        onEnd(function () {
          track.style.transition = 'none';
          track.appendChild(track.firstElementChild);
          track.style.transform = 'translateX(0)';
          void track.offsetWidth;
          track.style.transition = '';
          busy = false;
        });
      } else {
        track.style.transition = 'none';
        track.insertBefore(track.lastElementChild, track.firstElementChild);
        track.style.transform = 'translateX(' + (-w) + 'px)';
        void track.offsetWidth;
        track.style.transition = '';
        track.style.transform = 'translateX(0)';
        onEnd(function () { busy = false; });
      }
    }
    function onEnd(fn) {
      var done = false;
      var finish = function () { if (done) return; done = true; track.removeEventListener('transitionend', finish); fn(); };
      track.addEventListener('transitionend', finish);
      setTimeout(finish, 900);   /* reduced motion or no transition */
    }
    prev.addEventListener('click', function () { slide(-1); });
    next.addEventListener('click', function () { slide(1); });
    /* swipe on phones */
    var x0 = null, y0 = 0;
    view.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    view.addEventListener('touchend', function (e) {
      if (x0 == null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) slide(dx < 0 ? 1 : -1);
    }, { passive: true });
    function arrows() { stage.classList.toggle('is-static', fits()); }
    arrows();
    window.addEventListener('resize', arrows);

    /* pictures load as the section comes near; the cards rise in when it is in view */
    function loadPictures() {
      Array.prototype.forEach.call(sec.querySelectorAll('img[data-src]'), function (im) { im.decoding = 'async'; setLight(im, im.getAttribute('data-src')); im.removeAttribute('data-src'); });
    }
    if ('IntersectionObserver' in window) {
      var near = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { loadPictures(); near.disconnect(); } }, { rootMargin: '600px 0px' });
      near.observe(sec);
      var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { sec.classList.add('is-in'); io.disconnect(); } }, { threshold: 0.2 });
      io.observe(sec);
    } else { loadPictures(); sec.classList.add('is-in'); }
  }

  function load(done) {
    var c = (window.SITE_CONTENT || {}).vratPages;
    if (c && Array.isArray(c.items) && c.items.length) return done(c);
    fetch('content/vrat-pages.default.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(done, function () { done(null); });
  }

  function start() { load(function (d) { render(d || { items: [] }); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
