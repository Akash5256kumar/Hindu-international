/* Tithi & Vrat pages: gentle movement in the top banner picture (water, diya flames, leaves,
   bells, sun, moon, kites, waterfall).

   Each scene is mapped in image pixels of its upload (1800 x 700 for big screens, 1080 x 600
   for phones) and is keyed by the uploaded file name, so a banner that is replaced in the admin
   simply stays still instead of moving the wrong spots. Each picture moves only where it is
   shown, only while it is on screen, and never for visitors who ask for reduced motion.
   Used by js/vrat-page.js: VratAnim.attach(mediaBox, { path, url }, { path, url } for phones). */
(function () {
  'use strict';

  var W = 0, H = 0, TAU = Math.PI * 2;          /* size of the banner being built or drawn */
  var clamp = function (v, a, b) { a = a == null ? 0 : a; b = b == null ? 1 : b; return v < a ? a : v > b ? b : v; };
  var ease = function (p) { return p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; };
  var noise = function (t, s) { return Math.sin(t * 1.7 + s) * .5 + Math.sin(t * 2.9 + s * 1.3) * .3 + Math.sin(t * 5.3 + s * 2.1) * .2; };

  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function poly(c, p) { c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); }
  function shapePath(c, s) { if (s.poly) poly(c, s.poly); else { c.beginPath(); c.ellipse(s.cx, s.cy, s.rx, s.ry || s.rx, 0, 0, TAU); } }
  function shapeBox(s, pad) {
    var x0, y0, x1, y1, i;
    pad = pad || 0;
    if (s.poly) {
      x0 = y0 = 1e9; x1 = y1 = -1e9;
      for (i = 0; i < s.poly.length; i += 2) { x0 = Math.min(x0, s.poly[i]); x1 = Math.max(x1, s.poly[i]); y0 = Math.min(y0, s.poly[i + 1]); y1 = Math.max(y1, s.poly[i + 1]); }
    } else { var ry = s.ry || s.rx; x0 = s.cx - s.rx; x1 = s.cx + s.rx; y0 = s.cy - ry; y1 = s.cy + ry; }
    x0 = Math.max(0, Math.floor(x0 - pad)); y0 = Math.max(0, Math.floor(y0 - pad));
    x1 = Math.min(W, Math.ceil(x1 + pad)); y1 = Math.min(H, Math.ceil(y1 + pad));
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }

  /* ---------- lifting an object out of the picture ---------- */

  /* fill a hole from the pixels around it, then smooth it so no streaks are left */
  function inpaint(s, w, h, hole) {
    var N = w * h, R = new Float32Array(N * 3), C = new Float32Array(N * 3), rw = new Float32Array(N), cw = new Float32Array(N);
    function fill(A, Wt, idx, len) {
      for (var k = 0; k < len; k++) {
        if (!hole[idx(k)]) continue;
        var a = k; while (k < len && hole[idx(k)]) k++;
        var L = a - 1, Rr = k, span = Rr - L;
        for (var j = a; j < k; j++) {
          var li = L >= 0 ? idx(L) : -1, ri = Rr < len ? idx(Rr) : -1, t = (j - L) / span;
          if (li < 0 && ri < 0) continue; if (li < 0) li = ri; if (ri < 0) ri = li;
          var p = idx(j);
          for (var ch = 0; ch < 3; ch++) A[p * 3 + ch] = s[li * 4 + ch] * (1 - t) + s[ri * 4 + ch] * t;
          Wt[p] = 1 / span;
        }
      }
    }
    var x, y, i, ch;
    for (y = 0; y < h; y++) fill(R, rw, function (k) { return y * w + k; }, w);
    for (x = 0; x < w; x++) fill(C, cw, function (k) { return k * w + x; }, h);
    var F = new Float32Array(N * 3);
    for (i = 0; i < N; i++) {
      var sw = rw[i] + cw[i];
      for (ch = 0; ch < 3; ch++) F[i * 3 + ch] = hole[i] && sw ? (R[i * 3 + ch] * rw[i] + C[i * 3 + ch] * cw[i]) / sw : s[i * 4 + ch];
    }
    for (var it = 0; it < 80; it++) {
      for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) {
        i = y * w + x; if (!hole[i]) continue;
        for (ch = 0; ch < 3; ch++) F[i * 3 + ch] = (F[(i - 1) * 3 + ch] + F[(i + 1) * 3 + ch] + F[(i - w) * 3 + ch] + F[(i + w) * 3 + ch]) * .25;
      }
    }
    var out = new Uint8ClampedArray(s);
    for (i = 0; i < N; i++) if (hole[i]) for (ch = 0; ch < 3; ch++) out[i * 4 + ch] = F[i * 3 + ch];
    return out;
  }
  function dilate(m, w, h, r) {
    if (!r) return m;
    var t = new Float32Array(m.length), o = new Float32Array(m.length), x, y, k, v;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { v = 0; for (k = -r; k <= r; k++) if (x + k >= 0 && x + k < w && m[y * w + x + k] > v) v = m[y * w + x + k]; t[y * w + x] = v; }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { v = 0; for (k = -r; k <= r; k++) if (y + k >= 0 && y + k < h && t[(y + k) * w + x] > v) v = t[(y + k) * w + x]; o[y * w + x] = v; }
    return o;
  }
  /* returns the object as a sprite and paints the background over it in the scene's base picture.
     matte 'diff' keeps only pixels that differ from the filled background (kites, lotus, diyas). */
  function extract(sc, shape, o) {
    var b = shapeBox(shape, 4), N = b.w * b.h, i, ch;
    var src = sc.octx.getImageData(b.x, b.y, b.w, b.h).data;
    var mx = canvas(b.w, b.h).getContext('2d', { willReadFrequently: true });
    mx.translate(-b.x, -b.y); if (o.feather) mx.filter = 'blur(' + o.feather + 'px)';
    mx.fillStyle = '#fff'; shapePath(mx, shape); mx.fill();
    var md = mx.getImageData(0, 0, b.w, b.h).data, pm = new Float32Array(N), hole = new Uint8Array(N);
    for (i = 0; i < N; i++) { pm[i] = md[i * 4 + 3] / 255; hole[i] = pm[i] > .01 ? 1 : 0; }
    var ref = inpaint(src, b.w, b.h, hole), m = new Float32Array(N);
    for (i = 0; i < N; i++) {
      if (!hole[i]) continue;
      if (o.matte === 'diff') {
        var dr = src[i * 4] - ref[i * 4], dg = src[i * 4 + 1] - ref[i * 4 + 1], db = src[i * 4 + 2] - ref[i * 4 + 2];
        m[i] = clamp((Math.sqrt(dr * dr + dg * dg + db * db) - o.lo) / (o.hi - o.lo)) * pm[i];
      } else m[i] = pm[i];
    }
    var dl = dilate(m, b.w, b.h, o.dilate), bd = sc.bctx.getImageData(b.x, b.y, b.w, b.h), bp = bd.data;
    for (i = 0; i < N; i++) { var a = Math.min(1, dl[i]); if (a > 0) for (ch = 0; ch < 3; ch++) bp[i * 4 + ch] = bp[i * 4 + ch] * (1 - a) + ref[i * 4 + ch] * a; }
    sc.bctx.putImageData(bd, b.x, b.y);
    var cv = canvas(b.w, b.h), sx = cv.getContext('2d'), sd = sx.createImageData(b.w, b.h);
    for (i = 0; i < N; i++) { sd.data[i * 4] = src[i * 4]; sd.data[i * 4 + 1] = src[i * 4 + 1]; sd.data[i * 4 + 2] = src[i * 4 + 2]; sd.data[i * 4 + 3] = m[i] * 255; }
    sx.putImageData(sd, 0, 0);
    return { cv: cv, x: b.x, y: b.y, w: b.w, h: b.h };
  }
  /* blur the spot a glowing disc (sun, moon) was lifted from, so no ring shows there */
  function soften(sc, cx, cy, R, blur, solid) {
    var tmp = canvas(R * 4, R * 4), tx = tmp.getContext('2d');
    tx.filter = 'blur(' + blur + 'px)'; tx.drawImage(sc.base, cx - R * 2, cy - R * 2, R * 4, R * 4, 0, 0, R * 4, R * 4);
    tx.filter = 'none'; tx.globalCompositeOperation = 'destination-in';
    var g = tx.createRadialGradient(R * 2, R * 2, 0, R * 2, R * 2, R);
    g.addColorStop(0, '#000'); g.addColorStop(solid, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
    tx.fillStyle = g; tx.fillRect(0, 0, R * 4, R * 4);
    sc.bctx.drawImage(tmp, cx - R * 2, cy - R * 2);
  }
  /* soft-edged oval copy of a region */
  function ovalSprite(src, cx, cy, hw, hh, inner) {
    var x = Math.floor(cx - hw), y = Math.floor(cy - hh), w = Math.ceil(hw * 2), h = Math.ceil(hh * 2);
    var s = canvas(w, h), c = s.getContext('2d');
    c.drawImage(src, x, y, w, h, 0, 0, w, h);
    c.globalCompositeOperation = 'destination-in'; c.translate(cx - x, cy - y); c.scale(1, hh / hw);
    var g = c.createRadialGradient(0, 0, 0, 0, 0, hw); g.addColorStop(0, '#000'); g.addColorStop(inner, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(-hw, -hw, hw * 2, hw * 2);
    return { cv: s, x: x, y: y, w: w, h: h };
  }

  /* ---------- effects: each has prep(scene) and draw(ctx, t, scene) ---------- */

  function water(o) {
    return {
      prep: function (sc) {
        var b = o.b = shapeBox({ poly: o.poly }); o.glints = [];
        var data = sc.bctx.getImageData(b.x, b.y, b.w, b.h).data, pc = canvas(1, 1).getContext('2d');
        poly(pc, o.poly);
        for (var n = 0; n < 40000 && o.glints.length < 45; n++) {
          var x = b.x + Math.random() * b.w | 0, y = b.y + Math.random() * b.h | 0;
          if (!pc.isPointInPath(x, y)) continue;
          var i = ((y - b.y) * b.w + (x - b.x)) * 4;
          if (.3 * data[i] + .59 * data[i + 1] + .11 * data[i + 2] < (o.thr || 165)) continue;
          o.glints.push({ x: x, y: y, s: 1.2 + Math.random() * 2.2, p: Math.random() * TAU, r: 1.4 + Math.random() * 2.2 });
        }
      },
      draw: function (c, t, sc) {
        var b = o.b, amp = o.amp || 4.2, sp = o.sp || 2.6;
        poly(c, o.poly); c.clip();
        for (var y = b.y; y < b.y + b.h; y++) {
          var dep = (y - b.y) / b.h, k = .09 / (.35 + dep), a = amp * (.3 + .7 * dep);
          var off = a * (Math.sin(t * sp + y * k) * .7 + Math.sin(t * sp * 1.63 - y * k * 2.1 + 1.3) * .3);
          var sy = clamp(y + 1.2 * (.4 + .6 * dep) * Math.sin(t * sp * .8 + y * k * 1.4), 0, H - 1);
          c.drawImage(sc.base, b.x, sy, b.w, 1, b.x + off, y, b.w, 1);
        }
        c.globalCompositeOperation = 'lighter';
        o.glints.forEach(function (g) {
          var a = Math.pow(Math.max(0, Math.sin(t * g.s + g.p)), 10);
          if (a < .02) return;
          c.fillStyle = 'rgba(255,236,200,' + a * .8 + ')'; c.beginPath(); c.ellipse(g.x, g.y, g.r * 1.8, g.r * .45, 0, 0, TAU); c.fill();
        });
      }
    };
  }

  function flameSprite(src, f, lum) {
    var s = ovalSprite(src, f.cx, (f.top + f.bot) / 2, f.hw * 2.4, (f.bot - f.top) / 2 + 8, .55);
    if (lum) {          /* keep only the bright flame, so nothing behind it moves */
      var x = s.cv.getContext('2d'), id = x.getImageData(0, 0, s.w, s.h), p = id.data;
      for (var i = 0; i < p.length; i += 4) p[i + 3] *= clamp((.3 * p[i] + .59 * p[i + 1] + .11 * p[i + 2] - lum[0]) / (lum[1] - lum[0]));
      x.putImageData(id, 0, 0);
    }
    return s;
  }
  function drawFlame(c, o, t, dx, dy) {
    var f = o.f, s = o.seed, h = f.bot - f.top, ft = t * 1.35 * (o.sp || 1), amt = .16;
    var n1 = noise(ft * 1.8, s), n2 = noise(ft * 2.3, s + 3), n3 = noise(ft * 1.4, s + 7);
    var sy = 1 + amt * (.6 + .4 * n1), sx = 1 + amt * .3 * (.5 + .5 * n2), sk = amt * .5 * n3 + .05 * Math.sin(ft + f.cx);
    if (o.glow) {
      var gx = f.cx + dx, gy = f.top + h * .55 + dy, R = h * 1.7, a = o.glow * (.8 + .2 * n1);
      var g = c.createRadialGradient(gx, gy, 0, gx, gy, R);
      g.addColorStop(0, 'rgba(255,185,95,' + a + ')'); g.addColorStop(.4, 'rgba(255,140,50,' + a * .42 + ')'); g.addColorStop(1, 'rgba(255,120,40,0)');
      c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.fillRect(gx - R, gy - R, R * 2, R * 2); c.restore();
    }
    c.save(); c.translate(f.cx + dx, f.bot + dy); c.transform(sx, 0, -sk, sy, 0, 0);
    c.drawImage(o.s.cv, o.s.x - f.cx, o.s.y - f.bot); c.restore();
  }
  function flame(f, opt) {
    var o = { f: f, glow: .12, seed: f.cx % 9 };
    opt = opt || {};
    o.sp = opt.sp;
    if (opt.glow != null) o.glow = opt.glow;
    return {
      prep: function (sc) { o.s = flameSprite(sc.orig, f, opt.lum); },
      draw: function (c, t) { drawFlame(c, o, t, 0, 0); }
    };
  }

  /* the chakra spins in place: its oval is stretched to a circle, turned, and squeezed back */
  function chakra(o) {
    return {
      prep: function (sc) { o.b = shapeBox({ cx: o.cx, cy: o.cy, rx: o.rx + 3, ry: o.ry + 3 }); o.hub = ovalSprite(sc.orig, o.hx, o.hy, o.hr, o.hr - 1, .55); },
      draw: function (c, t, sc) {
        var b = o.b;
        c.save(); c.beginPath(); c.ellipse(o.cx, o.cy, o.rx, o.ry, 0, 0, TAU); c.clip();
        c.translate(o.cx, o.cy); c.scale(1, o.ry / o.rx); c.rotate(t * TAU / o.period); c.scale(1, o.rx / o.ry); c.translate(-o.cx, -o.cy);
        c.drawImage(sc.orig, b.x, b.y, b.w, b.h, b.x, b.y, b.w, b.h); c.restore();
        c.drawImage(o.hub.cv, o.hub.x, o.hub.y);
      }
    };
  }

  /* lotus and diyas on the water drift gently, each diya with its own flickering flame */
  function floaters(o) {
    return {
      early: true,
      prep: function (sc) {
        o.items.forEach(function (it, i) {
          it.s = extract(sc, { cx: it.cx, cy: it.cy, rx: it.hw, ry: it.hh }, { feather: 3, matte: 'diff', lo: 14, hi: 42, dilate: 3 });
          it.p = i * 1.9;
          if (it.f) it.fl = { f: it.f, glow: o.glow == null ? .12 : o.glow, seed: i * 3.1, sp: o.sp, s: flameSprite(sc.orig, it.f) };
        });
      },
      draw: function (c, t) {
        o.items.forEach(function (it) {
          var ph = t * 1.2 * (o.sp || 1) + it.p, k = it.k || 1;
          var dx = o.ax * k * Math.sin(ph * .7), dy = o.ay * k * Math.sin(ph * 1.1 + 1), r = o.rot * Math.sin(ph * .9 + 2);
          if (o.rings) {
            c.save(); c.globalCompositeOperation = 'screen'; c.lineWidth = 1.5;
            for (var j = 0; j < 2; j++) {
              var l = (t * .3 + j * .5 + it.p * .13) % 1, rx = it.hw * (.6 + l * .8);
              c.strokeStyle = 'rgba(255,240,225,' + (1 - l) * .4 + ')'; c.beginPath(); c.ellipse(it.cx + dx, it.by + dy, rx, rx * .15, 0, 0, TAU); c.stroke();
            }
            c.restore();
          }
          c.save(); c.translate(it.cx + dx, it.by + dy); c.rotate(r); c.translate(-it.cx, -it.by); c.drawImage(it.s.cv, it.s.x, it.s.y); c.restore();
          if (it.fl) drawFlame(c, it.fl, t, dx, dy);
        });
      }
    };
  }

  function bells(o) {
    return {
      early: true,
      prep: function (sc) { o.items.forEach(function (it, i) { it.s = extract(sc, { poly: it.poly }, { feather: .8, dilate: 1 }); it.p = i * .9; }); },
      draw: function (c, t) {
        o.items.forEach(function (it) {
          var a = o.amp * Math.PI / 180 * Math.sin(t * o.sp * (it.k || 1) + it.p);
          c.save(); c.translate(it.px, it.py); c.rotate(a); c.drawImage(it.s.cv, it.s.x - it.px, it.s.y - it.py); c.restore();
        });
      }
    };
  }

  /* the sun only ever rises: up from behind the hills, stays, fades softly, then rises again */
  function sun(o) {
    var P = 18;
    return {
      early: true,
      prep: function (sc) {
        o.s = extract(sc, { cx: o.cx, cy: o.cy, rx: o.r + 2 }, { feather: 1.5, dilate: 3 });
        soften(sc, o.cx, o.cy, Math.round(o.r * 2.4), Math.round(o.r * .6), .55);
      },
      draw: function (c, t) {
        var l = (t % P) / P, dy = l < .5 ? o.rise * (1 - ease(l / .5)) : 0, fade = l > .88 ? 1 - (l - .88) / .12 : 1;
        var y = o.cy + dy, vis = clamp((o.horizon - (y - o.r)) / (o.r * 2)) * fade;
        c.beginPath(); c.rect(0, 0, W, o.horizon); c.clip();
        c.globalCompositeOperation = 'screen';
        var g = c.createRadialGradient(o.cx, y, o.r * .8, o.cx, y, o.r * 5);
        g.addColorStop(0, 'rgba(255,240,190,' + .45 * vis + ')'); g.addColorStop(1, 'rgba(255,200,120,0)');
        c.fillStyle = g; c.fillRect(o.cx - o.r * 5, y - o.r * 5, o.r * 10, o.r * 10);
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = fade; c.drawImage(o.s.cv, o.s.x, o.s.y + dy);
      }
    };
  }

  /* the moon lifts a little and its glow breathes; nothing is drawn around it */
  function moon(o) {
    return {
      early: true,
      prep: function (sc) {
        o.s = extract(sc, { cx: o.cx, cy: o.cy, rx: o.r + 3 }, { feather: 2, dilate: 3 });
        soften(sc, o.cx, o.cy, Math.round(o.r * 1.5), Math.round(o.r * .25), .7);
      },
      draw: function (c, t) {
        var p = .5 + .5 * Math.sin(t * .55), dy = -7 * p, y = o.cy + dy, R = o.r * 1.7;
        c.globalCompositeOperation = 'screen';
        var g = c.createRadialGradient(o.cx, y, o.r * .85, o.cx, y, R);
        g.addColorStop(0, 'rgba(255,246,220,' + .45 * (.35 + .65 * p) + ')'); g.addColorStop(1, 'rgba(255,246,220,0)');
        c.fillStyle = g; c.beginPath(); c.arc(o.cx, y, R, 0, TAU); c.fill();
        c.globalCompositeOperation = 'source-over'; c.drawImage(o.s.cv, o.s.x, o.s.y + dy);
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = .1 * p; c.drawImage(o.s.cv, o.s.x, o.s.y + dy);
      }
    };
  }

  /* lay the sky from around a lifted moon over its spot, so none of its glow stays: the middle colour of the sky
     just above it blends into that just below it, faded out at the edge */
  function skyPatch(sc, o) {
    var R = Math.round(o.r + o.halo + 60), up = [], down = [], i, an, px;
    for (i = 0; i < 48; i++) {
      an = i / 48 * TAU;
      px = sc.bctx.getImageData(clamp(Math.round(o.cx + Math.cos(an) * (R + 25)), 0, W - 1), clamp(Math.round(o.cy + Math.sin(an) * (R + 25)), 0, H - 1), 1, 1).data;
      (Math.sin(an) < 0 ? up : down).push([px[0], px[1], px[2]]);
    }
    var mid = function (list) {
      return [0, 1, 2].map(function (ch) { var v = list.map(function (p) { return p[ch]; }).sort(function (p, q) { return p - q; }); return v[v.length >> 1]; }).join(',');
    };
    var D = R * 2, tmp = canvas(D, D), x = tmp.getContext('2d'), lin = x.createLinearGradient(0, 0, 0, D);
    lin.addColorStop(0, 'rgb(' + mid(up) + ')'); lin.addColorStop(1, 'rgb(' + mid(down) + ')');
    x.fillStyle = lin; x.fillRect(0, 0, D, D);
    x.globalCompositeOperation = 'destination-in';
    var m = x.createRadialGradient(R, R, 0, R, R, R); m.addColorStop(0, '#000'); m.addColorStop(.72, 'rgba(0,0,0,.95)'); m.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = m; x.fillRect(0, 0, D, D);
    sc.bctx.drawImage(tmp, o.cx - R, o.cy - R);
  }

  /* the lit part of a moon of radius r, its lit side facing +x: k is its phase (-1 new, 0 half, 1 full) */
  function litShape(x, r, k) {
    x.beginPath();
    x.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
    x.ellipse(0, 0, Math.max(.01, r * Math.abs(k)), r, 0, Math.PI / 2, Math.PI * 1.5, k < 0);
  }
  /* mask of that lit part, drawn on a canvas around the moon's centre (mx, my). With o.soft the shadow's
     edge fades over a band, as on the real moon: thin layers from phase k - soft to k + soft add up */
  function litMask(cv, mx, my, o, k) {
    var x = cv.getContext('2d'), n = o.soft ? 12 : 1, i, kk;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, cv.width, cv.height);
    x.translate(mx, my); x.rotate(o.ang * Math.PI / 180);
    x.filter = 'blur(1.2px)'; x.fillStyle = 'rgba(255,255,255,' + 1 / n + ')';
    if (n > 1) x.globalCompositeOperation = 'lighter';
    for (i = 0; i < n; i++) {
      kk = n > 1 ? k - o.soft + 2 * o.soft * i / (n - 1) : k;
      if (kk > -1) { litShape(x, o.r, Math.min(1, kk)); x.fill(); }
    }
    x.filter = 'none'; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in';
    return x;
  }
  function moonGlow(c, o, a) {
    var R = o.r * 1.9, g = c.createRadialGradient(o.cx, o.cy, o.r * .6, o.cx, o.cy, R), col = o.glowRgb || '200,215,255';
    g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(.45, 'rgba(' + col + ',' + a * .35 + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
    c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.beginPath(); c.arc(o.cx, o.cy, R, 0, TAU); c.fill();
    c.globalCompositeOperation = 'source-over';
  }

  /* seconds since the effect was first drawn while moving (the first still frame is drawn at 0) */
  function since(o, t) { if (o.t0 == null && t > 0) o.t0 = t; return o.t0 == null ? 0 : t - o.t0; }

  /* full moon: once, the painted crescent slowly grows round along its own tilt; then it drifts a little, as the moon
     seems to walk along with you, and its light breathes. ang is the direction its lit side faces, k0 its phase in the
     picture; warm: a golden moon */
  function moonPhase(o) {
    var D = 11, S = Math.ceil(o.r * 2 + 8), M = S / 2;
    var col = o.warm ? ['#fffaf2', '#f4e6cc', '#dcc29a', '175,140,100'] : ['#fbfcff', '#e6ebf7', '#c4cde3', '160,170,200'];
    return {
      early: true,
      prep: function (sc) {
        o.s = extract(sc, { cx: o.cx, cy: o.cy, rx: o.r + (o.halo || 10) }, { feather: 3, dilate: 4 });
        if (o.sky) skyPatch(sc, o); else if (o.halo) soften(sc, o.cx, o.cy, Math.round((o.r + o.halo) * 1.15), 16, .7);
        var tex = o.tex = canvas(S, S), x = tex.getContext('2d');
        var g = x.createRadialGradient(M - o.r * .25, M - o.r * .3, o.r * .1, M, M, o.r);
        g.addColorStop(0, col[0]); g.addColorStop(.7, col[1]); g.addColorStop(1, col[2]);
        x.fillStyle = g; x.beginPath(); x.arc(M, M, o.r, 0, TAU); x.fill();
        var seas = o.warm ? [[-.3, -.25, .42, .3], [.15, -.35, .3, .25], [.3, .1, .32, .28], [-.05, .35, .3, .2], [-.45, .2, .22, .22], [.45, -.1, .18, .2]]
          : [[-.25, -.15, .45, .18], [.2, .3, .35, .18], [.35, -.3, .25, .18]];
        seas.forEach(function (m) {          /* the darker seas */
          var mg = x.createRadialGradient(M + m[0] * o.r, M + m[1] * o.r, 0, M + m[0] * o.r, M + m[1] * o.r, m[2] * o.r);
          mg.addColorStop(0, 'rgba(' + col[3] + ',' + m[3] + ')'); mg.addColorStop(.6, 'rgba(' + col[3] + ',' + m[3] * .6 + ')'); mg.addColorStop(1, 'rgba(' + col[3] + ',0)');
          x.fillStyle = mg; x.fillRect(0, 0, S, S);
        });
        if (o.warm) {          /* small craters: a shaded pit with a lit rim */
          for (var n = 0; n < 45; n++) {
            var ra = Math.sqrt(Math.random()) * o.r * .92, an = Math.random() * TAU, cx = M + Math.cos(an) * ra, cy = M + Math.sin(an) * ra, cs = 1 + Math.random() * Math.random() * o.r * .09;
            x.fillStyle = 'rgba(150,120,85,' + (.07 + Math.random() * .1) + ')'; x.beginPath(); x.arc(cx, cy, cs, 0, TAU); x.fill();
            x.fillStyle = 'rgba(255,252,240,.14)'; x.beginPath(); x.arc(cx + cs * .3, cy + cs * .3, cs * .75, 0, TAU); x.fill();
          }
          x.globalCompositeOperation = 'destination-in'; x.fillStyle = '#000'; x.beginPath(); x.arc(M, M, o.r, 0, TAU); x.fill(); x.globalCompositeOperation = 'source-over';
        }
        o.lit = canvas(S, S);
      },
      draw: function (c, t) {
        var e = since(o, t), grow = ease(clamp(e / D)), own = 1 - clamp(grow / .12), sf = 1 + (o.soft || 0);
        var k = o.k0 + (sf - o.k0) * grow, f = clamp((e - D * .8) / 5), w = (e - D * .8) * .45;          /* the drift eases in */
        var dx = f * 7 * Math.sin(w), dy = f * 3 * Math.sin(w * .7 + 1), shine = f * (.5 + .5 * Math.sin(w * 1.3 - Math.PI / 2));
        litMask(o.lit, M, M, o, k).drawImage(o.tex, 0, 0);          /* fully round only at the end */
        c.translate(dx, dy);
        moonGlow(c, o, (.32 * clamp((k + 1) / 2) + .14 * shine) * (1 - own));
        if (own > 0) { c.globalAlpha = own; c.drawImage(o.s.cv, o.s.x, o.s.y); }
        if (own < 1) {
          c.globalAlpha = 1 - own; c.drawImage(o.lit, o.cx - M, o.cy - M);
          if (shine) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .1 * shine; c.drawImage(o.lit, o.cx - M, o.cy - M); }
        }
      }
    };
  }

  /* new moon: once, the painted crescent slowly thins along its own tilt until it is gone */
  function moonWane(o) {
    var D = 12;
    return {
      early: true,
      prep: function (sc) {
        o.s = extract(sc, { cx: o.cx, cy: o.cy, rx: o.r + (o.halo || 10) }, { feather: 6, dilate: 4 });
        o.lit = canvas(o.s.w, o.s.h);
        if (o.sky) skyPatch(sc, o);
      },
      draw: function (c, t) {
        var gone = ease(clamp(since(o, t) / D));
        if (gone >= 1) return;
        var k = o.k0 + (-1 - o.k0) * gone, fade = clamp((1 - gone) * 4);
        var whole = 1 - clamp(gone * 6);          /* its halo goes first, then the crescent thins */
        litMask(o.lit, o.cx - o.s.x, o.cy - o.s.y, o, k).drawImage(o.s.cv, 0, 0);
        moonGlow(c, o, .12 * fade * (1 - whole) * (1 - gone));
        if (whole > 0) { c.globalAlpha = whole; c.drawImage(o.s.cv, o.s.x, o.s.y); }
        if (whole < 1) { c.globalAlpha = fade * (1 - whole); c.drawImage(o.lit, o.s.x, o.s.y); }
      }
    };
  }

  /* faint stars twinkle in the dark sky; with o.rise they grow a little brighter over that many seconds, as the moon goes */
  function stars(o) {
    return {
      prep: function (sc) {
        var b = o.box, d = sc.bctx.getImageData(b.x, b.y, b.w, b.h).data, lum = function (x, y) { var i = ((y - b.y) * b.w + (x - b.x)) * 4; return .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; };
        o.items = [];
        for (var n = 0; n < 20000 && o.items.length < o.n; n++) {
          var x = b.x + 3 + Math.random() * (b.w - 6) | 0, y = b.y + 3 + Math.random() * (b.h - 6) | 0;
          if (lum(x, y) > o.dark || lum(x - 3, y) > o.dark || lum(x + 3, y) > o.dark || lum(x, y - 3) > o.dark || lum(x, y + 3) > o.dark) continue;
          if (o.avoid && Math.hypot(x - o.avoid.cx, y - o.avoid.cy) < o.avoid.r) continue;
          o.items.push({ x: x, y: y, s: .8 + Math.random() * 1.4, p: Math.random() * TAU, k: .6 + Math.random() * 1.2 });
        }
      },
      draw: function (c, t) {
        var more = o.rise ? ease(clamp(since(o, t) / o.rise)) : 0;
        c.globalCompositeOperation = 'lighter';
        o.items.forEach(function (st) {
          var a = (.3 + .5 * (.5 + .5 * Math.sin(t * st.k * 1.6 + st.p))) * (1 + more), R = st.s * (3.2 + 1.6 * more);
          var g = c.createRadialGradient(st.x, st.y, 0, st.x, st.y, R);
          g.addColorStop(0, 'rgba(245,248,255,' + Math.min(1, a) + ')'); g.addColorStop(.3, 'rgba(215,225,255,' + Math.min(1, a) * .45 + ')'); g.addColorStop(1, 'rgba(210,220,255,0)');
          c.fillStyle = g; c.fillRect(st.x - R, st.y - R, R * 2, R * 2);
        });
      }
    };
  }

  /* rising smoke sways gently: rows of the picture slide sideways, more the higher they are; the box's edges are feathered */
  function smoke(o) {
    return {
      prep: function () {
        var b = o.box, m = o.mask = canvas(b.w, b.h), x = m.getContext('2d'), e = 14;
        x.fillStyle = '#fff'; x.filter = 'blur(' + e / 2 + 'px)'; x.fillRect(e, e, b.w - 2 * e, b.h - e); x.filter = 'none';
        o.tmp = canvas(b.w, b.h);
      },
      draw: function (c, t, sc) {
        var b = o.box, x = o.tmp.getContext('2d'), sp = o.sp || 1.1;
        x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, b.w, b.h);
        for (var y = 0; y < b.h; y++) {
          var up = Math.pow(1 - y / b.h, 1.3), off = o.amp * up * (Math.sin(t * sp + y * .035) * .75 + Math.sin(t * sp * 1.7 - y * .06 + 2) * .25);
          x.drawImage(sc.base, b.x, b.y + y, b.w, 1, off, y, b.w, 1);
        }
        x.globalCompositeOperation = 'destination-in'; x.drawImage(o.mask, 0, 0);
        c.drawImage(o.tmp, b.x, b.y);
      }
    };
  }

  /* kites drift and sway; their tails wave */
  function kites(o) {
    return {
      early: true,
      prep: function (sc) { o.items.forEach(function (k, i) { k.s = extract(sc, { poly: k.poly }, { matte: 'diff', lo: 9, hi: 32, dilate: 3 }); k.p = i * 1.3; }); },
      draw: function (c, t) {
        o.items.forEach(function (k) {
          var ph = t * .9 * (k.k || 1) + k.p, sc = k.sc || 1, s = k.s;
          var dx = 10 * sc * Math.sin(ph), dy = 5.5 * sc * Math.sin(ph * 1.37 + 1), r = .08 * Math.sin(ph * .9 + 2);
          c.save(); c.translate(k.cx + dx, k.cy + dy); c.rotate(r); c.translate(-k.cx, -k.cy);
          var ty = Math.max(1, Math.round(k.tailY - s.y));
          c.drawImage(s.cv, 0, 0, s.w, ty, s.x, s.y, s.w, ty);
          for (var yy = ty; yy < s.h; yy += 2) {
            var off = 4 * sc * ((yy - ty) / (s.h - ty)) * Math.sin(t * 2.6 - yy * .07 + k.p);
            c.drawImage(s.cv, 0, yy, s.w, 2, s.x + off, s.y + yy, s.w, 2);
          }
          c.restore();
        });
      }
    };
  }

  /* falling water: the texture slides down (two cross-faded copies) under soft white streaks */
  function flow(o) {
    return {
      prep: function () {
        var b = o.b = shapeBox({ poly: o.poly }, 4), m;
        o.mask = canvas(b.w, b.h); m = o.mask.getContext('2d');
        m.filter = 'blur(' + (o.soft || 3) + 'px)'; m.translate(-b.x, -b.y); m.fillStyle = '#000'; poly(m, o.poly); m.fill();
        m.filter = 'none'; m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'destination-in';
        var g = m.createLinearGradient(0, 0, 0, b.h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(Math.min(.5, (o.fadeTop || 30) / b.h), '#000'); g.addColorStop(1, '#000');
        m.fillStyle = g; m.fillRect(0, 0, b.w, b.h);
        o.tmp = canvas(b.w, b.h); o.tc = o.tmp.getContext('2d');
        if (!o.streaks) return;
        var TH = 256, tx = canvas(b.w, TH * 2), x = tx.getContext('2d');
        for (var i = 0; i < b.w * o.streaks; i++) {
          var sx = Math.random() * b.w, sy = Math.random() * TH, len = 50 + Math.random() * 110, a = .06 + Math.random() * .2, w = 1.4 + Math.random() * 2.6;
          [sy, sy + TH, sy - TH].forEach(function (yy) {
            var gr = x.createLinearGradient(0, yy, 0, yy + len);
            gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(240,248,255,' + a + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
            x.fillStyle = gr; x.fillRect(sx, yy, w, len);
          });
        }
        o.tex = canvas(b.w, TH); o.tex.getContext('2d').drawImage(tx, 0, TH, b.w, TH, 0, 0, b.w, TH); o.TH = TH;
      },
      draw: function (c, t, sc) {
        var b = o.b, P = o.P, tc = o.tc, o1 = (t * o.sp) % P, o2 = (o1 + P / 2) % P, w1 = 1 - Math.abs(2 * o1 / P - 1);
        tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, b.w, b.h);
        var lay = function (off, a) {          /* the shift eases in over the first rows: no seam at the top */
          tc.globalAlpha = a; var F = Math.min(90, b.h >> 1);
          for (var yy = 0; yy < F; yy += 3) tc.drawImage(sc.base, b.x, b.y + yy - off * yy / F, b.w, 3, 0, yy, b.w, 3);
          tc.drawImage(sc.base, b.x, b.y + F - off, b.w, b.h - F, 0, F, b.w, b.h - F);
        };
        lay(o2, 1); lay(o1, w1); tc.globalAlpha = 1;
        if (o.tex) {
          tc.globalCompositeOperation = 'screen'; tc.globalAlpha = o.texA;
          for (var y = (t * o.texSp) % o.TH - o.TH; y < b.h; y += o.TH) tc.drawImage(o.tex, 0, y);
          tc.globalAlpha = 1;
        }
        tc.globalCompositeOperation = 'destination-in'; tc.drawImage(o.mask, 0, 0);
        c.drawImage(o.tmp, b.x, b.y);
      }
    };
  }
  function mist(o) {
    return {
      draw: function (c, t) {
        c.globalCompositeOperation = 'screen';
        for (var i = 0; i < o.n; i++) {
          var l = (t * o.sp + i / o.n) % 1, x = o.x + Math.sin(i * 2.3) * o.w * .5 + l * o.drift, y = o.y - l * o.rise, r = o.r * (.6 + l * .8);
          var g = c.createRadialGradient(x, y, 0, x, y, r);
          g.addColorStop(0, 'rgba(235,240,250,' + o.a * Math.sin(l * Math.PI) + ')'); g.addColorStop(1, 'rgba(235,240,250,0)');
          c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
        }
      }
    };
  }
  /* drops falling along the stream onto the Shivling, with a small splash */
  function drops(o) {
    return {
      draw: function (c, t) {
        var i, l;
        c.globalCompositeOperation = 'lighter';
        for (i = 0; i < o.n; i++) {
          l = (t * o.sp + i / o.n) % 1;
          c.fillStyle = 'rgba(230,244,255,' + (.55 * Math.sin(l * Math.PI) + .15) + ')';
          c.beginPath(); c.ellipse(o.x + Math.sin(l * 9 + i) * .6, o.y0 + (o.y1 - o.y0) * l * l, 1.6, 4.5, 0, 0, TAU); c.fill();
        }
        for (i = 0; i < o.splash; i++) {
          l = (t * 1.5 + i / o.splash) % 1;
          var a = .25 + ((i * 2.399) % (Math.PI - .5)), v = 12 + (i % 4) * 5;
          c.fillStyle = 'rgba(225,242,255,' + (1 - l) * .85 + ')';
          c.beginPath(); c.arc(o.x + Math.cos(a) * v * l, o.y1 - Math.sin(a) * v * .9 * l + 34 * l * l, 1.4, 0, TAU); c.fill();
        }
      }
    };
  }
  /* water running down a surface: a faint wet film with beads sliding along it */
  function trickles(o) {
    function smooth(c, p) {
      c.beginPath(); c.moveTo(p[0], p[1]);
      for (var k = 2; k < p.length - 2; k += 2) c.quadraticCurveTo(p[k], p[k + 1], (p[k] + p[k + 2]) / 2, (p[k + 1] + p[k + 3]) / 2);
      c.lineTo(p[p.length - 2], p[p.length - 1]);
    }
    return {
      prep: function () {
        o.film = canvas(W, H); var f = o.film.getContext('2d');
        f.filter = 'blur(1.2px)'; f.lineCap = f.lineJoin = 'round';
        o.runs = o.paths.map(function (p) {
          smooth(f, p); f.lineWidth = 3.2; f.strokeStyle = 'rgba(215,232,255,.22)'; f.stroke();
          var pts = [];
          for (var k = 0; k < p.length - 2; k += 2) {
            var ax = p[k], ay = p[k + 1], bx = p[k + 2], by = p[k + 3], seg = Math.hypot(bx - ax, by - ay);
            for (var s = 0; s < seg; s++) pts.push([ax + (bx - ax) * s / seg, ay + (by - ay) * s / seg, Math.atan2(by - ay, bx - ax)]);
          }
          return pts;
        });
      },
      draw: function (c, t) {
        c.globalCompositeOperation = 'screen'; c.drawImage(o.film, 0, 0);
        o.runs.forEach(function (pts, i) {
          var L = pts.length;
          for (var j = 0; j < 3; j++) {
            var s = (t * 34 + j * L / 3 + i * 17) % L, q = pts[Math.floor(s)], a = Math.sin(s / L * Math.PI) * .85 + .1;
            c.save(); c.translate(q[0], q[1]); c.rotate(q[2]);
            var g = c.createRadialGradient(0, 0, 0, 0, 0, 7);
            g.addColorStop(0, 'rgba(245,250,255,' + a + ')'); g.addColorStop(.45, 'rgba(210,230,255,' + a * .45 + ')'); g.addColorStop(1, 'rgba(210,230,255,0)');
            c.scale(1.6, .42); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.fill(); c.restore();
          }
        });
      }
    };
  }
  /* leaves (or marigold garlands) sway: rows shift more towards their hanging tips,
     only where the colour says leaf, so trunks and buildings stay still */
  function leaves(box, o) {
    o = o || {};
    var amp = o.amp || 6;
    return {
      prep: function (sc) {
        var b = box, s = sc.octx.getImageData(b.x, b.y, b.w, b.h).data, N = b.w * b.h, m = new Float32Array(N);
        for (var i = 0; i < N; i++) {
          var r = s[i * 4], g = s[i * 4 + 1], bl = s[i * 4 + 2], mx = Math.max(r, g, bl), mn = Math.min(r, g, bl);
          if (mx < 25) continue;
          var dd = mx - mn || 1, sat = (mx - mn) / mx;
          var h = mx === r ? 60 * (((g - bl) / dd) % 6) : mx === g ? 60 * ((bl - r) / dd + 2) : 60 * ((r - g) / dd + 4);
          if (h < 0) h += 360;
          m[i] = o.marigold ? clamp((h - 12) / 6) * clamp((50 - h) / 6) * clamp((sat - (o.minSat || .5)) / .12) * clamp((mx - 110) / 30)
                            : clamp((h - 42) / 12) * clamp((175 - h) / 15) * clamp((sat - .18) / .12);
          if (o.pink) m[i] = Math.max(m[i], clamp((h - 300) / 10) * clamp((355 - h) / 10) * clamp((sat - .25) / .1));
        }
        var dm = dilate(m, b.w, b.h, Math.ceil(amp * 1.6) + 3), mc = canvas(b.w, b.h), mx2 = mc.getContext('2d'), id = mx2.createImageData(b.w, b.h);
        for (i = 0; i < N; i++) id.data[i * 4 + 3] = dm[i] * 255;
        mx2.putImageData(id, 0, 0);
        o.mask = canvas(b.w, b.h); var mk = o.mask.getContext('2d'); mk.filter = 'blur(2px)'; mk.drawImage(mc, 0, 0);
        o.tmp = canvas(b.w, b.h); o.tc = o.tmp.getContext('2d');
      },
      draw: function (c, t, sc) {
        var b = box, tc = o.tc, S = 100, sp = 1.5;
        tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, b.w, b.h);
        for (var x = 0; x < b.w; x += S) {
          var sw = Math.min(S, b.w - x);
          for (var y = 0; y < b.h; y += 2) {
            var dep = clamp(y / (o.reach || b.h));
            var off = amp * dep * (Math.sin(t * sp + (b.x + x) * .0025 + y * .004) * .8 + .3 * Math.sin(t * sp * 3.6 + y * .05));
            tc.drawImage(sc.base, b.x + x, b.y + y, sw, 2, x + off, y, sw, 2);
          }
        }
        tc.globalCompositeOperation = 'destination-in'; tc.drawImage(o.mask, 0, 0);
        c.drawImage(o.tmp, b.x, b.y);
      }
    };
  }

  /* ---------- the seven banners, each in its big-screen and its phone picture ---------- */
  var STRONG = { amp: 5.5, sp: 3.4 }, PHONE = { amp: 5.5 }, PHONE_STRONG = { amp: 7, sp: 3.4 };
  function wide(make) { return { w: 1800, h: 700, make: make }; }
  function phone(make) { return { w: 1080, h: 600, make: make }; }
  function wave(p, extra) { var o = { poly: p }; for (var k in extra) o[k] = extra[k]; return water(o); }

  var SCENES = {
    'vishnu-ekadashi-banner-1800x700-bf8e6e90': wide(function () {
      return [
        wave([0, 516, 690, 516, 690, 535, 662, 560, 662, 700, 0, 700]),
        sun({ cx: 264.5, cy: 460, r: 15, horizon: 486, rise: 42 }),
        leaves({ x: 0, y: 0, w: 440, h: 175 }), leaves({ x: 1380, y: 0, w: 420, h: 135 }),
        bells({ amp: 3, sp: 1.9, items: [
          { px: 1601, py: -40, poly: [1596, 0, 1606, 0, 1606, 20, 1616, 28, 1624, 45, 1630, 70, 1642, 95, 1640, 102, 1612, 104, 1608, 118, 1594, 118, 1592, 104, 1556, 100, 1555, 93, 1570, 70, 1576, 45, 1586, 28, 1596, 20] },
          { px: 1700, py: -40, k: 1.1, poly: [1695, 0, 1705, 0, 1705, 22, 1716, 30, 1724, 48, 1730, 70, 1743, 95, 1741, 102, 1712, 104, 1708, 118, 1694, 118, 1690, 104, 1659, 100, 1658, 93, 1672, 70, 1676, 48, 1686, 30, 1695, 22] }
        ] }),
        floaters({ ax: 3, ay: 2, rot: .025, rings: true, items: [
          { cx: 594, cy: 615, hw: 80, hh: 40, by: 646 }, { cx: 1005, cy: 628, hw: 90, hh: 48, by: 666 },
          { cx: 1322, cy: 610, hw: 72, hh: 40, by: 641 }, { cx: 1697, cy: 655, hw: 68, hh: 40, by: 686 },
          { cx: 782, cy: 640, hw: 46, hh: 32, by: 668, k: .8, f: { cx: 782, top: 618, bot: 646, hw: 6 } },
          { cx: 1197, cy: 650, hw: 46, hh: 27, by: 670, k: .8, f: { cx: 1196, top: 634, bot: 658, hw: 5 } },
          { cx: 1567, cy: 665, hw: 42, hh: 27, by: 688, k: .8, f: { cx: 1566, top: 650, bot: 674, hw: 5 } },
          { cx: 112, cy: 652, hw: 38, hh: 26, by: 667, k: 1.3, f: { cx: 110, top: 630, bot: 662, hw: 6 } },
          { cx: 413, cy: 660, hw: 34, hh: 18, by: 670, k: 1.3, f: { cx: 412, top: 647, bot: 665, hw: 4 } }
        ] }),
        flame({ cx: 880, top: 440, bot: 487, hw: 9 }), flame({ cx: 828, top: 460, bot: 490, hw: 5 }),
        flame({ cx: 933, top: 460, bot: 488, hw: 6 }), flame({ cx: 1360, top: 652, bot: 674, hw: 5 }),
        chakra({ cx: 974, cy: 217, rx: 80, ry: 13, hx: 975, hy: 211, hr: 12, period: 7 })
      ];
    }),
    'amavasya-hero-1800x700-ce4a47c6': wide(function () {          /* Purnima */
      return [
        wave([0, 536, 840, 536, 835, 560, 790, 606, 585, 700, 0, 700], { amp: STRONG.amp, sp: STRONG.sp, thr: 140 }),
        moon({ cx: 1055, cy: 158, r: 128 }),
        leaves({ x: 0, y: 0, w: 340, h: 150 }), leaves({ x: 1620, y: 0, w: 180, h: 100 }),
        bells({ amp: 4.5, sp: 1.9, items: [
          { px: 1658, py: 126, poly: [1652, 126, 1664, 126, 1664, 176, 1676, 184, 1684, 200, 1690, 214, 1690, 222, 1667, 224, 1666, 230, 1656, 230, 1655, 224, 1634, 222, 1635, 212, 1641, 198, 1648, 186, 1632, 184, 1634, 170, 1642, 158, 1650, 150] },
          { px: 1686, py: 150, k: 1.15, poly: [1682, 150, 1689, 150, 1689, 216, 1696, 228, 1701, 246, 1690, 249, 1688, 260, 1682, 260, 1680, 249, 1669, 247, 1673, 228, 1682, 216] },
          { px: 1611, py: 205, k: 1.3, poly: [1609, 215, 1614, 215, 1614, 232, 1619, 250, 1621, 267, 1603, 267, 1605, 250, 1609, 232] }
        ] }),
        flame({ cx: 1060, top: 366, bot: 470, hw: 11 })
      ];
    }),
    'purnima-hero-1800x700': wide(function () {
      return [
        moonPhase({ cx: 1018, cy: 134, r: 119, ang: 26, k0: -.5, warm: true, soft: .22, halo: 24, sky: true, glowRgb: '255,240,210' }),
        wave([0, 533, 870, 533, 870, 585, 845, 600, 600, 700, 0, 700], { thr: 150, sp: 3, amp: 4 }),
        bells({ amp: 5, sp: 2, items: [
          { px: 1661, py: 128, poly: [1655, 128, 1667, 128, 1670, 168, 1691, 212, 1691, 223, 1676, 231, 1660, 233, 1635, 223, 1635, 212, 1652, 168] },
          { px: 1687, py: 150, k: 1.25, poly: [1684, 150, 1691, 150, 1692, 223, 1703, 247, 1692, 251, 1691, 261, 1683, 261, 1682, 251, 1669, 247, 1680, 223] }
        ] }),
        leaves({ x: 0, y: 0, w: 330, h: 140 }), leaves({ x: 1580, y: 0, w: 220, h: 95 }),
        flame({ cx: 1062, top: 368, bot: 470, hw: 11 })
      ];
    }),
    'amavasya-hero-1800x700-animation-ready-4f0d5e14': wide(function () {
      return [
        moonWane({ cx: 1131, cy: 74, r: 60, ang: 38, k0: -.7, halo: 34, sky: true }),
        smoke({ box: { x: 1078, y: 160, w: 105, h: 195 }, amp: 4.5 }),
        stars({ n: 40, dark: 40, box: { x: 560, y: 10, w: 960, h: 300 }, avoid: { cx: 1131, cy: 74, r: 95 }, rise: 12 }),
        wave([0, 428, 990, 428, 990, 465, 930, 470, 900, 525, 860, 545, 670, 570, 545, 604, 543, 700, 0, 700], { thr: 120, sp: 3.7, amp: 4.8 }),
        leaves({ x: 0, y: 0, w: 940, h: 240 }), leaves({ x: 1420, y: 0, w: 300, h: 90 }),
        floaters({ ax: 6, ay: 3, rot: .025, glow: .16, sp: 1.6, items: [
          { cx: 166, cy: 534, hw: 64, hh: 33, by: 545.5, k: 1.2, f: { cx: 165, top: 508, bot: 540, hw: 8 } },
          { cx: 281, cy: 491, hw: 38, hh: 20, by: 498, k: .8, f: { cx: 280, top: 476, bot: 496, hw: 5 } },
          { cx: 643, cy: 509, hw: 46, hh: 25, by: 517.75, f: { cx: 644, top: 491, bot: 515, hw: 6 } },
          { cx: 787, cy: 490, hw: 46, hh: 25, by: 498.75, f: { cx: 787, top: 471, bot: 494, hw: 6 } }
        ] }),
        flame({ cx: 1102, top: 345, bot: 435, hw: 11 }, { sp: 1.35 })
      ];
    }),
    'pradosh-vrat-hero-1800x700-dc9f9716': wide(function () {
      return [
        wave([70, 478, 790, 478, 790, 545, 660, 562, 650, 612, 420, 650, 330, 640, 330, 600, 200, 560, 120, 560, 80, 520], STRONG),
        leaves({ x: 90, y: 0, w: 810, h: 330 }, { amp: 7, reach: 300 }), leaves({ x: 1370, y: 0, w: 260, h: 80 }),
        flame({ cx: 1104, top: 380, bot: 455, hw: 9 })
      ];
    }),
    'sankashti-chaturthi-hero-1800x700-d7b81f0f': wide(function () {
      return [
        wave([0, 460, 800, 460, 800, 560, 760, 585, 620, 600, 540, 618, 500, 640, 490, 700, 0, 700], STRONG),
        sun({ cx: 398.5, cy: 366, r: 19.5, horizon: 398, rise: 56 }),
        leaves({ x: 0, y: 0, w: 880, h: 250 }),
        bells({ amp: 5, sp: 2, items: [
          { px: 1463, py: -10, poly: [1459, 0, 1468, 0, 1468, 12, 1478, 22, 1484, 40, 1490, 62, 1498, 80, 1490, 86, 1468, 86, 1466, 98, 1458, 98, 1456, 86, 1432, 84, 1436, 62, 1442, 40, 1448, 22, 1459, 12] },
          { px: 1505, py: -10, k: .85, poly: [1501, 0, 1510, 0, 1510, 68, 1518, 76, 1524, 92, 1528, 108, 1535, 124, 1528, 130, 1512, 130, 1510, 140, 1500, 140, 1498, 130, 1480, 128, 1484, 108, 1488, 92, 1494, 76, 1501, 68] },
          { px: 1552, py: -10, k: 1.1, poly: [1548, 0, 1557, 0, 1557, 36, 1566, 46, 1572, 62, 1576, 78, 1580, 90, 1572, 96, 1558, 96, 1556, 108, 1548, 108, 1546, 96, 1528, 94, 1530, 78, 1534, 62, 1540, 46, 1548, 36] }
        ] }),
        flame({ cx: 875, top: 437, bot: 500, hw: 10 })
      ];
    }),
    'masik-shivratri-unique-hero-1800x700-922976d3': wide(function () {
      return [
        wave([0, 482, 890, 482, 880, 520, 830, 560, 835, 610, 760, 640, 690, 660, 580, 700, 0, 700]),
        leaves({ x: 0, y: 0, w: 640, h: 300 }, { pink: true }),
        flow({ poly: [1188, 118, 1266, 114, 1262, 160, 1250, 230, 1228, 290, 1215, 340, 1205, 390, 1185, 420, 1140, 432, 1118, 412, 1135, 330, 1155, 250, 1172, 170],
               P: 60, sp: 52, streaks: .22, texSp: 80, texA: .4, fadeTop: 70, soft: 6 }),
        mist({ x: 1085, y: 470, w: 90, r: 42, n: 6, sp: .1, drift: 22, rise: 28, a: .16 }),
        flow({ poly: [1470, 196, 1484, 196, 1483, 276, 1469, 276], P: 20, sp: 55 }),
        drops({ x: 1476, y0: 200, y1: 284, n: 5, sp: 1, splash: 8 }),
        trickles({ paths: [
          [1466, 300, 1446, 318, 1428, 345, 1418, 385, 1414, 430], [1492, 300, 1512, 318, 1530, 345, 1540, 385, 1544, 430],
          [1478, 302, 1470, 325, 1463, 343], [1500, 398, 1502, 425, 1503, 445], [1450, 398, 1447, 425, 1446, 445]
        ] }),
        flame({ cx: 1118, top: 534, bot: 594, hw: 9 }), flame({ cx: 1679, top: 575, bot: 618, hw: 8 }), flame({ cx: 1769, top: 435, bot: 470, hw: 7 })
      ];
    }),
    'makar-sankranti-hero-1800x700-c79f8112': wide(function () {
      return [
        wave([0, 456, 700, 456, 690, 500, 680, 545, 600, 555, 505, 590, 478, 640, 470, 700, 0, 700], STRONG),
        sun({ cx: 391, cy: 355.5, r: 17.5, horizon: 387, rise: 50 }),
        leaves({ x: 0, y: 0, w: 760, h: 180 }), leaves({ x: 1300, y: 0, w: 500, h: 200 }, { marigold: true, amp: 5 }),
        bells({ amp: 5, sp: 2, items: [
          { px: 1281, py: -10, poly: [1278, 0, 1285, 0, 1285, 46, 1292, 52, 1298, 70, 1304, 100, 1296, 106, 1286, 108, 1286, 138, 1277, 138, 1277, 108, 1266, 106, 1258, 100, 1264, 70, 1270, 52, 1278, 46] },
          { px: 1694, py: 60, k: 1.2, poly: [1691, 90, 1697, 90, 1697, 122, 1706, 128, 1712, 145, 1719, 162, 1712, 168, 1676, 168, 1669, 162, 1676, 145, 1682, 128, 1691, 122] }
        ] }),
        kites({ items: [
          { cx: 790, cy: 122, tailY: 160, poly: [770, 72, 848, 101, 808, 172, 762, 210, 700, 255, 680, 247, 726, 200, 732, 152] },
          { cx: 1025, cy: 74, tailY: 106, k: .85, poly: [1015, 32, 1072, 60, 1043, 112, 1030, 150, 1004, 188, 986, 181, 1000, 140, 980, 94] },
          { cx: 952, cy: 140, tailY: 156, k: 1.2, sc: .7, poly: [940, 123, 971, 129, 967, 157, 950, 176, 925, 201, 911, 194, 930, 165, 934, 150] },
          { cx: 330, cy: 130, tailY: 147, k: 1.1, sc: .7, poly: [312, 113, 330, 112, 338, 120, 349, 128, 347, 149, 330, 166, 306, 193, 295, 186, 310, 160, 308, 145] },
          { cx: 1230, cy: 60, tailY: 82, k: 1.3, sc: .8, poly: [1209, 39, 1256, 41, 1254, 81, 1235, 92, 1214, 120, 1197, 117, 1212, 86, 1205, 58] }
        ] }),
        flame({ cx: 775, top: 440, bot: 530, hw: 13 }, { glow: 0, lum: [175, 235] })
      ];
    }),

    /* phone pictures: shown smaller, so the water and leaves move a little more in image pixels */
    'vishnu-ekadashi-banner-1080x600-5c866ead': phone(function () {
      return [
        wave([0, 418, 335, 418, 330, 512, 445, 516, 445, 540, 520, 540, 525, 522, 620, 522, 640, 530, 730, 530, 840, 545, 1080, 545, 1080, 600, 0, 600], PHONE),
        sun({ cx: 171, cy: 370, r: 10, horizon: 388, rise: 34 }),
        leaves({ x: 0, y: 0, w: 240, h: 140 }, { amp: 8 }), leaves({ x: 820, y: 0, w: 260, h: 75 }, { amp: 8 }),
        bells({ amp: 4, sp: 1.9, items: [
          { px: 960, py: -30, poly: [956, 0, 964, 0, 964, 44, 972, 52, 980, 62, 984, 80, 988, 95, 994, 104, 990, 111, 966, 112, 966, 121, 954, 121, 954, 112, 928, 111, 924, 104, 930, 95, 934, 80, 938, 62, 946, 52, 956, 44] },
          { px: 1028, py: -30, k: 1.1, poly: [1024, 0, 1032, 0, 1032, 48, 1040, 56, 1048, 66, 1052, 84, 1056, 99, 1062, 107, 1058, 113, 1034, 114, 1034, 124, 1022, 124, 1022, 114, 998, 113, 994, 107, 1000, 99, 1004, 84, 1008, 66, 1016, 56, 1024, 48] }
        ] }),
        floaters({ ax: 3, ay: 1.8, rot: .025, rings: true, items: [
          { cx: 296, cy: 511, hw: 54, hh: 28, by: 532 }, { cx: 569, cy: 524, hw: 58, hh: 34, by: 552 },
          { cx: 1026, cy: 541, hw: 52, hh: 28, by: 562 }, { cx: 410, cy: 541, hw: 32, hh: 20, by: 556, k: .8 },
          { cx: 703, cy: 550, hw: 33, hh: 19, by: 565, k: .8 }, { cx: 928, cy: 566, hw: 30, hh: 18, by: 580, k: .8 },
          { cx: 57, cy: 538, hw: 28, hh: 20, by: 552, k: 1.2, f: { cx: 57, top: 522, bot: 548, hw: 5 } },
          { cx: 817, cy: 553, hw: 25, hh: 16, by: 565, k: 1.2, f: { cx: 815, top: 543, bot: 562, hw: 4 } }
        ] }),
        flame({ cx: 481, top: 375, bot: 411, hw: 6 }), flame({ cx: 442, top: 392, bot: 412, hw: 4 }), flame({ cx: 517, top: 391, bot: 412, hw: 4 }),
        chakra({ cx: 541, cy: 219, rx: 56, ry: 9, hx: 541, hy: 213, hr: 7, period: 7 })
      ];
    }),
    'amavasya-hero-1080x600-f50c9f95': phone(function () {          /* Purnima */
      return [
        wave([0, 456, 495, 456, 492, 475, 470, 495, 466, 515, 245, 600, 0, 600], { amp: PHONE_STRONG.amp, sp: PHONE_STRONG.sp, thr: 140 }),
        moon({ cx: 646, cy: 135, r: 106 }),
        flame({ cx: 651, top: 315, bot: 400, hw: 7 })
      ];
    }),
    'amavasya-hero-1080x600-animation-ready-c7be414a': phone(function () {
      return [
        wave([0, 362, 625, 362, 625, 400, 575, 410, 560, 460, 520, 475, 345, 500, 236, 525, 232, 600, 0, 600], { amp: PHONE.amp, thr: 120 }),
        leaves({ x: 0, y: 0, w: 560, h: 100 }, { amp: 8 }), leaves({ x: 960, y: 0, w: 120, h: 75 }, { amp: 8 }),
        floaters({ ax: 5, ay: 2.5, rot: .02, glow: .16, items: [
          { cx: 321, cy: 438, hw: 36, hh: 21, by: 452, f: { cx: 321, top: 421, bot: 445, hw: 5 } },
          { cx: 443, cy: 420, hw: 35, hh: 18, by: 432, k: .9, f: { cx: 443, top: 405, bot: 428, hw: 5 } },
          { cx: 16, cy: 420, hw: 24, hh: 15, by: 430, k: 1.2, f: { cx: 9, top: 408, bot: 427, hw: 5 } }
        ] }),
        flame({ cx: 712, top: 300, bot: 372, hw: 9 })
      ];
    }),
    'pradosh-vrat-hero-1080x600-60c84e4c': phone(function () {
      return [
        wave([45, 412, 475, 412, 470, 462, 405, 478, 392, 515, 300, 535, 215, 568, 180, 540, 110, 470, 50, 440], PHONE_STRONG),
        leaves({ x: 30, y: 0, w: 520, h: 230 }, { amp: 9, reach: 200 }), leaves({ x: 820, y: 0, w: 150, h: 50 }, { amp: 8 }),
        flame({ cx: 662, top: 328, bot: 390, hw: 8 })
      ];
    }),
    'sankashti-chaturthi-hero-1080x600-60e8fb02': phone(function () {
      return [
        wave([0, 393, 650, 393, 650, 430, 535, 430, 535, 470, 500, 478, 450, 505, 300, 535, 280, 600, 0, 600], PHONE_STRONG),
        sun({ cx: 187, cy: 315, r: 16.5, horizon: 332, rise: 45 }),
        leaves({ x: 0, y: 0, w: 600, h: 140 }, { amp: 8 }),
        flame({ cx: 595, top: 370, bot: 430, hw: 8 }, { lum: [150, 225] })
      ];
    }),
    'masik-shivratri-unique-hero-1080x600-a90e5b75': phone(function () {
      return [
        wave([0, 405, 640, 405, 620, 425, 600, 440, 520, 475, 445, 520, 430, 545, 345, 578, 320, 600, 0, 600], PHONE),
        leaves({ x: 0, y: 0, w: 390, h: 165 }, { amp: 8 }),
        flow({ poly: [895, 88, 940, 84, 930, 130, 920, 170, 910, 215, 900, 260, 885, 300, 860, 340, 820, 360, 812, 405, 790, 410, 795, 370, 808, 320, 822, 270, 838, 215, 858, 165, 878, 115],
               P: 36, sp: 32, streaks: .22, texSp: 50, texA: .4, fadeTop: 45, soft: 4 }),
        mist({ x: 760, y: 425, w: 60, r: 28, n: 6, sp: .1, drift: 15, rise: 18, a: .16 }),
        flame({ cx: 805, top: 460, bot: 510, hw: 7 })
      ];
    }),
    'makar-sankranti-hero-1080x600-572ea9dd': phone(function () {
      return [
        wave([0, 398, 315, 398, 330, 389, 425, 389, 412, 420, 408, 468, 350, 480, 300, 505, 285, 600, 0, 600], PHONE_STRONG),
        sun({ cx: 234, cy: 305, r: 11, horizon: 318, rise: 36 }),
        leaves({ x: 0, y: 0, w: 440, h: 150 }, { amp: 8 }), leaves({ x: 785, y: 0, w: 295, h: 170 }, { marigold: true, minSat: .82, amp: 6 }),
        bells({ amp: 5, sp: 2, items: [
          { px: 768, py: 37, poly: [764, 37, 772, 37, 772, 48, 778, 55, 782, 70, 784, 85, 788, 92, 780, 95, 774, 96, 772, 118, 764, 118, 762, 96, 755, 95, 750, 90, 754, 85, 756, 70, 760, 55, 764, 48] },
          { px: 1016, py: 50, k: 1.2, poly: [1013, 50, 1019, 50, 1019, 100, 1025, 106, 1028, 118, 1030, 132, 1034, 140, 1020, 144, 1012, 144, 998, 140, 1002, 132, 1004, 118, 1007, 106, 1013, 100] }
        ] }),
        kites({ items: [
          { cx: 475, cy: 103, tailY: 140, sc: .8, poly: [460, 63, 509, 88, 485, 142, 470, 175, 445, 213, 409, 213, 435, 175, 461, 145, 441, 128] },
          { cx: 615, cy: 62, tailY: 94, k: .85, sc: .7, poly: [604, 30, 642, 47, 627, 97, 620, 130, 611, 158, 597, 156, 603, 125, 610, 100, 589, 80] },
          { cx: 570, cy: 118, tailY: 131, k: 1.2, sc: .5, poly: [563, 104, 583, 110, 578, 134, 572, 150, 562, 171, 551, 168, 560, 148, 565, 134, 557, 124] },
          { cx: 738, cy: 52, tailY: 69, k: 1.3, sc: .55, poly: [735, 31, 755, 40, 748, 72, 740, 90, 728, 103, 715, 100, 726, 86, 732, 72, 719, 55] },
          { cx: 197, cy: 112, tailY: 126, k: 1.1, sc: .5, poly: [190, 95, 210, 100, 207, 126, 199, 140, 195, 166, 182, 163, 188, 140, 192, 128, 183, 115] }
        ] }),
        flame({ cx: 465, top: 377, bot: 457, hw: 9 }, { glow: 0, lum: [175, 235] })
      ];
    })
  };

  /* ---------- running a scene ---------- */
  var WIDE = '(min-width: 681px)', NARROW = '(max-width: 680px)';          /* the phone picture is shown at 680px and below */

  function sceneFor(path) {
    var name = String(path || '').split('/').pop().replace(/\.[a-z0-9]+$/i, '');
    return SCENES[name] || null;
  }

  function start(media, scene, url, shown, cls) {
    var im = new Image();
    im.onload = function () {
      var w = scene.w, h = scene.h;
      if (im.naturalWidth !== w || im.naturalHeight !== h) return;
      W = w; H = h;
      var orig = canvas(w, h), octx = orig.getContext('2d', { willReadFrequently: true });
      octx.drawImage(im, 0, 0);
      var base = canvas(w, h), bctx = base.getContext('2d', { willReadFrequently: true });
      bctx.drawImage(orig, 0, 0);
      var sc = { orig: orig, octx: octx, base: base, bctx: bctx }, fx = scene.make();
      try {
        fx.forEach(function (f) { if (f.early) f.prep(sc); });
        fx.forEach(function (f) { if (!f.early && f.prep) f.prep(sc); });
      } catch (e) { return; }          /* a browser that cannot read the picture keeps the still banner */

      var view = canvas(w, h), ctx = view.getContext('2d');
      view.className = cls; view.setAttribute('aria-hidden', 'true');
      var render = function (t) {
        W = w; H = h;
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(base, 0, 0);
        fx.forEach(function (f) { if (f.draw) { ctx.save(); f.draw(ctx, t, sc); ctx.restore(); } });
      };
      render(0);
      media.appendChild(view);
      requestAnimationFrame(function () { view.classList.add('is-on'); });

      var seen = true, last = 0;
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }).observe(view);
      (function frame(ms) {
        if (seen && shown.matches && ms - last > 30) { last = ms; render(ms / 1000); }          /* about 30 frames a second */
        requestAnimationFrame(frame);
      })(0);
    };
    im.src = url;
  }

  /* build a picture's scene once the page has settled, and only when that picture is on show */
  function prepare(media, pic, query, cls) {
    var scene = pic && sceneFor(pic.path);
    if (!scene) return;
    var shown = window.matchMedia(query);
    var go = function () { start(media, scene, pic.url, shown, cls); };
    var when = function () { if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 300); };
    if (shown.matches) { when(); return; }
    var once = function () { if (!shown.matches) return; shown.removeEventListener ? shown.removeEventListener('change', once) : shown.removeListener(once); when(); };
    if (shown.addEventListener) shown.addEventListener('change', once); else shown.addListener(once);
  }

  window.VratAnim = {
    attach: function (media, big, small) {
      if (!media || !window.matchMedia) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      prepare(media, big, WIDE, 'vp-hero__anim');
      prepare(media, small || big, NARROW, 'vp-hero__anim vp-hero__anim--phone');          /* no phone picture: phones move the big one */
    }
  };
})();
