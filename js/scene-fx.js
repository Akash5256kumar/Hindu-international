/* Scene FX: brings a photo to life with its own pixels (nothing drawn on top).
   - the water of the photo ripples (a displaced copy, masked to the water)
   - each diya flame flickers and sways from its wick (a masked copy of the flame) with a warm glow
   - bells swing from their chains (bells cut out of the photo, over a copy with the bells removed)
   Each photo has its own map below, so effects only run on the photo they were made for.
   Use: SceneFx.apply(img, '1' | '2')   — 1 gentle, 2 livelier. */
(function () {
  'use strict';
  var FX = 'assets/images/fx/';
  var SCENES = [
    { match: 'golden-sunset-at-the-temple-ghat', w: 1555, h: 1011,
      water: [[0, 603], [640, 603], [760, 650], [1000, 700], [1120, 745], [1125, 775], [1020, 787], [620, 880], [555, 920], [555, 1011], [0, 1011]],
      flames: [[1247, 705, 28, 78], [1027, 818, 18, 38], [673, 880, 16, 34], [726, 916, 16, 37], [1254, 930, 24, 48]] },
    { match: 'sunset-bells-over-the-sacred-ghat', w: 848, h: 1855,
      water: [[500, 1125], [848, 1165], [848, 1650], [705, 1630], [705, 1505], [678, 1505], [678, 1400], [530, 1400], [530, 1130]],
      flames: [[430, 1176, 20, 48], [327, 1377, 17, 40], [581, 1377, 20, 50], [279, 1462, 27, 92], [755, 1577, 20, 60], [789, 1692, 22, 56],
        [281, 1146, 14, 32], [207, 1146, 16, 36], [292, 1112, 12, 30], [563, 1557, 14, 38], [405, 1617, 14, 42]],
      plate: [FX + 'reasons-bells-clean.webp', 430, 0, 310, 620],
      bells: [[FX + 'reasons-bell-2.webp', 436, 232, 124, 380, 498, 236], [FX + 'reasons-bell-3.webp', 545, 104, 186, 460, 639, 108]],
      /* the bell under the arch: a masked copy that sways a little (box, pivot, outline) */
      sway: [[300, 0, 140, 330, 372, 0, [[364, 0], [382, 0], [384, 135], [430, 225], [432, 250], [424, 318], [326, 318], [313, 250], [318, 225], [362, 135]]]] },
    { match: 'about/banner', w: 1564, h: 1006,
      water: [[0, 448], [760, 452], [1000, 520], [1140, 540], [1345, 560], [1345, 1006], [0, 1006]] }
  ];
  var filters = {};

  function el(tag, cls) { var n = document.createElement(tag); if (cls) n.className = cls; return n; }
  function pct(v, of) { return (v / of * 100) + '%'; }
  function box(n, b, W, H) {
    n.style.left = pct(b[0], W); n.style.top = pct(b[1], H); n.style.width = pct(b[2], W); n.style.height = pct(b[3], H);
    return n;
  }
  /* a soft-edged mask from a polygon (in the photo's pixels) */
  function polyMask(pts, w, h, blur) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">' +
      '<filter id="b"><feGaussianBlur stdDeviation="' + blur + '"/></filter>' +
      '<polygon fill="#fff" filter="url(#b)" points="' + pts.map(function (p) { return p.join(','); }).join(' ') + '"/></svg>';
    return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  }
  function setMask(n, m) {
    n.style.webkitMaskImage = n.style.maskImage = m;
    n.style.webkitMaskSize = n.style.maskSize = '100% 100%';
    n.style.webkitMaskRepeat = n.style.maskRepeat = 'no-repeat';
  }
  function rippleFilter(demo) {
    if (filters[demo]) return filters[demo];
    var id = 'sfx-ripple-' + demo;
    var f = demo === '2' ? ['0.006 0.08', '0.008 0.1', '7s', 11] : ['0.005 0.07', '0.006 0.085', '10s', 7];
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'sfx-defs'); svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<filter id="' + id + '" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="' + f[0] + '" numOctaves="2" seed="3">' +
      '<animate attributeName="baseFrequency" dur="' + f[2] + '" values="' + f[0] + ';' + f[1] + ';' + f[0] + '" repeatCount="indefinite"/></feTurbulence>' +
      '<feDisplacementMap in="SourceGraphic" scale="' + f[3] + '" xChannelSelector="R" yChannelSelector="G"/></filter>';
    document.body.appendChild(svg);
    return (filters[demo] = id);
  }
  /* a copy of the whole photo, cropped to box b by its parent */
  function copyIn(parent, src, b, W, H) {
    var im = el('img', 'sfx-copy');
    im.alt = ''; im.src = src;
    im.style.width = pct(W, b[2]); im.style.height = pct(H, b[3]);
    im.style.left = '-' + pct(b[0], b[2]); im.style.top = '-' + pct(b[1], b[3]);
    parent.appendChild(im);
    return im;
  }

  function apply(img, demo) {
    if (!img) return;
    var src = img.currentSrc || img.src || '', S = null;
    try { src = decodeURIComponent(src); } catch (e) { /* keep as is */ }
    if (img._sfx) {
      if (img._sfx.src === src) return;
      /* the picture was changed (e.g. the admin picture replaced the default): start again */
      img._sfx.lay.parentNode.removeChild(img._sfx.lay);
      img._sfx = null; img.removeAttribute('data-sfx');
    }
    SCENES.forEach(function (s) { if (src.indexOf(s.match) >= 0) S = s; });
    if (!S || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    img.setAttribute('data-sfx', demo);
    var W = S.w, H = S.h, full = img.currentSrc || img.getAttribute('src');
    var host = img.parentNode;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    var lay = el('div', 'sfx sfx--d' + demo);
    lay.setAttribute('aria-hidden', 'true');
    var art = el('div', 'sfx__art');
    lay.appendChild(art);

    if (S.water) {
      var rip = el('img', 'sfx__ripple');
      rip.alt = ''; rip.src = full;
      rip.style.filter = 'url(#' + rippleFilter(demo) + ')';
      setMask(rip, polyMask(S.water, W, H, 10));
      art.appendChild(rip);
      if (demo === '2') { var sh = el('span', 'sfx__shimmer'); setMask(sh, polyMask(S.water, W, H, 14)); art.appendChild(sh); }
    }
    if (S.plate) { var pl = el('img', 'sfx__plate'); pl.alt = ''; pl.src = S.plate[0]; box(pl, S.plate.slice(1), W, H); art.appendChild(pl); }
    (S.sway || []).forEach(function (s, i) {
      var b = s.slice(0, 4), wrap = box(el('span', 'sfx__sway sfx__sway--' + (i + 1)), b, W, H);
      wrap.style.transformOrigin = pct(s[4] - b[0], b[2]) + ' ' + pct(s[5] - b[1], b[3]);
      setMask(wrap, polyMask(s[6].map(function (p) { return [p[0] - b[0], p[1] - b[1]]; }), b[2], b[3], 2));
      copyIn(wrap, full, b, W, H);
      art.appendChild(wrap);
    });
    (S.bells || []).forEach(function (b, i) {
      var n = box(el('img', 'sfx__bell sfx__bell--' + (i + 1)), b.slice(1, 5), W, H);
      n.alt = ''; n.src = b[0];
      n.style.transformOrigin = pct(b[5] - b[1], b[3]) + ' ' + pct(b[6] - b[2], b[4]);
      art.appendChild(n);
    });
    (S.flames || []).forEach(function (f, i) {
      var g = f[2] * 4;
      art.appendChild(box(el('span', 'sfx__glow sfx__glow--' + (i % 4 + 1)), [f[0] + f[2] / 2 - g / 2, f[1] + f[3] * .45 - g / 2, g, g], W, H));
      var b = [f[0] - f[2] * .35, f[1] - f[3] * .08, f[2] * 1.7, f[3] * 1.1];
      var wrap = box(el('span', 'sfx__flame sfx__flame--' + (i % 4 + 1)), b, W, H);
      copyIn(wrap, full, b, W, H);
      art.appendChild(wrap);
    });
    host.insertBefore(lay, img.nextSibling);
    img._sfx = { src: src, lay: lay };

    /* place the layers exactly over the photo as it is drawn (object-fit / object-position) */
    function fit() {
      var cs = getComputedStyle(img), bw = img.offsetWidth, bh = img.offsetHeight;
      if (!bw || !bh) return;
      lay.style.left = img.offsetLeft + 'px'; lay.style.top = img.offsetTop + 'px';
      lay.style.width = bw + 'px'; lay.style.height = bh + 'px';
      lay.style.borderRadius = cs.borderRadius;
      var fitMode = cs.objectFit, s;
      if (fitMode === 'cover') s = Math.max(bw / W, bh / H);
      else if (fitMode === 'contain') s = Math.min(bw / W, bh / H);
      else s = 0;
      var w = s ? W * s : bw, h = s ? H * s : bh;
      var op = (cs.objectPosition || '50% 50%').split(' ');
      function at(v, free) { return /%$/.test(v) ? free * parseFloat(v) / 100 : parseFloat(v) || 0; }
      art.style.width = w + 'px'; art.style.height = h + 'px';
      art.style.left = at(op[0], bw - w) + 'px'; art.style.top = at(op[1] || '50%', bh - h) + 'px';
    }
    fit();
    if (!img.complete) img.addEventListener('load', fit);
    window.addEventListener('resize', fit);
    if (window.ResizeObserver) new ResizeObserver(fit).observe(img);
  }

  window.SceneFx = { apply: apply };

  /* pictures marked data-fx="1" come alive once they have loaded (after the admin picture is set) */
  function init() {
    Array.prototype.forEach.call(document.querySelectorAll('img[data-fx]'), function (im) {
      function go() { if (im.naturalWidth) apply(im, im.getAttribute('data-fx')); }
      im.addEventListener('load', go);
      if (im.complete) go();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
