/* Full-picture banners, as on the Tithi & Vrat pages (laptops; css/hero-ink.css)
   window.vpsHeroInk(hero, img) — used by the Jaap & Paath and Jyotirlinga pages.
   A banner-shaped picture (about 2.4 : 1, e.g. 1942 × 809) fills the whole band at its own
   shape — clear, no fade, nothing cut — and the text sits on it.
   Each line of text (heading, subtitle, paragraph) takes the colour that stands out best on the
   part of the picture right behind it: dark navy on snow, sky or other light areas, cream on
   dark ones, measured spot by spot. A soft halo keeps mixed spots readable.
   Other pictures keep the usual layout (photo on the right). Phones keep their own layout. */
(function () {
  'use strict';

  var TEXT = '.jp-hero__title, .jp-hero__sub, .jp-hero__lead, .jl-hero__title, .jl-hero__sub, .jl-hero__text';
  var NAVY = [11, 37, 69], CREAM = [255, 246, 232];

  function lin(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  function lum(r, g, b) { return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); }
  function ratio(a, b) { return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); }
  var L_NAVY = lum(NAVY[0], NAVY[1], NAVY[2]), L_CREAM = lum(CREAM[0], CREAM[1], CREAM[2]);

  /* how well a letter colour holds up across the spots: the weakest fifth decides */
  function score(list, l) {
    var r = list.map(function (b) { return ratio(b, l); }).sort(function (a, b) { return a - b; });
    return r[Math.floor(r.length * 0.2)];
  }

  /* each line of text gets the colour that suits the part of the picture right behind it */
  function choose(hero, img) {
    var w = img.naturalWidth, h = img.naturalHeight;
    var box = img.getBoundingClientRect();
    if (!box.width || !box.height) return;
    var scale = Math.max(box.width / w, box.height / h);
    var ox = (w * scale - box.width) / 2, oy = (h * scale - box.height) / 2;
    var c = document.createElement('canvas'), cw = 64, ch = 16;
    c.width = cw; c.height = ch;
    var x = c.getContext('2d', { willReadFrequently: true });
    [].forEach.call(hero.querySelectorAll(TEXT), function (t) {
      var r = t.getBoundingClientRect();
      if (!r.width || !r.height) return;
      try {
        x.clearRect(0, 0, cw, ch);
        x.drawImage(img, (r.left - box.left + ox) / scale, (r.top - box.top + oy) / scale, r.width / scale, r.height / scale, 0, 0, cw, ch);
        var d = x.getImageData(0, 0, cw, ch).data, spots = [];
        for (var i = 0; i < d.length; i += 4) spots.push(lum(d[i], d[i + 1], d[i + 2]));
        var navy = score(spots, L_NAVY) >= score(spots, L_CREAM);
        t.classList.remove('ink-navy', 'ink-cream');
        t.classList.add(navy ? 'ink-navy' : 'ink-cream');
      } catch (e) { /* keep the page colours */ }
    });
  }

  function read(hero, img) {
    var w = img.naturalWidth, h = img.naturalHeight;
    if (!w || !h || w / h < 1.8) return;           // not a banner-shaped picture
    hero.style.setProperty('--ink-ratio', (h / w).toFixed(4));
    hero.classList.add('hero-ink--photo');
    choose(hero, img);
    var t = null;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { choose(hero, img); }, 200); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { choose(hero, img); });
  }

  window.vpsHeroInk = function (hero, img) {
    if (!hero || !img) return;
    var run = function () { read(hero, img); };
    if (img.complete && img.naturalWidth) run();
    else img.addEventListener('load', run, { once: true });
  };
})();
