/* Home — "Our Services" carousel (css/home-services.css)
   1. One card for every service that is live in the admin, each with its own banner photo.
      The first four carry the homepage names below; the rest use the service's title.
   2. Laptop: four cards in view, the arrows bring the next four (after the last, back to the start).
      Phone: 2 × 2 in view; swipe sideways or use the arrows. */
(function () {
  'use strict';

  var section = document.querySelector('.hi-services-section');
  if (!section) return;
  var viewport = section.querySelector('.hi-services-viewport');
  var track = section.querySelector('.hi-services-track');

  /* ---------- 1. Cards from the services content ---------- */
  var FIRST = [
    ['religious-ceremony-booking-service', 'Puja & Religious Ceremonies'],
    ['havan-yagya-booking-service', 'Havan & Anushthan'],
    ['deep-daan-ganga-aarti-sankalp', 'Ganga Aarti & Seva'],
    ['temple-darshan-offerings-service', 'Temple Services']
  ];
  var isMedia = function (p) { return /^(assets|uploads)\/[\w\-./]+\.(jpe?g|png|webp)$/i.test(p || '') && p.indexOf('..') === -1; };
  var arrowSvg = section.querySelector('.hi-service-glass__go').innerHTML;

  function card(slug, name, photo) {
    var a = document.createElement('a');
    a.className = 'hi-service-card';
    a.href = slug;
    a.setAttribute('data-service', slug);
    var img = document.createElement('img');
    img.className = 'hi-service-card__img';
    img.width = 1536; img.height = 1024;
    img.loading = 'lazy'; img.decoding = 'async'; img.alt = '';
    img.sizes = '(max-width: 767px) 50vw, 250px';
    img.srcset = [480, 828].map(function (w) {
      return 'media.php?src=' + encodeURIComponent(photo) + '&w=' + w + ' ' + w + 'w';
    }).join(', ');
    img.src = photo;
    var glass = document.createElement('span');
    glass.className = 'hi-service-glass';
    var label = document.createElement('span');
    label.className = 'hi-service-glass__name';
    label.textContent = name;
    var go = document.createElement('span');
    go.className = 'hi-service-glass__go';
    go.innerHTML = arrowSvg;
    glass.appendChild(label);
    glass.appendChild(go);
    a.appendChild(img);
    a.appendChild(glass);
    return a;
  }

  /* the home page loads only a short list of the services (content/serve.php → servicesBrief) */
  var content = window.SITE_CONTENT || {};
  var services = (content.services || {}).items || content.servicesBrief;
  if (Array.isArray(services)) {
    var live = services.filter(function (s) { return s && s.show !== false && s.slug; });
    var photoOf = function (s) { return isMedia(s.bannerImage) ? s.bannerImage : (isMedia(s.image) ? s.image : ''); };
    var bySlug = {};
    live.forEach(function (s) { bySlug[s.slug] = s; });
    var cards = [];
    FIRST.forEach(function (f) {
      var s = bySlug[f[0]];
      if (s && photoOf(s)) { cards.push(card(f[0], f[1], photoOf(s))); delete bySlug[f[0]]; }
    });
    live.forEach(function (s) {
      if (bySlug[s.slug] && photoOf(s)) cards.push(card(s.slug, String(s.title || s.name || ''), photoOf(s)));
    });
    if (cards.length) {
      track.textContent = '';
      cards.forEach(function (c, i) {
        /* phones fill two columns of two: this order keeps each group of four row by row (1 2 / 3 4) */
        c.style.setProperty('--hs-order', i - (i % 4) + [0, 2, 1, 3][i % 4]);
        track.appendChild(c);
      });
    }
  }

  /* ---------- 2. Arrows: one view at a time, round and round ----------
     One view = four cards: a row of four on laptops, two columns of two on phones. */
  function go(dir) {
    var max = viewport.scrollWidth - viewport.clientWidth;
    var all = track.children;
    if (max < 2 || all.length < 5) return;
    var step = all[4].offsetLeft - all[0].offsetLeft;
    var to = viewport.scrollLeft + dir * step;
    if (dir > 0 && viewport.scrollLeft >= max - 2) to = 0;        // after the last view, back to the start
    if (dir < 0 && viewport.scrollLeft <= 2) to = max;            // before the first, to the end
    viewport.scrollTo({ left: to, behavior: 'smooth' });
  }
  section.querySelector('.hi-services-nav--next').addEventListener('click', function () { go(1); });
  section.querySelector('.hi-services-nav--prev').addEventListener('click', function () { go(-1); });
})();
