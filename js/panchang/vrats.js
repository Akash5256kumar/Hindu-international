/* =====================================================================
   HINDU.INTERNATIONAL — VRAT RULES (Drik Panchang method)
   Works out, for any place, the days and timings of the monthly vrats:
   Ekadashi (Smarta, Gauna, Vaishnava, Parana), Pradosh, Sankashti
   Chaturthi, Masik Shivaratri, Purnima, Amavasya and the 12 Sankrantis.
   Every rule here was checked against Drik Panchang's published 2027
   lists for New Delhi (see the notes on each rule).
   Needs js/panchang/engine.js (window.Panchang).
   ===================================================================== */
(function (root) {
  'use strict';
  var P = root.Panchang;
  var MIN = 60000, HOUR = 3600000, DAY = 86400000;

  /* ---------- Names ---------- */
  var MASA = ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwina', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna'];
  /* Ekadashi names by Purnimanta month (index as MASA) — [Krishna, Shukla] */
  var EKADASHI = [
    ['Papamochani', 'Kamada'], ['Varuthini', 'Mohini'], ['Apara', 'Nirjala'], ['Yogini', 'Devshayani'],
    ['Kamika', 'Shravana Putrada'], ['Aja', 'Parsva'], ['Indira', 'Papankusha'], ['Rama', 'Devutthana'],
    ['Utpanna', 'Mokshada'], ['Saphala', 'Pausha Putrada'], ['Shattila', 'Jaya'], ['Vijaya', 'Amalaki']
  ];
  var ADHIK_EKADASHI = ['Parama', 'Padmini'];
  /* Sankashti Chaturthi: the form of Ganesha worshipped, by Purnimanta month */
  var SANKASHTI = ['Bhalachandra', 'Vikata', 'Ekadanta', 'Krishnapingala', 'Gajanana', 'Heramba', 'Vighnaraja', 'Vakratunda',
    'Ganadhipa', 'Akhuratha', 'Lambodara', 'Dwijapriya'];
  var PRADOSH_DAY = ['Ravi', 'Soma', 'Bhauma', 'Budha', 'Guru', 'Shukra', 'Shani'];
  var RASHI = ['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrishchika', 'Dhanu', 'Makar', 'Kumbha', 'Meena'];

  /* ---------- Day helpers (cached per place) ---------- */
  function Ctx(place) {
    this.place = place;
    this.obs = new root.Astronomy.Observer(place.lat, place.lon, place.elev || 0);
    this.cache = {};
  }
  function addDays(o, n) { var d = new Date(Date.UTC(o.y, o.m - 1, o.d + n)); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; }
  function key(o) { return o.y + '-' + ('0' + o.m).slice(-2) + '-' + ('0' + o.d).slice(-2); }
  Ctx.prototype.sun = function (o) {
    var k = key(o);
    if (this.cache[k]) return this.cache[k];
    var A = root.Astronomy, mid = P.localMidnight(o.y, o.m, o.d, this.place.tz);
    var rise = P.sunEvent(this.obs, +1, mid, 1);
    var set = rise && P.sunEvent(this.obs, -1, rise, 1);
    var next = rise && P.sunEvent(this.obs, +1, new Date(rise.getTime() + HOUR), 2);
    var r = { day: o, rise: rise, set: set, next: next, mid: mid };
    if (rise && set && next) {
      r.len = set - rise; r.night = next - set;
      r.part = function (i) { return new Date(rise.getTime() + r.len * i / 5); };      /* the five parts of daytime */
      r.ghati = r.len / 30;                                                          /* one day-ghati */
      r.pradosh = { start: set, end: new Date(set.getTime() + r.night / 5) };
      r.nishita = { start: new Date(set.getTime() + r.night * 7 / 15), end: new Date(set.getTime() + r.night * 8 / 15) };
      r.arunodaya = new Date(rise.getTime() - 96 * MIN);
    }
    return (this.cache[k] = r);
  };
  Ctx.prototype.moonrise = function (o) {
    var mid = P.localMidnight(o.y, o.m, o.d, this.place.tz), next = P.localMidnight(o.y, o.m, o.d + 1, this.place.tz);
    var t = P.moonEvent(this.obs, +1, mid, 1);
    return t && t < next ? t : null;
  };
  /* The Panchang day (sunrise to sunrise) that contains instant t */
  Ctx.prototype.dayOf = function (t) {
    var o = P.localDate(t, this.place.tz), s = this.sun(o);
    return s.rise && t < s.rise ? addDays(o, -1) : o;
  };
  function within(t, seg) { return t && t >= seg.start && t < seg.end; }
  function overlap(a, b) { return a.start < b.end && b.start < a.end; }
  function clip(a, b) { return { start: new Date(Math.max(a.start, b.start)), end: new Date(Math.min(a.end, b.end)) }; }

  /* All tithis from "from" to "to" */
  function tithis(from, to) {
    var out = P.segments('tithi', from, to, function (i) { return i; });
    return out;
  }
  function monthOf(ctx, o) {
    var d = P.day(o.y, o.m, o.d, ctx.place);
    return { amanta: d.amanta, purnimanta: d.purnimanta, weekday: d.weekday, dayIndex: new Date(Date.UTC(o.y, o.m - 1, o.d)).getUTCDay() };
  }

  /* ---------- Ekadashi ----------
     Smarta day: the day Ekadashi is at sunrise (the second one if it covers two sunrises); if Dwadashi is already over by the next sunrise,
     the fast moves one day earlier (and that later day becomes "Gauna"). Kshaya Ekadashi (no sunrise
     inside it): the day it begins, Gauna next day. Vaishnava day: the first day Ekadashi covers
     Arunodaya (96 min before sunrise), else the day after the Smarta day.
     Parana: next day, after Hari Vasara (first quarter of Dwadashi), in Pratahkal (first fifth of the day);
     if Hari Vasara runs past Pratahkal, after Madhyahna (in Aparahna); never after Dwadashi ends,
     unless Dwadashi ended before sunrise (then Pratahkal). Matched with Drik 2026–27, New Delhi. */
  function ekadashi(ctx, E, Dw) {
    var d0 = ctx.dayOf(E.start), d1 = null;
    for (var i = 0; i < 3; i++) { var o = addDays(d0, i), s = ctx.sun(o); if (within(s.rise, E)) { d1 = o; break; } }
    var smarta, gauna = null;
    if (!d1) { smarta = d0; gauna = addDays(d0, 1); }
    else {
      var nextRise = ctx.sun(addDays(d1, 1)).rise;
      if (!within(nextRise, Dw) && E.start < ctx.sun(d1).rise && !within(ctx.sun(addDays(d1, -1)).rise, E) && Dw.end <= nextRise) {
        smarta = addDays(d1, -1); gauna = d1;
      } else {
        /* Ekadashi at two sunrises (vriddhi): Smartas fast on the second day (Drik: Vijaya Ekadashi, 4 Mar 2027) */
        smarta = within(nextRise, E) ? addDays(d1, 1) : d1;
      }
    }
    var vaishnava = null;
    /* the last day with Ekadashi at both Arunodaya and sunrise (Drik: Vijaya Ekadashi, 4 Mar 2027), else the first day
       with Ekadashi at Arunodaya (Drik: Kuala Lumpur 9 Dec 2027) */
    var firstA = null;
    for (var j = -1; j < 3; j++) {
      var oo = addDays(d0, j), ss = ctx.sun(oo);
      if (!ss.arunodaya || !within(ss.arunodaya, E)) continue;
      if (!firstA) firstA = oo;
      if (within(ss.rise, E)) vaishnava = oo;
    }
    if (!vaishnava) vaishnava = firstA;
    if (!vaishnava) vaishnava = addDays(smarta, 1);
    /* Dwadashi at two sunrises (Vanjuli Mahadwadashi): Vaishnavas fast on the first of them (Drik: Kolkata 13 Aug 2027) */
    var dw1 = addDays(smarta, 1);
    if (within(ctx.sun(dw1).rise, Dw) && within(ctx.sun(addDays(dw1, 1)).rise, Dw)) vaishnava = dw1;
    return { smarta: smarta, gauna: gauna, vaishnava: key(vaishnava) !== key(smarta) ? vaishnava : null };
  }
  function parana(ctx, fastDay, Dw) {
    var pd = addDays(fastDay, 1), s = ctx.sun(pd);
    if (!s.len) return null;
    var hv = new Date(Dw.start.getTime() + (Dw.end - Dw.start) / 4);
    if (Dw.end <= s.rise) return { day: pd, start: s.rise, end: s.part(1), dwadashiOver: true };
    var start = new Date(Math.max(s.rise, hv)), win;
    if (start < s.part(1)) win = { start: start, end: s.part(1) };
    else win = { start: new Date(Math.max(hv, s.part(3))), end: s.part(4) };
    if (Dw.end < win.end) win.end = Dw.end;
    if (win.end <= win.start) win = { start: start, end: Dw.end };
    return { day: pd, start: win.start, end: win.end, hariVasara: hv > s.rise ? hv : null, dwadashiEnd: P.localDate(Dw.end, ctx.place.tz).d === P.localDate(s.rise, ctx.place.tz).d ? Dw.end : null };
  }

  /* ---------- Sankranti Punya Kaal ----------
     Ghatis are day-ghatis (daylength / 30). Day-time Sankranti: Mesha/Tula ±10 ghatis (Maha ±5);
     Vrishabha/Simha/Vrishchika/Kumbha 16 before (Maha 5 before); Mithuna/Kanya/Dhanu/Meena 16 after
     (Maha 5 after); Karka 30 before; Makar 40 after; all inside sunrise–sunset.
     After midnight (before sunrise): next morning, sunrise + 15 ghatis (Maha + 5).
     Makar after sunset: whole next day (Maha first 5 ghatis). Matched with all 12 Drik pages for 2027. */
  var SANK_RULE = { 0: [10, 10], 6: [10, 10], 1: [16, 0], 4: [16, 0], 7: [16, 0], 10: [16, 0], 2: [0, 16], 5: [0, 16], 8: [0, 16], 11: [0, 16], 3: [30, 0], 9: [0, 40] };
  function sankranti(ctx, r, moment) {
    var o = P.localDate(moment, ctx.place.tz), s = ctx.sun(o), obs = o, punya, maha;
    if (!s.len) return { day: o, moment: moment, rashi: r };
    var rule = SANK_RULE[r];
    if (moment >= s.rise && moment < s.set) {
      var g = s.ghati;
      punya = clip({ start: new Date(moment - rule[0] * g), end: new Date(moment.getTime() + rule[1] * g) }, { start: s.rise, end: s.set });
      maha = clip({ start: new Date(moment - (rule[0] ? 5 : 0) * g), end: new Date(moment.getTime() + (rule[1] ? 5 : 0) * g) }, { start: s.rise, end: s.set });
    } else {
      var target = moment < s.rise ? o : addDays(o, 1);
      var midnight = new Date(s.set.getTime() + s.night / 2);
      if (moment >= s.set && moment < midnight && r !== 9) {
        /* first half of the night: the afternoon before (Dharmasindhu) */
        target = o;
      }
      var t = ctx.sun(target); obs = target;
      if (moment >= s.set && moment < midnight && r !== 9) {
        punya = { start: new Date(t.set - 15 * t.ghati), end: t.set };
        maha = { start: new Date(t.set - 5 * t.ghati), end: t.set };
      } else if (r === 9) {
        punya = { start: t.rise, end: t.set };
        maha = { start: t.rise, end: new Date(t.rise.getTime() + 5 * t.ghati) };
      } else {
        punya = { start: t.rise, end: new Date(t.rise.getTime() + 15 * t.ghati) };
        maha = { start: t.rise, end: new Date(t.rise.getTime() + 5 * t.ghati) };
      }
    }
    return { day: obs, moment: moment, rashi: r, punya: punya, maha: maha };
  }

  /* ---------- Everything between two dates ---------- */
  function list(place, fromIso, toIso) {
    var ctx = new Ctx(place);
    var fp = fromIso.split('-'), tp = toIso.split('-');
    var from = P.localMidnight(+fp[0], +fp[1], +fp[2], place.tz), to = P.localMidnight(+tp[0], +tp[1], +tp[2] + 1, place.tz);
    var T = tithis(new Date(from - 3 * DAY), new Date(to.getTime() + 3 * DAY));
    var out = { ekadashi: [], pradosh: [], sankashti: [], shivratri: [], purnima: [], amavasya: [], sankranti: [] };
    function inRange(o) { var k = key(o); return k >= fromIso && k <= toIso; }

    for (var i = 0; i < T.length - 1; i++) {
      var seg = T[i], next = T[i + 1], idx = seg.index;

      if (idx === 10 || idx === 25) {                                     /* Ekadashi */
        var ek = ekadashi(ctx, seg, next);
        if (!inRange(ek.smarta)) continue;
        var m = monthOf(ctx, ek.smarta);
        var month = idx === 10 ? m.amanta : m.purnimanta;
        var nm = month.adhik ? ADHIK_EKADASHI[idx === 10 ? 1 : 0] : EKADASHI[month.index][idx === 10 ? 1 : 0];
        out.ekadashi.push({ type: 'ekadashi', date: key(ek.smarta), name: nm + ' Ekadashi', base: nm,
          month: (month.adhik ? 'Adhika ' : '') + MASA[month.index], paksha: idx === 10 ? 'Shukla' : 'Krishna',
          tithi: { start: seg.start, end: seg.end }, parana: parana(ctx, ek.smarta, next),
          gauna: ek.gauna && { date: key(ek.gauna), parana: parana(ctx, ek.gauna, next) },
          vaishnava: ek.vaishnava && { date: key(ek.vaishnava), parana: parana(ctx, ek.vaishnava, next) } });
      }

      if (idx === 12 || idx === 27) {                                     /* Pradosh: Trayodashi in Pradosh Kaal */
        /* the evening whose Pradosh Kaal holds more of the Trayodashi (Drik: 5 Jan and 3 May 2027). An evening counts
           when Trayodashi is there at sunset, or fills at least one night-ghati (night / 30) of its Pradosh Kaal
           (Drik: Houston 1 Jun 2027 counts; Nairobi 19 Mar and Chicago 1 Jun 2027 do not) */
        var d0 = ctx.dayOf(seg.start), best = null, bestLen = 0;
        for (var k = 0; k < 3; k++) {
          var ok = addDays(d0, k), sk2 = ctx.sun(ok);
          if (sk2.pradosh && overlap(sk2.pradosh, seg)) {
            var cl = clip(sk2.pradosh, seg), ln = cl.end - cl.start;
            if ((within(sk2.set, seg) || ln >= sk2.night / 30) && ln > bestLen) { bestLen = ln; best = ok; }
          }
        }
        /* Trayodashi at no sunset: the day it is at sunrise, with that evening's whole Pradosh Kaal (Drik: Sydney
           22 Dec 2026, Chicago 2 Jun 2027) */
        var whole = !best;
        for (var k2 = 0; !best && k2 < 3; k2++) { var ok2 = addDays(d0, k2); if (within(ctx.sun(ok2).rise, seg)) best = ok2; }
        if (best) {
          var o = best, s = ctx.sun(o);
          if (inRange(o) && s.pradosh) {
            var wd = new Date(Date.UTC(o.y, o.m - 1, o.d)).getUTCDay(), mo = monthOf(ctx, o);
            out.pradosh.push({ type: 'pradosh', date: key(o), name: PRADOSH_DAY[wd] + ' Pradosh Vrat', weekday: wd,
              month: MASA[(idx === 12 ? mo.amanta : mo.purnimanta).index], paksha: idx === 12 ? 'Shukla' : 'Krishna',
              tithi: { start: seg.start, end: seg.end }, muhurat: whole ? s.pradosh : clip(s.pradosh, seg) });
          }
        }
      }

      if (idx === 18) {                                                   /* Sankashti: moonrise in Krishna Chaturthi */
        var c0 = ctx.dayOf(seg.start), cd = null, mr = null;
        /* a moonrise after midnight belongs to the Panchang day (sunrise to sunrise) it falls in (Drik: London, 23 Apr 2027) */
        for (var c = -1; c < 3; c++) { var oc = addDays(c0, c), t = ctx.moonrise(oc); if (within(t, seg)) { cd = ctx.dayOf(t); mr = t; break; } }
        if (!cd) {   /* no moonrise inside Chaturthi: the day Chaturthi is at sunrise (Drik: 24 Feb 2027) */
          cd = c0;
          for (var c2 = 0; c2 < 3; c2++) { var oc2 = addDays(c0, c2); if (within(ctx.sun(oc2).rise, seg)) { cd = oc2; break; } }
          mr = ctx.moonrise(cd);
        }
        if (inRange(cd)) {
          var mc = monthOf(ctx, cd), wdc = new Date(Date.UTC(cd.y, cd.m - 1, cd.d)).getUTCDay();
          var form = mc.purnimanta.adhik ? 'Vibhuvana' : SANKASHTI[mc.purnimanta.index];
          out.sankashti.push({ type: 'sankashti', date: key(cd), name: form + ' Sankashti Chaturthi', form: form, angarki: wdc === 2,
            month: MASA[mc.purnimanta.index], paksha: 'Krishna', tithi: { start: seg.start, end: seg.end }, moonrise: mr });
        }
      }

      if (idx === 28) {                                                   /* Masik Shivaratri: Chaturdashi at Nishita */
        /* the last night whose whole Nishita is in Chaturdashi (Drik: Delhi 25 Dec 2027, Singapore 6 Jan 2027); if none,
           the last night Chaturdashi touches (Drik: Kolkata 26 Dec, London 5 Apr 2027). Nishita shown only while
           Chaturdashi lasts (Drik: Sydney 4 May 2027). No Nishita in Chaturdashi at all: the day Chaturdashi is at
           sunrise, with that night's Nishita (Drik: London 3 Jun 2027) */
        var s0 = ctx.dayOf(seg.start), sd = null, sn = null, full = false;
        for (var q = -1; q < 3; q++) {
          var os = addDays(s0, q), ss = ctx.sun(os);
          if (ss.nishita && overlap(ss.nishita, seg)) {
            var isFull = ss.nishita.start >= seg.start && ss.nishita.end <= seg.end;
            if (isFull || !full) { sd = os; sn = clip(ss.nishita, seg); full = isFull; }
          }
        }
        if (!sd) {
          for (var q2 = 0; q2 < 3; q2++) { var os2 = addDays(s0, q2); if (within(ctx.sun(os2).rise, seg)) { sd = os2; break; } }
          if (sd) sn = ctx.sun(sd).nishita;
        }
        if (sd && sn && inRange(sd)) {
          var ms = monthOf(ctx, sd), pm = MASA[ms.purnimanta.index];
          var special = pm === 'Phalguna' ? 'Maha Shivaratri' : pm === 'Shravana' ? 'Sawan Shivaratri' : '';
          out.shivratri.push({ type: 'shivratri', date: key(sd), name: special || 'Masik Shivaratri', special: special,
            month: pm, paksha: 'Krishna', tithi: { start: seg.start, end: seg.end }, nishita: sn });
        }
      }

      if (idx === 14) {                                                   /* Purnima */
        var p0 = ctx.dayOf(seg.start), pday = null;
        for (var pp = 0; pp < 3; pp++) { var op = addDays(p0, pp); if (within(ctx.sun(op).rise, seg)) { pday = op; break; } }
        if (!pday) pday = p0;
        var sp0 = ctx.sun(p0);
        var vrat = (key(p0) !== key(pday) && sp0.len && seg.start <= sp0.part(3)) ? p0 : pday;
        if (inRange(vrat) || inRange(pday)) {
          var mp = monthOf(ctx, pday);
          out.purnima.push({ type: 'purnima', date: key(vrat), purnimaDate: key(pday), name: MASA[mp.amanta.index] + ' Purnima',
            month: MASA[mp.amanta.index], paksha: 'Shukla', tithi: { start: seg.start, end: seg.end }, moonrise: ctx.moonrise(vrat) });
        }
      }

      if (idx === 29) {                                                   /* Amavasya */
        var a0 = ctx.dayOf(seg.start), aday = null, darsha = null;
        for (var a = 0; a < 3; a++) { var oa = addDays(a0, a); if (within(ctx.sun(oa).rise, seg)) { aday = oa; break; } }
        if (!aday) aday = a0;
        /* Darsha: the first day whose whole Aparahna is in Amavasya (Drik: New York 6 Jan, London 6 Feb 2027); else the
           day whose Aparahna holds more of it, the later one if equal (Drik: Delhi 7 Mar, Kolkata and Patna 8 Mar 2027);
           if no Aparahna touches it, the day it begins, when that is before sunset (Drik: New York 30 Aug 2027) */
        var dFull = null, dBest = -1;
        for (var b = 0; b < 3; b++) {
          var ob = addDays(a0, b), sb = ctx.sun(ob), apr = sb.len && { start: sb.part(3), end: sb.part(4) };
          if (!apr || !overlap(apr, seg)) continue;
          if (!dFull && apr.start >= seg.start && apr.end <= seg.end) dFull = ob;
          var ca = clip(apr, seg), cl = Math.round((ca.end - ca.start) / 6e4);   /* whole minutes, as Drik compares */
          if (cl >= dBest) { dBest = cl; darsha = ob; }
        }
        if (dFull) darsha = dFull;
        if (!darsha && ctx.sun(a0).set && seg.start < ctx.sun(a0).set) darsha = a0;
        if (inRange(aday)) {
          var ma = monthOf(ctx, aday), wda = new Date(Date.UTC(aday.y, aday.m - 1, aday.d)).getUTCDay();
          out.amavasya.push({ type: 'amavasya', date: key(aday), name: MASA[ma.purnimanta.index] + ' Amavasya',
            month: MASA[ma.purnimanta.index], paksha: 'Krishna', weekdayName: wda === 1 ? 'Somvati Amavasya' : wda === 6 ? 'Shani Amavasya' : '',
            darsha: darsha && key(darsha) !== key(aday) ? key(darsha) : null, tithi: { start: seg.start, end: seg.end } });
        }
      }
    }

    /* Sankrantis */
    var r0 = Math.floor(P.sunSid(from) / 30), t0 = from;
    for (var n = 0; n < 15; n++) {
      var r = (r0 + 1 + n) % 12, moment = P.solveFor('sunRashi', r, t0);
      if (moment > to) break;
      var sk = sankranti(ctx, r, moment);
      if (inRange(sk.day)) out.sankranti.push({ type: 'sankranti', date: key(sk.day), name: RASHI[r] + ' Sankranti', rashi: RASHI[r],
        moment: moment, punya: sk.punya, maha: sk.maha });
      t0 = new Date(moment.getTime() + 20 * DAY);
    }
    for (var kk in out) out[kk].sort(function (x, y) { return x.date < y.date ? -1 : 1; });
    return out;
  }

  /* Sunrise / sunset for one day at the place (for the popup) */
  function sunOn(place, iso) { var p = iso.split('-'); return new Ctx(place).sun({ y: +p[0], m: +p[1], d: +p[2] }); }

  root.PanchangVrats = { list: list, sunOn: sunOn, MASA: MASA };
})(typeof window !== 'undefined' ? window : globalThis);
