/* Home hero slider: muted videos that dissolve into each other (photos with Ken Burns
   as the fallback), word-by-word heading reveal.
   Timings live in css/hero-slider.css; this file only switches classes. */
(function () {
  'use strict';

  var hero = document.querySelector('.hero--slider');
  if (!hero) return;

  var SLIDE_MS = 5000;
  var IMG_LEAVE_MS = 1250;
  var TEXT_LEAVE_MS = 500;

  /* Built-in slide photos each have a muted video; the poster is the video's own first frame */
  var HERO_VIDEOS = {
    'assets/images/hero/slide-1-aarti.jpg': 'assets/videos/hero/slide-1-aarti',
    'assets/images/hero/slide-2-havan.jpg': 'assets/videos/hero/slide-2-havan',
    'assets/images/hero/slide-3-darshan.jpg': 'assets/videos/hero/slide-3-darshan'
  };
  function videoFor(image, own) {
    if (/^(assets|uploads)\/[\w\-./]+\.mp4$/i.test(own || '') && own.indexOf('..') === -1) return { src: own, poster: '' };
    var base = HERO_VIDEOS[String(image || '').replace(/^\/+/, '').split('?')[0]];
    return base ? { src: base + '.mp4', poster: base + '.webp' } : null;
  }

  /* Slides saved in the admin (Home page → Hero slider) replace the built-in ones */
  (function buildFromContent() {
    var home = (window.SITE_CONTENT || {}).home;
    var isMedia = function (p) { return /^(assets|uploads)\/[\w\-./]+$/.test(p || '') && p.indexOf('..') === -1; };
    var slides = home && Array.isArray(home.heroSlides)
      ? home.heroSlides.filter(function (s) { return s && String(s.title || '').trim() && isMedia(s.image); })
      : [];
    var box = hero.querySelector('.hero__slides');
    var media = hero.querySelector('.hero__media');
    if (!slides.length || !box || !media) return;

    var safeLink = window.vpsSafeLink || function (v, f) { return f || '#'; };
    var SVG_NS = 'http://www.w3.org/2000/svg';

    function button(cls, text, link, fallback, arrow) {
      text = String(text || '').trim();
      if (!text) return null;
      var a = document.createElement('a');
      a.className = 'btn ' + cls;
      var href = safeLink(link, fallback);
      a.setAttribute('href', href);
      if (/^https?:/i.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
      var span = document.createElement('span');
      span.textContent = text;
      a.appendChild(span);
      if (arrow) {
        a.appendChild(document.createTextNode(' '));
        var svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('class', 'icon icon--arrow');
        svg.setAttribute('aria-hidden', 'true');
        var use = document.createElementNS(SVG_NS, 'use');
        use.setAttribute('href', '#i-arrow');
        svg.appendChild(use);
        a.appendChild(svg);
      }
      return a;
    }

    [].slice.call(media.querySelectorAll('.hero__img')).forEach(function (n) { n.remove(); });
    box.textContent = '';

    slides.forEach(function (s, i) {
      var slide = document.createElement('div');
      slide.className = 'hero__slide' + (i === 0 ? ' is-active' : '');
      if (i) { slide.setAttribute('inert', ''); slide.setAttribute('aria-hidden', 'true'); }

      var h = document.createElement(i === 0 ? 'h1' : 'h2');
      h.className = 'hero__title';
      if (i === 0) h.id = 'hero-title';
      String(s.title).split('*').forEach(function (part, k) {
        if (!part) return;
        if (k % 2) { var em = document.createElement('em'); em.textContent = part; h.appendChild(em); }
        else h.appendChild(document.createTextNode(part));
      });
      slide.appendChild(h);

      if (String(s.text || '').trim()) {
        var p = document.createElement('p');
        p.className = 'hero__text';
        p.textContent = String(s.text).trim();
        slide.appendChild(p);
      }

      var actions = document.createElement('div');
      actions.className = 'hero__actions';
      var b1 = button('btn--primary', s.primaryText, s.primaryLink, 'services', true);
      var b2 = button('btn--secondary', s.secondaryText, s.secondaryLink, 'contact-us', false);
      if (b1) actions.appendChild(b1);
      if (b2) actions.appendChild(b2);
      if (actions.children.length) slide.appendChild(actions);
      box.appendChild(slide);

      var img = document.createElement('img');
      img.className = 'hero__img' + (i === 0 ? ' is-active' : '');
      img.width = 1821; img.height = 864;
      img.alt = String(s.imageAlt || '');
      img.style.setProperty('--pos', '72% 50%');
      img.style.setProperty('--pos-m', '80% 50%');
      var vid = videoFor(s.image, s.video);
      var still = (vid && vid.poster) || s.image;
      var srcset = still === s.image && /\.(jpe?g|png|webp)$/i.test(s.image)
        ? [480, 828, 1200].map(function (w) { return 'media.php?src=' + encodeURIComponent(s.image) + '&w=' + w + ' ' + w + 'w'; }).concat(s.image + ' 1820w').join(', ')
        : '';
      if (vid) img.setAttribute('data-video', vid.src);
      if (i === 0) {
        img.setAttribute('fetchpriority', 'high');
        if (srcset) { img.sizes = '100vw'; img.srcset = srcset; }
        img.src = still;
      } else {
        img.decoding = 'async';
        img.setAttribute('data-src', still);
        if (srcset) img.setAttribute('data-srcset', srcset);
      }
      media.appendChild(img);
    });
  })();

  var imgs = [].slice.call(hero.querySelectorAll('.hero__img'));
  var texts = [].slice.call(hero.querySelectorAll('.hero__slide'));
  var count = Math.min(imgs.length, texts.length);
  if (!count) return;

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var media = hero.querySelector('.hero__media');
  var current = 0;
  var timer = null;

  /* Wrap every heading word in <span class="w"><span>word</span></span> */
  texts.forEach(function (slide) {
    var heading = slide.querySelector('.hero__title');
    if (!heading) return;
    heading.setAttribute('aria-label', heading.textContent.replace(/\s+/g, ' ').trim());
    var index = 0;
    (function walk(node) {
      [].slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.nodeValue.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span');
            w.className = 'w';
            w.setAttribute('aria-hidden', 'true');
            w.style.setProperty('--i', index++);
            var inner = document.createElement('span');
            inner.textContent = part;
            w.appendChild(inner);
            frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    })(heading);
  });

  function setActiveText(slide, on) {
    if (on) { slide.removeAttribute('inert'); slide.removeAttribute('aria-hidden'); }
    else { slide.setAttribute('inert', ''); slide.setAttribute('aria-hidden', 'true'); }
  }

  function swapText(prev, next) {
    var prevText = texts[prev];
    prevText.classList.remove('is-active');
    prevText.classList.add('is-leaving');
    setActiveText(prevText, false);
    texts[next].classList.remove('is-leaving');
    texts[next].classList.add('is-active');
    setActiveText(texts[next], true);
    setTimeout(function () { prevText.classList.remove('is-leaving'); }, TEXT_LEAVE_MS);
  }

  /* ---------- Video mode: every slide has a video; only videos are shown ----------
     The next video starts playing underneath the last FADE_MS of the current one
     and dissolves in over it, so the three clips flow like one film. */
  var FADE_MS = 1500;
  var START_DELAY_MS = 300;   // after the page's load event
  var PRIME_AT = 2;           // seconds into a clip when the next clip starts downloading
  var RATE = 1;
  var rateParam = /[?&]herorate=([\d.]+)/.exec(location.search);
  if (rateParam) RATE = Math.min(2, Math.max(0.5, parseFloat(rateParam[1]) || 1));

  var videoMode = !reduce && count > 1 && imgs.slice(0, count).every(function (img) { return img.getAttribute('data-video'); });

  if (videoMode) {
    var wrap = document.createElement('div');
    wrap.className = 'hero__vids';
    wrap.setAttribute('aria-hidden', 'true');
    var vids = imgs.slice(0, count).map(function (img, i) {
      var v = document.createElement('video');
      v.className = 'hero__vid';
      v.muted = true; v.defaultMuted = true; v.setAttribute('muted', '');
      v.playsInline = true; v.setAttribute('playsinline', '');
      v.disablePictureInPicture = true;
      v.setAttribute('tabindex', '-1');
      v.style.cssText = img.style.cssText;
      var poster = img.getAttribute('data-src') || img.getAttribute('src');
      if (poster && /\.(jpe?g|png|webp)$/i.test(poster)) v.setAttribute('data-poster', poster);
      v.setAttribute('data-src', img.getAttribute('data-video'));
      v.preload = 'none';
      v.addEventListener('timeupdate', function () {
        if (vids[current] !== v || busy || document.hidden) return;
        if (v.currentTime >= PRIME_AT) prime((current + 1) % count);
        if (isFinite(v.duration) && v.duration - v.currentTime <= FADE_MS / 1000 * RATE + 0.15) vGo((current + 1) % count);
      });
      v.addEventListener('ended', function () { if (vids[current] === v) vGo((current + 1) % count); });
      wrap.appendChild(v);
      return v;
    });
    media.appendChild(wrap);
    media.classList.add('vid-wait');

    var busy = false;

    var prime = function (i) {
      var v = vids[i];
      if (v.getAttribute('src')) return;
      if (v.hasAttribute('data-poster')) v.poster = v.getAttribute('data-poster');
      v.preload = 'auto';
      v.src = v.getAttribute('data-src');
    };

    var playFromStart = function (v) {
      prime(vids.indexOf(v));
      v.defaultPlaybackRate = RATE; v.playbackRate = RATE;
      try { v.currentTime = 0; } catch (e) {}
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    };

    var vGo = function (next) {
      if (busy || next === current) return;
      busy = true;
      var prev = current, pv = vids[prev], nv = vids[next];
      swapText(prev, next);
      current = next;
      pv.classList.remove('is-top');
      pv.classList.add('is-under');
      nv.classList.add('is-top');
      playFromStart(nv);
      watch();
      setTimeout(function () {
        pv.classList.remove('is-under');
        pv.pause();
        media.classList.add('vid-mode');
        busy = false;
      }, FADE_MS + 60);
    };

    /* On a very slow connection a clip may not start: move on after a while instead of waiting forever */
    var watch = function () {
      clearTimeout(timer);
      var at = current;
      timer = setTimeout(function () {
        if (current === at && !document.hidden && vids[at].currentTime < 0.2) vGo((at + 1) % count);
      }, 12000);
    };

    /* The first photo is the page's main picture: the clips start once the page has loaded,
       fade in over it, and only then are the photos hidden */
    var start = function () {
      vids[0].addEventListener('playing', function () {
        vids[0].classList.add('is-top');
        setTimeout(function () { media.classList.add('vid-mode'); }, FADE_MS + 60);
      }, { once: true });
      playFromStart(vids[0]);
      watch();
    };
    var afterLoad = function () { setTimeout(start, START_DELAY_MS); };
    if (document.readyState === 'complete') afterLoad();
    else window.addEventListener('load', afterLoad, { once: true });

    document.addEventListener('visibilitychange', function () {
      var v = vids[current];
      if (document.hidden) v.pause();
      else { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    });
    return;
  }

  /* ---------- Photo mode (reduced motion, or a slide without a video) ---------- */
  function isLoaded(img) { return img.complete && img.naturalWidth > 0; }

  function whenLoaded(img, fn) {
    if (isLoaded(img)) { fn(); return; }
    img.addEventListener('load', fn, { once: true });
    img.addEventListener('error', fn, { once: true });
  }

  function schedule() {
    clearTimeout(timer);
    if (reduce || document.hidden) return;
    timer = setTimeout(function () { go((current + 1) % count); }, SLIDE_MS);
  }

  function swap(next) {
    var prevImg = imgs[current];
    prevImg.classList.remove('is-active');
    prevImg.classList.add('is-leaving');
    imgs[next].classList.remove('is-leaving');
    imgs[next].classList.add('is-active');
    swapText(current, next);
    setTimeout(function () { prevImg.classList.remove('is-leaving'); }, IMG_LEAVE_MS);
    current = next;
    schedule();
  }

  function go(next) {
    if (next === current) return;
    clearTimeout(timer);
    whenLoaded(imgs[next], function () { swap(next); });
  }

  /* Other slide images load only after the first one is on screen */
  function loadRest() {
    imgs.forEach(function (img, i) {
      if (i === 0 || !img.getAttribute('data-src')) return;
      if (img.getAttribute('data-srcset')) {
        img.sizes = '100vw';
        img.srcset = img.getAttribute('data-srcset');
      }
      img.src = img.getAttribute('data-src');
      img.removeAttribute('data-src');
      img.removeAttribute('data-srcset');
    });
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) clearTimeout(timer); else schedule();
  });

  whenLoaded(imgs[0], function () {
    loadRest();
    if (!reduce) schedule();
  });
})();
