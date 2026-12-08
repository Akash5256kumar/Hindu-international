/* =====================================================================
   HINDU.INTERNATIONAL — MAJOR FESTIVAL RULES (Drik Panchang method)
   Works out the day and the muhurat of each major festival for any place.
   Every rule notes the Drik Panchang 2027 New Delhi value it was checked
   against. Needs engine.js and vrats.js.
   Each result: { key, date (yyyy-mm-dd), start (optional first day),
                  facts: [[label, Date|{start,end}|text, highlight?]], extra }
   ===================================================================== */
(function (root) {
  'use strict';
  var P = root.Panchang, V = root.PanchangVrats, A = root.Astronomy;
  var MIN = 60000, DAY = 86400000;

  function pad(n) { return ('0' + n).slice(-2); }
  function isoOf(o) { return o.y + '-' + pad(o.m) + '-' + pad(o.d); }
  function parts(iso) { var p = iso.split('-'); return { y: +p[0], m: +p[1], d: +p[2] }; }
  function addDays(iso, n) { var o = parts(iso), d = new Date(Date.UTC(o.y, o.m - 1, o.d + n)); return d.toISOString().slice(0, 10); }
  function within(t, s) { return t && t >= s.start && t < s.end; }
  function overlap(a, b) { return a.start < b.end && b.start < a.end; }
  function clip(a, b) { return { start: new Date(Math.max(a.start, b.start)), end: new Date(Math.min(a.end, b.end)) }; }
  function span(a, b) { return { start: a, end: b }; }

  function Ctx(place, fromIso, toIso) {
    this.place = place; this.cache = {};
    var f = parts(fromIso), t = parts(toIso);
    this.from = P.localMidnight(f.y, f.m, f.d, place.tz);
    this.to = P.localMidnight(t.y, t.m, t.d + 1, place.tz);
    this.T = P.segments('tithi', new Date(this.from - 3 * DAY), new Date(this.to.getTime() + 3 * DAY), function (i) { return i; });
    this.obs = new A.Observer(place.lat, place.lon, place.elev || 0);
  }
  Ctx.prototype.sun = function (iso) { return this.cache[iso] || (this.cache[iso] = V.sunOn(this.place, iso)); };
  Ctx.prototype.local = function (t) { return isoOf(P.localDate(t, this.place.tz)); };
  /* the Panchang day (sunrise to sunrise) holding instant t */
  Ctx.prototype.dayOf = function (t) { var d = this.local(t); return t < this.sun(d).rise ? addDays(d, -1) : d; };
  /* first day from the segment's start whose sunrise falls inside it (Udaya tithi); kshaya: the day it starts */
  Ctx.prototype.udaya = function (seg) {
    var d = this.dayOf(seg.start);
    for (var i = 0; i < 3; i++) { var x = addDays(d, i); if (within(this.sun(x).rise, seg)) return x; }
    return d;
  };
  /* first day whose window (from fn(sun)) overlaps the segment, by at least `min` ms when given */
  Ctx.prototype.vyapini = function (seg, fn, min) {
    var d = this.dayOf(seg.start);
    for (var i = -1; i < 3; i++) {
      var x = addDays(d, i), s = this.sun(x), w = s.len && fn(s, x);
      if (w && overlap(w, seg) && (!min || Math.min(w.end, seg.end) - Math.max(w.start, seg.start) >= min)) return x;
    }
    return null;
  };
  /* lunar month of an instant: Amanta = named from the Sun's sign at the new moon that opens it
     (Adhika when no Sankranti falls before the next new moon); Purnimanta (Krishna paksha) = the next one */
  function monthAt(t, krishna) {
    var nm = P.solveFor('tithi', 0, new Date(t - 32 * DAY));
    while (true) { var n2 = P.solveFor('tithi', 0, new Date(nm.getTime() + 2 * DAY)); if (n2 > t) break; nm = n2; }
    var nx = P.solveFor('tithi', 0, new Date(nm.getTime() + 2 * DAY));
    var r1 = Math.floor(P.sunSid(nm) / 30), r2 = Math.floor(P.sunSid(nx) / 30), idx = (r1 + 1) % 12, adhik = r1 === r2;
    if (krishna) { var nx2 = P.solveFor('tithi', 0, new Date(nx.getTime() + 2 * DAY)), r3 = Math.floor(P.sunSid(nx2) / 30); idx = (r2 + 1) % 12; adhik = r2 === r3; }
    return { index: idx, adhik: adhik };
  }
  /* the tithi segment of index idx whose (Amanta for Shukla, Purnimanta for Krishna) month is m */
  Ctx.prototype.find = function (idx, m) {
    var out = [];
    for (var i = 0; i < this.T.length; i++) {
      var s = this.T[i];
      if (s.index !== idx) continue;
      var mo = monthAt(new Date((s.start.getTime() + s.end.getTime()) / 2), idx >= 15);
      if (mo.index === m && !mo.adhik) out.push({ seg: s, next: this.T[i + 1], prev: this.T[i - 1] });
    }
    return out;
  };
  Ctx.prototype.moonrise = function (iso) {
    var o = parts(iso), mid = P.localMidnight(o.y, o.m, o.d, this.place.tz), next = P.localMidnight(o.y, o.m, o.d + 1, this.place.tz);
    var t = P.moonEvent(this.obs, +1, mid, 1); return t && t < next ? t : null;
  };
  Ctx.prototype.moonsetAfter = function (t) { return P.moonEvent(this.obs, -1, t, 1.2); };

  /* Ascendant (Lagna), sidereal, in degrees */
  function lagna(date, place) {
    var tt = A.MakeTime(date), shift = (tt.tt - tt.ut) * 86400000 / 2;   /* half the effective ΔT = the real ΔT */
    var gast = A.SiderealTime(new Date(date.getTime() + shift)), ramc = ((gast * 15 + place.lon) % 360 + 360) % 360 * Math.PI / 180;
    var eps = A.e_tilt(A.MakeTime(date)).tobl * Math.PI / 180, phi = place.lat * Math.PI / 180;
    var asc = Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) * 180 / Math.PI;
    return ((asc - P.ayanamsa(date)) % 360 + 360) % 360;
  }
  /* Vrishabha (Taurus) Lagna window that overlaps the given window */
  function vrishabha(win, place) {
    var t = win.start.getTime() - 4 * 3600000, end = win.end.getTime() + 4 * 3600000, st = null, best = null;
    for (; t <= end; t += MIN) {
      var inV = Math.floor(lagna(new Date(t), place) / 30) === 1;
      if (inV && st === null) st = t;
      if (!inV && st !== null) { var w = span(new Date(st), new Date(t)); if (overlap(w, win)) { best = w; break; } st = null; }
    }
    return best;
  }

  /* ---------------- The festivals ---------------- */
  var F = {};

  /* Holika Dahan & Holi — Phalguna Purnima in Pradosh; Bhadra (Vishti, the first half of Purnima) split in
     4 prahars of 7.5 of its 30 ghatis: Mukha = ghatis 22.5–27.5, Punchha = 19.5–22.5 (Drik 2027: Dahan
     06:33–08:55 PM 21 Mar, Punchha 01:26–02:31 AM, Mukha 02:31–04:20 AM, after-Bhadra 05:14–06:23 AM) */
  F.holi = function (c) {
    return c.find(14, 11).map(function (x) {
      var p = x.seg, day = c.vyapini(p, function (s) { return s.pradosh; }) || c.udaya(p), s = c.sun(day);
      var bh = span(p.start, P.solveFor('karana', 29, p.start)), g = (bh.end - bh.start) / 30;
      var pr = clip(s.pradosh, p), facts = [];
      // Bhadra over within Pradosh → whole Pradosh; over before Hindu midnight → from its end to midnight;
      // still running at midnight → Pradosh (Bhadra Punchha / after-Bhadra shown as alternatives)
      var midnight = new Date((s.set.getTime() + s.next.getTime()) / 2);
      var free = bh.end > pr.end && bh.end < midnight ? span(bh.end, midnight) : pr;
      facts.push(['Holika Dahan Muhurat', free, 1]);
      if (bh.end > pr.end) {
        facts.push(['Bhadra Punchha', span(new Date(bh.start.getTime() + 19.5 * g), new Date(bh.start.getTime() + 22.5 * g))]);
        facts.push(['Bhadra Mukha (avoid)', span(new Date(bh.start.getTime() + 22.5 * g), new Date(bh.start.getTime() + 27.5 * g))]);
        var nx = c.sun(addDays(day, 1));
        if (bh.end >= midnight && bh.end < nx.rise) facts.push(['After Bhadra (alternate)', span(bh.end, new Date(Math.min(nx.rise, p.end)))]);
      }
      facts.push(['Rangwali Holi', 'date:' + addDays(day, 1)]);
      facts.push(['Purnima Begins', p.start], ['Purnima Ends', p.end]);
      return { key: 'holi', date: addDays(day, 1), start: day, facts: facts };
    });
  };

  /* Hindu New Year (Gudi Padwa / Ugadi) — Chaitra Shukla Pratipada at sunrise; Chaitra Navratri
     Ghatasthapana: first third of the day while Pratipada lasts, avoiding Chitra nakshatra and
     Vaidhriti yoga (Drik 2027: 7 Apr, 06:05–07:26 AM) */
  function ghatasthapana(c, p, day) {
    var s = c.sun(day), w = clip(span(s.rise, new Date(s.rise.getTime() + s.len / 3)), p);
    var nk = P.segments('nakshatra', w.start, w.end, function (i) { return i; }), yg = P.segments('yoga', w.start, w.end, function (i) { return i; });
    nk.concat(yg).forEach(function (q) {
      var bad = (nk.indexOf(q) >= 0 && q.index === 13) || (yg.indexOf(q) >= 0 && q.index === 26);
      if (bad && q.start > w.start && q.start < w.end) w.end = q.start;
      if (bad && q.start <= w.start && q.end > w.start && q.end < w.end) w.start = q.end;
    });
    return w;
  }
  F.newyear = function (c) {
    return c.find(0, 0).map(function (x) {
      var p = x.seg, day = c.udaya(p), s = P.day.apply(null, [parts(day).y, parts(day).m, parts(day).d, c.place]);
      return { key: 'newyear', date: day, facts: [['Ghatasthapana Muhurat (Chaitra Navratri)', ghatasthapana(c, p, day), 1],
        ['Pratipada Begins', p.start], ['Pratipada Ends', p.end], ['Vikram Samvat', 'text:' + s.vikram.year + ' ' + s.vikram.name]] };
    });
  };

  /* Ram Navami — Chaitra Shukla Navami at Madhyahna; the full Madhyahna (3rd fifth of the day)
     (Drik 2027: 15 Apr, 11:04 AM – 01:38 PM, Madhyahna moment 12:21 PM) */
  F.ramnavami = function (c) {
    return c.find(8, 0).map(function (x) {
      var p = x.seg, day = c.vyapini(p, function (s) { return span(s.part(2), s.part(3)); }) || c.udaya(p), s = c.sun(day);
      return { key: 'ramnavami', date: day, facts: [['Madhyahna Puja Muhurat', span(s.part(2), s.part(3)), 1],
        ['Madhyahna Moment', s.part(2.5)], ['Navami Begins', p.start], ['Navami Ends', p.end]] };
    });
  };

  function udayaFest(key, idx, m, label, extra) {
    return function (c) {
      return c.find(idx, m).map(function (x) {
        var p = x.seg, day = c.udaya(p), f = [[label + ' Begins', p.start], [label + ' Ends', p.end]];
        if (extra) f = extra(c, p, day).concat(f);
        return { key: key, date: day, facts: f };
      });
    };
  }
  F.hanuman = udayaFest('hanuman', 14, 0, 'Purnima');                        /* Drik 2027: 20 Apr */
  F.buddha = udayaFest('buddha', 14, 1, 'Purnima');                          /* Drik 2027: 20 May */
  F.vatsavitri = udayaFest('vatsavitri', 29, 2, 'Amavasya');                 /* Drik 2027: 4 Jun (Jyeshtha Amavasya) */
  F.rathyatra = udayaFest('rathyatra', 1, 3, 'Dwitiya');                     /* Drik 2027: 5 Jul */
  F.gurupurnima = udayaFest('gurupurnima', 14, 3, 'Purnima');               /* Drik 2027: 18 Jul */
  F.hariyali = udayaFest('hariyali', 2, 4, 'Tritiya');                       /* Drik 2027: 4 Aug (Tritiya kshaya: the day it begins) */
  F.gangadussehra = udayaFest('gangadussehra', 9, 2, 'Dashami', function (c, p, day) {   /* Drik 2027: 13 Jun */
    var s = c.sun(day), n = P.segments('nakshatra', s.rise, s.next, function (i) { return i; }).filter(function (q) { return q.index === 12; })[0];
    return n ? [['Hasta Nakshatra', span(n.start, n.end)]] : [];
  });
  /* Akshaya Tritiya — Vaishakha Shukla Tritiya at sunrise; puja from sunrise in the forenoon while Tritiya lasts
     (Drik 2027: 9 May, 05:35–09:03 AM) */
  F.akshaya = function (c) {
    return c.find(2, 1).map(function (x) {
      var p = x.seg, day = c.udaya(p), s = c.sun(day);
      return { key: 'akshaya', date: day, facts: [['Akshaya Tritiya Puja Muhurat', clip(span(s.rise, s.part(2.5)), p), 1],
        ['Tritiya Begins', p.start], ['Tritiya Ends', p.end]] };
    });
  };
  /* Nag Panchami — Shravana Shukla Panchami; puja in Pratahkal (first fifth of the day) (Drik 2027: 6 Aug, 05:45–08:26 AM) */
  F.nagpanchami = function (c) {
    return c.find(4, 4).map(function (x) {
      var p = x.seg, day = c.udaya(p), s = c.sun(day);
      return { key: 'nagpanchami', date: day, facts: [['Nag Panchami Puja Muhurat', clip(span(s.rise, s.part(1)), p), 1],
        ['Panchami Begins', p.start], ['Panchami Ends', p.end]] };
    });
  };
  /* Raksha Bandhan — Shravana Purnima without Bhadra (Vishti = first half of Purnima): from sunrise (or the end
     of Bhadra) until Purnima or Pradosh ends, on the first day that leaves such a window; Aparahna and Pradosh
     inside it are shown too (Drik 2027: Delhi 17 Aug 05:51 AM – 12:58 PM, London 16 Aug 07:13 – 10:15 PM) */
  F.rakhi = function (c) {
    return c.find(14, 4).map(function (x) {
      var p = x.seg, bhEnd = P.solveFor('karana', 29, p.start), d1 = c.dayOf(p.start), day, s, win;
      for (var i = 0; i < 2; i++) {
        day = addDays(d1, i); s = c.sun(day);
        win = span(new Date(Math.max(s.rise, bhEnd, p.start)), new Date(Math.min(p.end, s.pradosh.end)));
        if (win.end > win.start) break;
      }
      if (win.end <= win.start) win = span(s.rise, s.part(1));
      var facts = [['Rakhi Muhurat', win, 1]];
      [['Aparahna Muhurat', span(s.part(3), s.part(4))], ['Pradosh Muhurat', span(s.set, s.pradosh.end)]].forEach(function (m) {
        var w = clip(m[1], win);
        // Drik lists Pradosh separately only alongside Aparahna (a window that spans the afternoon)
        if (w.end > w.start && (w.start > win.start || w.end < win.end) && (m[0] !== 'Pradosh Muhurat' || facts.length > 1)) facts.push([m[0], w]);
      });
      if (bhEnd > s.rise) facts.push(['Bhadra Ends', bhEnd]);
      facts.push(['Purnima Begins', p.start], ['Purnima Ends', p.end]);
      return { key: 'rakhi', date: day, facts: facts };
    });
  };
  /* Krishna Janmashtami (Smarta) — Bhadrapada Krishna Ashtami: the night with Ashtami and Rohini together at
     Nishita; else the day Ashtami is at sunrise and Rohini at its Nishita; else Ashtami at Nishita; else Udaya.
     Parana per Dharma Shastra after both Ashtami and Rohini end (after sunrise), modern after Nishita.
     (Drik 2027: 25 Aug, Nishita 12:01–12:45 AM, Parana after 11:42 AM 26 Aug) */
  F.janmashtami = function (c) {
    return c.find(22, 5).map(function (x) {
      var p = x.seg, d0 = c.dayOf(p.start), days = [addDays(d0, -1), d0, addDays(d0, 1)];
      var rohini = P.segments('nakshatra', new Date(p.start - 2 * DAY), new Date(p.end.getTime() + 2 * DAY), function (i) { return i; }).filter(function (q) { return q.index === 3; });
      function rAt(t) { return rohini.some(function (r) { return within(t, r); }); }
      function mid(d) { var n = c.sun(d).nishita; return new Date((n.start.getTime() + n.end.getTime()) / 2); }
      var day = null;
      days.forEach(function (d) { if (!day && within(mid(d), p) && rAt(mid(d))) day = d; });
      days.forEach(function (d) { if (!day && within(c.sun(d).rise, p) && rAt(mid(d))) day = d; });
      days.forEach(function (d) { if (!day && within(mid(d), p)) day = d; });
      if (!day) day = c.udaya(p);
      var s = c.sun(day), r = rohini.filter(function (q) { return q.end > c.sun(day).rise; })[0];
      var both = new Date(Math.max(p.end, r ? r.end : 0)), nx = c.sun(addDays(day, 1));
      return { key: 'janmashtami', date: day, facts: [['Nishita Puja', s.nishita, 1], ['Midnight Moment', new Date((s.set.getTime() + s.next.getTime()) / 2)],
        ['Parana (Dharma Shastra)', 'after:' + new Date(Math.max(both, nx.rise)).toISOString()], ['Parana (modern tradition)', 'after:' + s.nishita.end.toISOString()],
        ['Ashtami', span(p.start, p.end)], ['Rohini Nakshatra', r ? span(r.start, r.end) : '—']] };
    });
  };
  /* Ganesh Chaturthi — Bhadrapada Shukla Chaturthi at Madhyahna; puja in Madhyahna while Chaturthi lasts;
     moon not to be seen while it is up during Chaturthi (Drik 2027: 4 Sep, 11:04 AM – 12:25 PM;
     avoid 02:18–08:06 PM 3 Sep and 09:45 AM – 08:43 PM) */
  F.ganesh = function (c) {
    return c.find(3, 5).map(function (x) {
      var p = x.seg, day = c.vyapini(p, function (s) { return span(s.part(2), s.part(3)); }) || c.udaya(p), s = c.sun(day);
      var facts = [['Madhyahna Ganesha Puja', clip(span(s.part(2), s.part(3)), p), 1]];
      [addDays(day, -1), day].forEach(function (d) {
        var mr = c.moonrise(d); if (!mr) return;
        var ms = c.moonsetAfter(mr); if (!ms) return;
        var up = span(mr, ms);
        if (overlap(up, p)) facts.push(['Avoid seeing the Moon', span(new Date(Math.max(mr, p.start)), ms)]);
      });
      var anant = c.find(13, 5)[0];
      facts.push(['Chaturthi Begins', p.start], ['Chaturthi Ends', p.end]);
      if (anant) facts.push(['Ganesh Visarjan (Anant Chaturdashi)', 'date:' + c.udaya(anant.seg)]);
      return { key: 'ganesh', date: day, facts: facts };
    });
  };
  /* Onam — Thiruvonam (Shravana nakshatra) in Chingam (Sun in Simha): the day it is at sunrise and lasts at
     least 6 ghatis after sunrise, else the day before (Drik 2027: 12 Sep) */
  F.onam = function (c) {
    var out = [], N = P.segments('nakshatra', c.from, c.to, function (i) { return i; });
    N.forEach(function (n) {
      if (n.index !== 21) return;
      var mid = new Date((n.start.getTime() + n.end.getTime()) / 2);
      if (Math.floor(P.sunSid(mid) / 30) !== 4) return;
      var d = c.dayOf(n.start), day = null;
      /* the day Thiruvonam holds midday (Drik 2027: 12 Sep in Delhi, New York, London and Sydney, where it
         begins at 07:28 AM on the 12th and ends 10:34 AM on the 13th) */
      for (var j = 0; j < 3; j++) { var y = addDays(d, j), sy = c.sun(y); if (sy.len && within(new Date(sy.rise.getTime() + sy.len / 2), n)) { day = y; break; } }
      for (var i = 0; !day && i < 3; i++) { var x = addDays(d, i), s = c.sun(x); if (within(s.rise, n) && n.end - s.rise >= 6 * s.ghati) { day = x; break; } }
      if (!day) day = c.dayOf(n.start) < c.local(n.start) ? c.local(n.start) : c.dayOf(n.start);
      out.push({ key: 'onam', date: day, facts: [['Thiruvonam Nakshatra', span(n.start, n.end), 1]] });
    });
    return out;
  };
  /* Sharad Navratri / Durga Puja / Dussehra — Ashwina Shukla Pratipada: Ghatasthapana (Drik 2027: 30 Sep,
     08:05–10:12 AM, Abhijit 11:47 AM–12:35 PM); Durga Ashtami (first sunrise in Ashtami, 7 Oct);
     Sandhi Puja = last 24 min of Ashtami + first 24 of Navami (06:03–06:51 AM 8 Oct); Vijayadashami =
     Dashami in Aparahna (9 Oct), Vijay Muhurat = 11th muhurta (02:05–02:52 PM); Bengal Bijoya Dashami =
     Dashami at sunrise (10 Oct, Aparahna 01:18–03:38 PM); Bengal Shashthi = two days before Durga Ashtami */
  F.navratri = function (c) {
    return c.find(0, 6).map(function (x) {
      var p = x.seg, day = c.udaya(p);
      var sd = c.sun(day), ab = span(new Date(sd.rise.getTime() + sd.len * 7 / 15), new Date(sd.rise.getTime() + sd.len * 8 / 15));
      var ash = c.find(7, 6)[0], nav = c.find(8, 6)[0], das = c.find(9, 6)[0];
      var facts = [['Ghatasthapana Muhurat', ghatasthapana(c, p, day), 1], ['Ghatasthapana Abhijit Muhurat', ab]];
      var out = { key: 'navratri', date: day, facts: facts, extra: {} };
      if (ash) {
        var ad = c.udaya(ash.seg);
        facts.push(['Durga Ashtami', 'date:' + ad]);
        facts.push(['Sandhi Puja', span(new Date(ash.seg.end - 24 * MIN), new Date(ash.seg.end.getTime() + 24 * MIN))]);
        facts.push(['Maha Navami', 'date:' + addDays(ad, 1)]);
        out.extra.shashthi = addDays(ad, 2 * -1);
      }
      if (das) {
        var vd = c.vyapini(das.seg, function (s) { return span(s.part(3), s.part(4)); }) || c.udaya(das.seg), sv = c.sun(vd);
        facts.push(['Vijayadashami / Dussehra', 'date:' + vd], ['Vijay Muhurat', span(new Date(sv.rise.getTime() + sv.len * 10 / 15), new Date(sv.rise.getTime() + sv.len * 11 / 15))]);
        var bd = c.udaya(das.seg), sb = c.sun(bd);
        if (bd !== vd) facts.push(['Bijoya Dashami (Bengal)', 'date:' + bd]);
        out.extra.dussehra = vd; out.extra.bijoya = bd; out.extra.bijoyaAparahna = span(sb.part(3), sb.part(4));
        out.extra.vijay = facts[facts.length - (bd !== vd ? 2 : 1)][1];
      }
      return out;
    });
  };
  F.dussehra = function (c) {
    return F.navratri(c).filter(function (n) { return n.extra.dussehra; }).map(function (n) {
      var das = c.find(9, 6)[0];
      var f = [['Vijay Muhurat', n.extra.vijay, 1]];
      var sv = c.sun(n.extra.dussehra); f.push(['Aparahna Puja', span(sv.part(3), sv.part(4))]);
      if (n.extra.bijoya !== n.extra.dussehra) f.push(['Bijoya Dashami (Bengal)', 'date:' + n.extra.bijoya], ['Bengal Aparahna Puja', n.extra.bijoyaAparahna]);
      if (das) f.push(['Dashami Begins', das.seg.start], ['Dashami Ends', das.seg.end]);
      return { key: 'dussehra', date: n.extra.dussehra, facts: f };
    });
  };
  /* Sharad Purnima / Kojagara — Ashwina Purnima prevailing at Nishita (Drik 2027: 14 Oct, Nishita 11:42 PM–12:32 AM, moonrise 05:01 PM) */
  F.sharad = function (c) {
    return c.find(14, 6).map(function (x) {
      var p = x.seg, day = c.vyapini(p, function (s) { return s.nishita; }) || c.udaya(p), s = c.sun(day);
      return { key: 'sharad', date: day, facts: [['Moonrise', c.moonrise(day), 1], ['Kojagara Puja (Nishita)', s.nishita], ['Purnima Begins', p.start], ['Purnima Ends', p.end]] };
    });
  };
  /* Karwa Chauth — Kartika Krishna Chaturthi at moonrise; puja in the first half of Pradosh (night/10),
     fast from sunrise to moonrise (Drik 2027: 18 Oct, puja 05:49–07:04 PM, moonrise 07:35 PM) */
  F.karwa = function (c) {
    return c.find(18, 7).map(function (x) {
      var p = x.seg, d = c.dayOf(p.start), day = null, mr = null;
      for (var i = 0; i < 3; i++) { var dd = addDays(d, i), m = c.moonrise(dd); if (within(m, p)) { day = dd; mr = m; break; } }
      if (!day) { day = c.udaya(p); mr = c.moonrise(day); }
      var s = c.sun(day);
      return { key: 'karwa', date: day, facts: [['Karwa Chauth Puja Muhurat', span(s.set, new Date(s.set.getTime() + s.night / 10)), 1],
        ['Moonrise', mr], ['Fasting Time', mr ? span(s.rise, mr) : '—'], ['Chaturthi Begins', p.start], ['Chaturthi Ends', p.end]] };
    });
  };
  /* Dhanteras, Diwali — Pradosh with the tithi, inside the Vrishabha (fixed) Lagna
     (Drik 2027: Dhanteras 27 Oct 06:42–08:14 PM; Diwali Lakshmi Puja 29 Oct 06:34–07:05 PM) */
  function pradoshFest(key, idx, m, label, tname) {
    return function (c) {
      return c.find(idx, m).map(function (x) {
        /* a tithi that only touches Pradosh (less than a ghati) does not count (Drik London 2027: Dhanteras 27 Oct) */
        var inPradosh = function (s) { return s.pradosh; };
        var p = x.seg, day = c.vyapini(p, inPradosh, 24 * MIN) || c.vyapini(p, inPradosh) || c.udaya(p), s = c.sun(day);
        var pr = s.pradosh, vr = vrishabha(pr, c.place), mu = vr ? clip(clip(pr, vr), p) : clip(pr, p);
        if (mu.end <= mu.start) mu = clip(pr, p);
        return { key: key, date: day, facts: [[label, mu, 1], ['Pradosh Kaal', pr], ['Vrishabha Kaal', vr || '—'], [tname + ' Begins', p.start], [tname + ' Ends', p.end]] };
      });
    };
  }
  F.dhanteras = pradoshFest('dhanteras', 27, 7, 'Dhanteras Puja Muhurat', 'Trayodashi');
  F.diwali = function (c) {
    var res = pradoshFest('diwali', 29, 7, 'Lakshmi Puja Muhurat', 'Amavasya')(c);
    res.forEach(function (r) {
      var am = c.find(29, 7)[0];
      /* Kali Puja (Bengal): Amavasya at Nishita (Drik 2027: 28 Oct, 11:39 PM–12:31 AM) */
      if (am) { var kd = c.vyapini(am.seg, function (s) { return s.nishita; }); if (kd) r.facts.push(['Kali Puja (Nishita)', 'datewin:' + kd + '|' + c.sun(kd).nishita.start.toISOString() + '|' + c.sun(kd).nishita.end.toISOString()]); }
      /* Narak Chaturdashi Abhyang Snan: moonrise to sunrise while Chaturdashi lasts (Drik 2027: 28 Oct, 05:06–06:30 AM) */
      var ch = c.find(28, 7)[0];
      if (ch) {
        for (var i = 0; i < 3; i++) {
          var dd = addDays(c.dayOf(ch.seg.start), i), s = c.sun(dd), mr = P.moonEvent(c.obs, +1, new Date(s.rise - 3 * 3600000), 0.2);
          if (mr && mr < s.rise && within(mr, ch.seg)) { r.facts.push(['Abhyang Snan (Narak Chaturdashi)', 'datewin:' + dd + '|' + mr.toISOString() + '|' + s.rise.toISOString()]); r.narak = dd; break; }
        }
      }
    });
    return res;
  };
  /* Govardhan Puja — Kartika Shukla Pratipada: Pratahkal and Sayankal muhurat (Drik 2027: 30 Oct, 06:31–08:45 AM and 03:25–05:38 PM) */
  F.govardhan = function (c) {
    return c.find(0, 7).map(function (x) {
      /* the day Pratipada holds the evening (Sayankal); the morning muhurat only when Pratipada holds it too
         (Drik 2027: Delhi 30 Oct both; New York and London 29 Oct, Sayankal only) */
      var sayan = function (s) { return span(s.part(4), s.set); };
      var p = x.seg, day = c.vyapini(p, sayan, 24 * MIN) || c.udaya(p), s = c.sun(day), facts = [];
      var prat = span(s.rise, s.part(1));
      if (within(prat.start, p) && prat.end <= p.end) facts.push(['Pratahkal Muhurat', prat, 1]);
      facts.push(['Sayankal Muhurat', sayan(s), facts.length ? 0 : 1], ['Pratipada Begins', p.start], ['Pratipada Ends', p.end]);
      return { key: 'govardhan', date: day, facts: facts };
    });
  };
  /* Bhai Dooj — Kartika Shukla Dwitiya in Aparahna (Drik 2027: 31 Oct, 01:11–03:24 PM) */
  F.bhaidooj = function (c) {
    return c.find(1, 7).map(function (x) {
      var p = x.seg, day = c.vyapini(p, function (s) { return span(s.part(3), s.part(4)); }) || c.udaya(p), s = c.sun(day);
      return { key: 'bhaidooj', date: day, facts: [['Bhai Dooj Tilak (Aparahna)', span(s.part(3), s.part(4)), 1], ['Dwitiya Begins', p.start], ['Dwitiya Ends', p.end]] };
    });
  };
  /* Chhath — Kartika Shukla Shashthi with the evening arghya; Nahay Khay two days before, Kharna one day
     before, Usha Arghya next sunrise (Drik 2027: 4 Nov, sunset 05:34 PM) */
  F.chhath = function (c) {
    return c.find(5, 7).map(function (x) {
      /* the day Shashthi is at sunrise (Drik 2027: 4 Nov in Delhi, New York, London and Sydney) */
      var p = x.seg, day = c.udaya(p), s = c.sun(day), nx = c.sun(addDays(day, 1));
      return { key: 'chhath', date: day, start: addDays(day, -2), facts: [['Sandhya Arghya (sunset)', s.set, 1], ['Usha Arghya (sunrise, next day)', 'datewin:' + addDays(day, 1) + '|' + nx.rise.toISOString() + '|'],
        ['Nahay Khay', 'date:' + addDays(day, -2)], ['Kharna', 'date:' + addDays(day, -1)], ['Shashthi Begins', p.start], ['Shashthi Ends', p.end]] };
    });
  };
  /* Dev Deepawali — Kartika Purnima in Pradosh; Kartika Purnima snan on the Udaya day (Drik 2027: Purnima 14 Nov) */
  F.devdeepawali = function (c) {
    return c.find(14, 7).map(function (x) {
      var p = x.seg, day = c.vyapini(p, function (s) { return s.pradosh; }) || c.udaya(p), s = c.sun(day);
      return { key: 'devdeepawali', date: day, facts: [['Dev Deepawali Pradosh Muhurat', clip(s.pradosh, p), 1], ['Kartika Purnima Snan', 'date:' + c.udaya(p)], ['Purnima Begins', p.start], ['Purnima Ends', p.end]] };
    });
  };
  /* Solar New Year (Mesha Sankranti): Baisakhi and Puthandu on the Sankranti day (if before sunset),
     Vishu on the next day if the moment is after Madhyahna, Pohela Boishakh on the next day
     (Drik 2027: moment 03:33 PM 14 Apr; Baisakhi & Puthandu 14 Apr, Vishu & Pohela Boishakh 15 Apr) */
  F.baisakhi = function (c) {
    var out = [], t = c.from;
    for (var n = 0; n < 2; n++) {
      var mo = P.solveFor('sunRashi', 0, t); if (mo > c.to) break;
      var d = c.local(mo), s = c.sun(d);
      var tamil = mo < s.set ? d : addDays(d, 1), vishu = mo < s.part(3) ? d : addDays(d, 1), bengal = addDays(d, 1);
      out.push({ key: 'baisakhi', date: tamil, facts: [['Mesha Sankranti Moment', mo, 1], ['Baisakhi (Punjab)', 'date:' + tamil], ['Puthandu (Tamil Nadu)', 'date:' + tamil],
        ['Vishu (Kerala)', 'date:' + vishu], ['Pohela Boishakh (Bengal)', 'date:' + bengal], ['Bohag Bihu (Assam)', 'date:' + bengal]] });
      t = new Date(mo.getTime() + 40 * DAY);
    }
    return out;
  };

  var ORDER = ['newyear', 'holi', 'ramnavami', 'hanuman', 'baisakhi', 'akshaya', 'buddha', 'vatsavitri', 'gangadussehra', 'rathyatra', 'gurupurnima',
    'hariyali', 'nagpanchami', 'rakhi', 'janmashtami', 'ganesh', 'onam', 'navratri', 'dussehra', 'sharad', 'karwa', 'dhanteras', 'diwali', 'govardhan', 'bhaidooj', 'chhath', 'devdeepawali'];

  function list(place, fromIso, toIso) {
    var c = new Ctx(place, fromIso, toIso), out = {};
    ORDER.forEach(function (k) {
      try { out[k] = F[k](c).filter(function (r) { return r.date >= fromIso && r.date <= toIso; }); }
      catch (e) { out[k] = []; if (root.console) console.warn('festival rule failed', k, e); }
    });
    return out;
  }
  root.PanchangFestivals = { list: list, lagna: lagna };
})(typeof window !== 'undefined' ? window : globalThis);
