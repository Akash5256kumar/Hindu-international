/* =====================================================================
   HOW IT WORKS — banner + body sections, all from Admin → How It Works
   (content.json → "howPage"; until saved, content/how.default.json).
   Section types: heading · step (consecutive steps share a two-column grid)
   · wide and help (text panels). Hidden sections are skipped.
   Load after js/components.js and before js/script.js.
   ===================================================================== */

(function () {
  'use strict';

  var safeLink = window.vpsSafeLink || function (v, f) { return f || '#'; };

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null && text !== '') node.textContent = text;
    return node;
  }
  function str(v) { return v == null ? '' : String(v).trim(); }
  function list(v) { return Array.isArray(v) ? v : []; }
  function pick(v, allowed, fallback) { return allowed.indexOf(v) !== -1 ? v : fallback; }
  function isMedia(p) { return /^(assets|uploads)\/[\w\-./]+$/.test(p || '') && p.indexOf('..') === -1; }
  function isHex(c) { return /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(c || ''); }

  function image(path, alt, sizes, eager) {
    if (!isMedia(path)) return null;
    var img = el('img');
    if (/\.(jpe?g|png|webp)$/i.test(path)) {
      img.sizes = sizes;
      img.srcset = [480, 828].map(function (w) {
        return 'media.php?src=' + encodeURIComponent(path) + '&w=' + w + ' ' + w + 'w';
      }).concat(path + ' 1600w').join(', ');
    }
    img.src = path;
    img.alt = str(alt);
    if (!eager) img.loading = 'lazy';
    img.decoding = 'async';
    return img;
  }
  function paras(box, text) {
    str(text).split(/\n\s*\n/).forEach(function (p) {
      if (!p.trim()) return;
      var node = el('p');
      p.trim().split('\n').forEach(function (line, i) {
        if (i) node.appendChild(el('br'));
        node.appendChild(document.createTextNode(line));
      });
      box.appendChild(node);
    });
    return box;
  }
  function deco(cls) {
    var s = el('span', cls);
    s.setAttribute('aria-hidden', 'true');
    return s;
  }
  function lotus(cls) {
    var img = el('img', cls);
    img.src = 'assets/images/how/lotus-label.png';
    img.alt = '';
    img.width = 150; img.height = 96;
    img.setAttribute('aria-hidden', 'true');
    return img;
  }

  /* ---------- Content: admin first, then the default file ---------- */
  function merge(saved, def) {
    if (!saved || typeof saved !== 'object') return def;
    var out = {};
    Object.keys(def || {}).forEach(function (k) { out[k] = def[k]; });
    Object.keys(saved).forEach(function (k) { if (saved[k] !== undefined) out[k] = saved[k]; });
    return out;
  }
  function load(done) {
    var c = (window.SITE_CONTENT || {}).howPage;
    if (c && c.banner && Array.isArray(c.sections) && c.closing) {
      return done({ banner: c.banner, sections: c.sections, showFaq: c.showFaq === true, closing: c.closing });
    }
    var get = window.fetch
      ? fetch('content/how.default.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; })
      : Promise.resolve(null);
    get.then(function (d) {
      d = d || {};
      if (!c) return done(d);
      done({
        banner: merge(c.banner, d.banner),
        sections: Array.isArray(c.sections) ? c.sections : d.sections,
        showFaq: c.showFaq === true,
        closing: merge(c.closing, d.closing)
      });
    }, function () { done(c || {}); });
  }

  /* =================================================================
     BANNER — text on one side, photo fading in on the other
     ================================================================= */
  function renderBanner(b) {
    var box = document.getElementById('hw-banner');
    if (!box || !b) return;
    box.textContent = '';
    var pos = pick(b.imagePosition, ['right', 'left'], 'right');
    var align = pick(b.textAlign, ['left', 'center'], 'left');
    var height = pick(b.height, ['small', 'medium', 'large'], 'medium');
    box.className = 'hw-banner hw-banner--img-' + pos + ' hw-banner--' + align + ' hw-banner--' + height;
    if (isHex(b.bgColor)) box.style.setProperty('--hw-banner-bg', b.bgColor);
    if (isMedia(b.bgImage)) box.style.backgroundImage = 'url("' + b.bgImage + '")';

    var img = image(b.image, b.imageAlt, '(max-width: 768px) 100vw, 60vw', true);
    if (img) {
      img.setAttribute('fetchpriority', 'high');
      var media = el('div', 'hw-banner__media');
      media.appendChild(img);
      box.appendChild(media);
    }
    var inner = el('div', 'container hw-banner__inner');
    var content = el('div', 'hw-banner__content');
    if (str(b.label)) {
      var lab = el('p', 'hw-banner__label');
      lab.appendChild(lotus('hw-banner__lotus'));
      lab.appendChild(deco('hw-banner__label-sep'));
      lab.appendChild(el('span', null, str(b.label)));
      content.appendChild(lab);
    }
    /* "First part, second part": the part after the first comma is drawn in saffron on its own line */
    var title = str(b.title) || 'How It Works';
    var h1 = el('h1', 'hw-banner__title');
    h1.id = 'page-title';
    var cut = title.indexOf(', ');
    if (cut > 0) {
      h1.appendChild(document.createTextNode(title.slice(0, cut + 1) + ' '));
      h1.appendChild(el('span', 'hw-accent', title.slice(cut + 2)));
    } else {
      h1.textContent = title;
    }
    content.appendChild(h1);
    if (str(b.text)) content.appendChild(el('p', 'hw-banner__text', str(b.text)));
    content.appendChild(deco('hw-banner__rule'));
    inner.appendChild(content);
    box.appendChild(inner);
  }

  /* =================================================================
     BODY SECTIONS
     ================================================================= */

  /* Glass heading panel; the last two words are drawn in saffron */
  function sectionHeading(s) {
    var wrap = el('section', 'hw-heading');
    var c = el('div', 'container');
    var panel = el('div', 'hw-glass hw-heading__panel');
    panel.appendChild(deco('hw-heading__line'));
    var h = el('h2', 'hw-heading__title');
    var words = str(s.title).split(/\s+/);
    if (words.length > 2) {
      h.appendChild(document.createTextNode(words.slice(0, -2).join(' ') + ' '));
      h.appendChild(el('span', 'hw-accent', words.slice(-2).join(' ')));
    } else {
      h.textContent = str(s.title);
    }
    panel.appendChild(h);
    panel.appendChild(deco('hw-heading__line hw-heading__line--r'));
    c.appendChild(panel);
    wrap.appendChild(c);
    return wrap;
  }

  /* One step card: photo on one side, heading and text on the other */
  function stepCard(s) {
    var side = pick(s.imageSide, ['left', 'right'], 'left');
    var card = el('article', 'hw-glass hw-card hw-card--img-' + side);
    var img = image(s.image, s.imageAlt, '(max-width: 560px) 100vw, (max-width: 900px) 55vw, 340px');
    if (img) {
      var media = el('div', 'hw-card__media');
      media.appendChild(img);
      card.appendChild(media);
    } else {
      card.classList.add('hw-card--no-img');
    }
    var body = el('div', 'hw-card__body');
    body.appendChild(el('h3', 'hw-card__title', str(s.title)));
    body.appendChild(paras(el('div', 'hw-text'), s.text));
    card.appendChild(body);
    return card;
  }
  function stepGrid(steps) {
    var wrap = el('section', 'hw-steps');
    var c = el('div', 'container hw-steps__grid');
    steps.forEach(function (s) { c.appendChild(stepCard(s)); });
    wrap.appendChild(c);
    return wrap;
  }

  /* Text panel: heading | separator | text ("wide" has a saffron bar before the heading) */
  function infoPanel(s) {
    var wrap = el('section', 'hw-info');
    var c = el('div', 'container');
    var panel = el('div', 'hw-glass hw-info__panel' + (s.type === 'wide' ? ' hw-info__panel--bar' : ''));
    panel.appendChild(el('h2', 'hw-info__title', str(s.title)));
    panel.appendChild(deco('hw-info__sep'));
    panel.appendChild(paras(el('div', 'hw-text hw-info__text'), s.text));
    c.appendChild(panel);
    wrap.appendChild(c);
    return wrap;
  }

  function faqSection() {
    var faq = ((window.SITE_CONTENT || {}).how || {}).faq || {};
    var items = list(faq.items).filter(function (f) { return str(f.q) && str(f.a); });
    if (!items.length) return null;
    var wrap = el('section', 'hw-faq');
    wrap.id = 'faq';
    var c = el('div', 'container hw-faq__inner');
    c.appendChild(el('h2', 'hw-faq__title', str(faq.title) || 'Frequently Asked Questions'));
    var box = el('div', 'faq');
    items.forEach(function (f) {
      var d = el('details');
      d.appendChild(el('summary', null, str(f.q)));
      d.appendChild(el('p', null, str(f.a)));
      box.appendChild(d);
    });
    c.appendChild(box);
    wrap.appendChild(c);
    return wrap;
  }

  /* Closing glass panel: lotus | heading and text | buttons */
  function ctaSection(cta) {
    if (!cta || cta.show === false || (!str(cta.title) && !str(cta.text))) return null;
    if (cta.showDesktop === false && cta.showMobile === false) return null;
    var wrap = el('section', 'hw-cta');
    if (cta.showDesktop === false) wrap.classList.add('hw-hide-desktop');
    if (cta.showMobile === false) wrap.classList.add('hw-hide-mobile');
    var c = el('div', 'container');
    var panel = el('div', 'hw-glass hw-cta__panel');
    if (cta.showLotus !== false) {
      var path = isMedia(cta.lotusImage) ? cta.lotusImage : 'assets/images/how/lotus-label.png';
      var lot = el('img', 'hw-cta__lotus');
      lot.src = path;
      lot.alt = '';
      lot.setAttribute('aria-hidden', 'true');
      panel.appendChild(lot);
      panel.appendChild(deco('hw-cta__sep'));
    } else {
      panel.classList.add('hw-cta__panel--no-lotus');
    }
    var body = el('div', 'hw-cta__body');
    if (str(cta.title)) body.appendChild(el('h2', 'hw-cta__title', str(cta.title)));
    if (str(cta.text)) body.appendChild(el('p', 'hw-cta__text', str(cta.text)));
    panel.appendChild(body);
    var actions = el('div', 'hw-cta__actions');
    if (str(cta.primaryText)) {
      var a = el('a', 'hw-btn hw-btn--fill', str(cta.primaryText) + ' →');
      a.href = safeLink(cta.primaryLink, 'services');
      actions.appendChild(a);
    }
    if (str(cta.secondaryText)) {
      var b = el('a', 'hw-btn hw-btn--line', str(cta.secondaryText));
      b.href = safeLink(cta.secondaryLink, 'contact-us');
      actions.appendChild(b);
    }
    if (actions.children.length) panel.appendChild(actions);
    c.appendChild(panel);
    wrap.appendChild(c);
    return wrap;
  }

  function render(data) {
    renderBanner(data.banner);
    var body = document.getElementById('hw-body');
    if (!body) return;
    body.textContent = '';
    var steps = [];
    function flush() { if (steps.length) { body.appendChild(stepGrid(steps)); steps = []; } }
    list(data.sections).forEach(function (s) {
      if (!s || s.show === false || (!str(s.title) && !str(s.text))) return;
      var type = pick(s.type, ['heading', 'step', 'wide', 'help'], 'step');
      if (type === 'step') { steps.push(s); return; }
      flush();
      body.appendChild(type === 'heading' ? sectionHeading(s) : infoPanel(s));
    });
    flush();
    if (data.showFaq) {
      var faq = faqSection();
      if (faq) body.appendChild(faq);
    }
    var cta = ctaSection(data.closing);
    if (cta) body.appendChild(cta);
    if (location.hash) {
      var target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView();
    }
  }

  function start() { load(function (data) { render(data || {}); document.body.classList.add('is-ready'); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
