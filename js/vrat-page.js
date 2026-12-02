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
  function image(path, alt, cls) {
    if (!isMedia(path)) return null;
    var img = el('img', cls);
    img.src = path;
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

  function nextOccurrence(key, place) {
    var P = window.Panchang, V = window.PanchangVrats;
    if (!P || !V) return null;
    var today = P.localDate(new Date(), place.tz);
    var from = isoOf(today);
    var end = new Date(Date.UTC(today.y, today.m - 1, today.d + 75));
    var start = new Date(Date.UTC(today.y, today.m - 1, today.d - 2));
    var all = V.list(place, start.toISOString().slice(0, 10), end.toISOString().slice(0, 10));
    var now = new Date();
    var found = (all[key] || []).filter(function (x) {
      return x.date >= from || (x.type === 'ekadashi' && x.parana && x.parana.end > now);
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
      case 'sunrise':
      case 'sunset':
        var sun = window.PanchangVrats.sunOn(place, item.date);
        return t(kind === 'sunrise' ? sun.rise : sun.set);
      default: return '';
    }
  }

  var OCC;   /* the next date, worked out once */

  /* ---------- sections ---------- */
  function show(box, on) { box.hidden = !on; return on; }

  function renderHero(box, v) {
    box.textContent = '';
    box.className = 'vp-hero vp-tone--' + (v.tone === 'navy' ? 'navy' : 'maroon');
    var media = el('div', 'vp-hero__media' + (v.heroFocus ? ' is-' + str(v.heroFocus) : ''));
    var img = image(v.heroImage, v.heroImageAlt);
    if (img) { img.loading = 'eager'; img.setAttribute('fetchpriority', 'high'); media.appendChild(img); }
    box.appendChild(media);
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

  function renderUpcoming(box, v, num) {
    var rows = list(v.upcomingRows).filter(function (r) { return str(r.label); });
    if (!show(box, !!(str(v.upcomingTitle) || rows.length))) return;
    heading(box, num, str(v.upcomingTitle));
    if (str(v.upcomingIntro)) box.appendChild(el('p', 'vp-intro', str(v.upcomingIntro)));
    var body = el('div', 'vp-up');
    var table = el('dl', 'vp-up__table');
    var place = savedPlace() || FALLBACK;
    if (OCC === undefined) { try { OCC = nextOccurrence(str(v.vrat), place); } catch (e) { OCC = null; } }
    var item = OCC;
    rows.forEach(function (r) {
      var val = str(r.value) || autoValue(str(r.auto), item, place) || 'See your local Panchang';
      var row = el('div');
      row.appendChild(el('dt', null, str(r.label) + ':'));
      row.appendChild(el('dd', null, val));
      table.appendChild(row);
    });
    body.appendChild(table);
    var img = image(v.upcomingImage, '', 'vp-up__img');
    if (img) body.appendChild(img); else body.classList.add('is-solo');
    box.appendChild(body);
    if (item) {
      var loc = el('p', 'vp-up__place');
      loc.appendChild(document.createTextNode('Timings shown for ' + placeLabel(place) + '. '));
      var a = el('a', null, 'Change city');
      a.href = 'tithi-utsav#tu-location';
      loc.appendChild(a);
      box.appendChild(loc);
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

    list(v.styles).forEach(function (s) {
      var key = str(s.section);
      if (key === 'all') return;
      applyStyle(document.querySelector('[data-sec="' + key + '"]'), s);
    });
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
