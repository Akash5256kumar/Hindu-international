/* =====================================================================
   HINDU.INTERNATIONAL — DRIK PANCHANG ENGINE
   Computes the daily Panchang for any place on Earth from its latitude,
   longitude and time zone, the way Drik Panchang does:
     · Sun & Moon positions: Astronomy Engine (VSOP87 / ELP, ±1 arc-minute)
     · Sidereal zodiac: Lahiri (Chitrapaksha) ayanamsa
     · Day = sunrise to next sunrise; sunrise/sunset = upper limb with refraction
     · Muhurta, Rahu Kalam etc.: divisions of local day and night
   Needs js/panchang/astronomy.browser.min.js (global "Astronomy") first.
   Every time is returned as a JS Date (an exact instant); format it with
   Panchang.fmt(date, timeZone).
   ===================================================================== */
(function (root) {
  'use strict';
  var A = root.Astronomy;
  if (!A) throw new Error('Panchang engine needs Astronomy Engine loaded first');

  var DAY = 86400000, MIN = 60000;

  /* ΔT (TT − UT). Drik Panchang's published times match an effective ΔT of about twice the real one
     (≈138 s in 2026–27, fitted on 77 tithi/nakshatra/yoga/karana end times, 96% to the minute), so the
     same is used here to give the same minutes people see in Drik Panchang. Real ΔT from IERS values. */
  var DT_TABLE = [[2015, 67.64], [2016, 68.10], [2017, 68.59], [2018, 68.97], [2019, 69.22], [2020, 69.36], [2021, 69.36],
    [2022, 69.29], [2023, 69.20], [2024, 69.18], [2025, 69.12], [2026, 69.10]];
  function deltaTReal(ut) {
    var y = 2000 + ut / 365.25;
    if (y < 2015) return A.DeltaT_EspenakMeeus(ut);
    if (y >= 2026) return 69.10 + 0.1 * (y - 2026);
    for (var i = 1; i < DT_TABLE.length; i++) if (y < DT_TABLE[i][0]) {
      var a = DT_TABLE[i - 1], b = DT_TABLE[i]; return a[1] + (b[1] - a[1]) * (y - a[0]);
    }
    return 69.10;
  }
  var DT_FACTOR = 2;
  A.SetDeltaTFunction(function (ut) { return DT_FACTOR * deltaTReal(ut); });

  /* ---------- Names ---------- */
  var TITHI = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
    'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima'];
  var NAKSHATRA = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha',
    'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha',
    'Uttara Ashadha', 'Shravana', 'Dhanishtha', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
  var YOGA = ['Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda',
    'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva', 'Siddha',
    'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'];
  var KARANA_MOVABLE = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti'];
  var RASHI = ['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena'];
  var MASA = ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashvina', 'Kartika', 'Margashirsha',
    'Pausha', 'Magha', 'Phalguna'];
  var VARA = ['Raviwara', 'Somawara', 'Mangalawara', 'Budhawara', 'Guruwara', 'Shukrawara', 'Shaniwara'];
  var WEEKDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var SAMVATSARA = ['Prabhava', 'Vibhava', 'Shukla', 'Pramoda', 'Prajapati', 'Angirasa', 'Shrimukha', 'Bhava', 'Yuva', 'Dhatri',
    'Ishvara', 'Bahudhanya', 'Pramathi', 'Vikrama', 'Vrisha', 'Chitrabhanu', 'Subhanu', 'Tarana', 'Parthiva', 'Vyaya',
    'Sarvajit', 'Sarvadhari', 'Virodhi', 'Vikriti', 'Khara', 'Nandana', 'Vijaya', 'Jaya', 'Manmatha', 'Durmukhi',
    'Hevilambi', 'Vilambi', 'Vikari', 'Sharvari', 'Plava', 'Shubhakrit', 'Shobhakrit', 'Krodhi', 'Vishvavasu', 'Parabhava',
    'Plavanga', 'Kilaka', 'Saumya', 'Sadharana', 'Virodhikrit', 'Paridhavi', 'Pramadicha', 'Ananda', 'Rakshasa', 'Nala',
    'Pingala', 'Kalayukta', 'Siddharthi', 'Raudra', 'Durmati', 'Dundubhi', 'Rudhirodgari', 'Raktakshi', 'Krodhana', 'Akshaya'];

  /* Varjyam and Amrit Kalam: start in ghatis (1/60 of the nakshatra) for each nakshatra; each lasts 4 ghatis */
  var VARJYAM = [[50], [24], [30], [40], [14], [21], [30], [20], [32], [30], [20], [18], [21], [20], [14], [14], [10], [14],
    [20, 56], [24], [20], [10], [10], [18], [16], [24], [30]];
  var AMRIT = [42, 48, 54, 52, 38, 35, 54, 44, 56, 54, 44, 42, 45, 44, 38, 38, 34, 38, 44, 48, 44, 34, 34, 42, 40, 48, 54];

  /* Day divisions by weekday (Sunday = 0). Rahu/Yamaganda/Gulika: which eighth of daytime (1-8).
     Dur Muhurtam: which of the 15 day muhurtas; "n" = muhurta of the night. */
  var RAHU = [8, 2, 7, 5, 6, 4, 3];
  var YAMA = [5, 4, 3, 2, 1, 7, 6];
  var GULIKA = [7, 6, 5, 4, 3, 2, 1];
  var DUR = [[14], [9, 12], [4, 'n7'], [8], [6, 12], [4, 9], [1, 2]];

  /* ---------- Angles ---------- */
  function norm(x) { x %= 360; return x < 0 ? x + 360 : x; }

  /* Lahiri (Chitrapaksha) ayanamsa, mean, in degrees. Anchored to the value Drik Panchang prints
     (24.239772° at New Delhi sunrise, 30 Nov 2026) and carried with the IAU 2006 general precession. */
  var AYAN_REF = 24.239772, AYAN_REF_T = julianCenturies(new Date(Date.UTC(2026, 10, 30, 1, 25, 0)));
  function julianCenturies(date) { return A.MakeTime(date).tt / 36525; }
  function precession(T) { return (5028.796195 * T + 1.1054348 * T * T + 0.00007964 * T * T * T) / 3600; }
  function ayanamsa(date) { return AYAN_REF + precession(julianCenturies(date)) - precession(AYAN_REF_T); }

  /* Tropical longitudes, true equinox of date (apparent) */
  /* JPL correction tables (js/panchang/corr.js) lift the Sun and Moon to Swiss-Ephemeris precision */
  function corr(arr, start, step, date) {
    if (!arr) return 0;
    var x = (date.getTime() - start) / step;
    if (x < 0 || x >= arr.length - 1) return 0;
    var i = Math.floor(x), f = x - i;
    return (arr[i] * (1 - f) + arr[i + 1] * f) / 360000;
  }
  function C() { return root.PANCHANG_CORR || {}; }
  function sunTrue(date) { var c = C(); return A.SunPosition(date).elon + corr(c.sun, c.sunStart, c.sunStep, date); }
  function moonTrue(date) { var c = C(); return A.EclipticGeoMoon(date).lon + corr(c.moon, c.moonStart, c.moonStep, date); }
  function nutationLon(date) { return A.e_tilt(A.MakeTime(date)).dpsi / 3600; }
  /* Sidereal (nirayana) longitudes: true (apparent) longitude minus the mean Lahiri ayanamsa, as Drik Panchang
     does (checked against its Sankranti moments and nakshatra end times) */
  var MOON_BIAS = 0;   /* arc-seconds added to the Moon (calibration hook; see tests) */
  var NUT_K = 0;   /* share of nutation in the ayanamsa (0 = mean Lahiri, as fitted to Drik) */
  function sunSid(date) { return norm(sunTrue(date) - ayanamsa(date) - NUT_K * nutationLon(date)); }
  function moonSid(date) { return norm(moonTrue(date) + MOON_BIAS / 3600 - ayanamsa(date) - NUT_K * nutationLon(date)); }
  function elong(date) { return norm(moonTrue(date) + MOON_BIAS / 3600 - sunTrue(date)); }

  /* The five "limbs", as continuous counters */
  var LIMBS = {
    tithi:     { f: function (d) { return elong(d) / 12; }, n: 30, rate: 12.19 / 12 },
    karana:    { f: function (d) { return elong(d) / 6; }, n: 60, rate: 12.19 / 6 },
    nakshatra: { f: function (d) { return moonSid(d) / (360 / 27); }, n: 27, rate: 13.18 / (360 / 27) },
    yoga:      { f: function (d) { return norm(moonSid(d) + sunSid(d)) / (360 / 27); }, n: 27, rate: 14.17 / (360 / 27) },
    moonRashi: { f: function (d) { return moonSid(d) / 30; }, n: 12, rate: 13.18 / 30 },
    sunRashi:  { f: function (d) { return sunSid(d) / 30; }, n: 12, rate: 0.9856 / 30 }
  };

  /* Moment (after "from") when the limb's counter reaches the integer "target" (mod n) */
  function solveFor(limb, target, from) {
    var L = LIMBS[limb];
    function gap(d) { var g = (target - L.f(d)) % L.n; if (g > L.n / 2) g -= L.n; if (g < -L.n / 2) g += L.n; return g; }
    var t = from.getTime() + gap(from) / L.rate * DAY;
    if (t < from.getTime()) t += L.n / L.rate * DAY;
    for (var i = 0; i < 30; i++) {
      var g = gap(new Date(t));
      /* local rate from a small step: keeps Newton steps accurate for the fast-varying Moon */
      var g2 = gap(new Date(t + 600000));
      var rate = (g - g2) / 600000;
      if (!(rate > 0)) rate = L.rate / DAY;
      var step = g / rate;
      t += step;
      if (Math.abs(step) < 500) break;
    }
    return new Date(Math.round(t / 1000) * 1000);
  }

  /* All segments of a limb between start and end: [{index, name, start, end}] */
  function segments(limb, start, end, namer) {
    var L = LIMBS[limb], out = [], t = start, idx = Math.floor(L.f(start)) % L.n, segStart = null, guard = 0;
    segStart = solveFor(limb, idx, new Date(start.getTime() - 3 * DAY));
    if (segStart > start) segStart = solveFor(limb, idx, new Date(start.getTime() - 40 * DAY));
    while (t < end && guard++ < 2000) {
      var next = (idx + 1) % L.n;
      var segEnd = solveFor(limb, next, t);
      out.push({ index: idx, name: namer(idx), start: segStart, end: segEnd });
      segStart = segEnd; t = segEnd; idx = next;
    }
    return out;
  }

  function tithiName(i) { return (i < 15 ? 'Shukla ' : 'Krishna ') + (i === 29 ? 'Amavasya' : TITHI[i % 15]); }
  function karanaName(k) {
    if (k === 0) return 'Kinstughna';
    if (k >= 57) return ['Shakuni', 'Chatushpada', 'Naga'][k - 57];
    return KARANA_MOVABLE[(k - 1) % 7];
  }

  /* ---------- Time zones ---------- */
  var dtfCache = {};
  function dtf(tz) {
    return dtfCache[tz] || (dtfCache[tz] = new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit'
    }));
  }
  function parts(date, tz) {
    var p = {}; dtf(tz).formatToParts(date).forEach(function (x) { p[x.type] = +x.value || 0; });
    return p;
  }
  function tzOffset(date, tz) {   /* minutes east of UTC */
    var p = parts(date, tz);
    return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second) - Math.floor(date.getTime() / 1000) * 1000) / MIN);
  }
  /* The instant of local 00:00 on y-m-d in tz */
  function localMidnight(y, m, d, tz) {
    var guess = Date.UTC(y, m - 1, d);
    var off = tzOffset(new Date(guess), tz);
    var t = guess - off * MIN;
    var off2 = tzOffset(new Date(t), tz);
    return new Date(guess - off2 * MIN);
  }
  function localDate(date, tz) { var p = parts(date, tz); return { y: p.year, m: p.month, d: p.day }; }

  /* ---------- Rise / set ---------- */
  function riseSet(body, obs, dir, from, days) {
    try { var r = A.SearchRiseSet(body, obs, dir, from, days); return r ? r.date : null; } catch (e) { return null; }
  }

  /* Sunrise/sunset as Drik Panchang gives them: the Sun's centre 0.8285° below the true horizon
     (refraction + semidiameter), fitted on 82 Drik sunrise/sunset times for New Delhi, 81 to the minute */
  var SUN_ALT = -0.8285;
  function sunEvent(obs, dir, from, days) {
    try { var r = A.SearchAltitude(A.Body.Sun, obs, dir, from, days, SUN_ALT); return r ? r.date : null; } catch (e) { return null; }
  }

  /* Moonrise/moonset as Drik Panchang gives them: the Moon's centre on the true horizon, seen from the place
     (topocentric), without refraction — matched on 12 Drik times */
  function moonEvent(obs, dir, from, days) {
    try { var r = A.SearchAltitude(A.Body.Moon, obs, dir, from, days, 0); return r ? r.date : null; } catch (e) { return null; }
  }

  function span(a, b) { return a && b ? { start: a, end: b } : null; }
  function part(start, unit, from, to) { return { start: new Date(start.getTime() + unit * from), end: new Date(start.getTime() + unit * to) }; }

  /* ---------- One day ---------- */
  /* place: { lat, lon, elev (m, optional), tz (IANA name) }; y-m-d is the civil date at the place */
  function day(y, m, d, place) {
    var tz = place.tz, obs = new A.Observer(place.lat, place.lon, place.elev || 0);
    var midnight = localMidnight(y, m, d, tz);
    var nextMidnight = localMidnight(y, m, d + 1, tz);
    var sunrise = sunEvent(obs, +1, midnight, 1);
    if (sunrise && sunrise >= nextMidnight) sunrise = null;
    var sunset = sunEvent(obs, -1, sunrise || midnight, 1);
    var nextSunrise = sunEvent(obs, +1, new Date((sunrise || midnight).getTime() + 60 * MIN), 2);
    var prevSunset = sunEvent(obs, -1, new Date((sunrise || midnight).getTime() - 30 * 3600000), 1.2);
    /* Moonrise / moonset of the Panchang day, sunrise to next sunrise, as Drik shows them
       (one after midnight is given with the next date) */
    var moonFrom = sunrise || midnight, moonTo = nextSunrise || nextMidnight;
    var moonrise = moonEvent(obs, +1, moonFrom, 1.2);
    var moonset = moonEvent(obs, -1, moonFrom, 1.2);
    if (moonrise && moonrise >= moonTo) moonrise = null;
    if (moonset && moonset >= moonTo) moonset = null;

    /* Polar day/night: fall back to local 6 AM / 6 PM so the limbs can still be given */
    var polar = !sunrise || !sunset || !nextSunrise;
    var dayStart = sunrise || new Date(midnight.getTime() + 6 * 3600000);
    var dayEnd = nextSunrise || new Date(dayStart.getTime() + DAY);
    var weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();

    var out = {
      date: { y: y, m: m, d: d }, place: place, polar: polar,
      weekday: WEEKDAY[weekday], vara: VARA[weekday],
      sunrise: sunrise, sunset: sunset, moonrise: moonrise, moonset: moonset, nextSunrise: nextSunrise,
      tithi: segments('tithi', dayStart, dayEnd, tithiName),
      nakshatra: segments('nakshatra', dayStart, dayEnd, function (i) { return NAKSHATRA[i]; }),
      yoga: segments('yoga', dayStart, dayEnd, function (i) { return YOGA[i]; }),
      karana: segments('karana', dayStart, dayEnd, karanaName),
      sunRashi: segments('sunRashi', dayStart, dayEnd, function (i) { return RASHI[i]; }),
      moonRashi: segments('moonRashi', dayStart, dayEnd, function (i) { return RASHI[i]; }),
      ayanamsa: ayanamsa(dayStart)
    };
    var t0 = out.tithi[0].index;
    out.paksha = t0 < 15 ? 'Shukla' : 'Krishna';

    /* Lunar month (amanta = new moon to new moon; purnimanta = full moon to full moon) */
    var nmPrev = solveFor('tithi', 0, new Date(dayStart.getTime() - 31 * DAY));
    while (true) { var n2 = solveFor('tithi', 0, new Date(nmPrev.getTime() + 2 * DAY)); if (n2 > dayStart) break; nmPrev = n2; }
    var nmNext = solveFor('tithi', 0, new Date(nmPrev.getTime() + 2 * DAY));
    var r1 = Math.floor(sunSid(nmPrev) / 30), r2 = Math.floor(sunSid(nmNext) / 30);
    var masaIdx = (r1 + 1) % 12, adhik = r1 === r2;
    out.amanta = { index: masaIdx, adhik: adhik, name: (adhik ? 'Adhika ' : '') + MASA[masaIdx] };
    if (out.paksha === 'Krishna') {
      var r3 = Math.floor(sunSid(solveFor('tithi', 0, new Date(nmNext.getTime() + 2 * DAY))) / 30);
      var nextAdhik = r2 === r3, pIdx = (r2 + 1) % 12;
      out.purnimanta = { index: pIdx, adhik: nextAdhik, name: (nextAdhik ? 'Adhika ' : '') + MASA[pIdx] };
    } else {
      out.purnimanta = { index: masaIdx, adhik: adhik, name: out.amanta.name };
    }

    /* Samvat: the year begins on Chaitra Shukla Pratipada */
    var shaka = y - 78 - ((m <= 4 && masaIdx >= 9 && masaIdx <= 11) ? 1 : 0);
    if (m <= 2 && masaIdx >= 9) shaka = y - 79;
    out.shaka = { year: shaka, name: SAMVATSARA[(shaka + 11) % 60] };
    out.vikram = { year: shaka + 135, name: SAMVATSARA[(shaka + 11 + 13) % 60] };

    /* Muhurtas and day divisions */
    if (!polar && prevSunset) {
      var dm = (sunset - sunrise) / 15, nm = (nextSunrise - sunset) / 15, pnm = (sunrise - prevSunset) / 15;
      var eighth = (sunset - sunrise) / 8;
      out.brahmaMuhurta = part(sunrise, pnm, -2, -1);
      out.pratahSandhya = part(sunrise, pnm, -1.5, 0);
      out.abhijit = weekday === 3 ? null : part(sunrise, dm, 7, 8);
      out.vijaya = part(sunrise, dm, 10, 11);
      out.sayahnaSandhya = part(sunset, nm, 0, 1.5);
      out.nishita = part(sunset, nm, 7, 8);
      out.rahuKalam = part(sunrise, eighth, RAHU[weekday] - 1, RAHU[weekday]);
      out.yamaganda = part(sunrise, eighth, YAMA[weekday] - 1, YAMA[weekday]);
      out.gulikaKalam = part(sunrise, eighth, GULIKA[weekday] - 1, GULIKA[weekday]);
      out.durMuhurtam = DUR[weekday].map(function (k) {
        return typeof k === 'number' ? part(sunrise, dm, k - 1, k) : part(sunset, nm, +k.slice(1) - 1, +k.slice(1));
      });
      out.dayLength = sunset - sunrise; out.nightLength = nextSunrise - sunset;
    }

    /* Varjyam and Amrit Kalam that begin in this Panchang day (sunrise to next sunrise), as on Drik */
    out.varjyam = []; out.amritKalam = [];
    var naks = out.nakshatra.slice();
    var prevNak = segments('nakshatra', new Date(naks[0].start.getTime() - 60000), new Date(naks[0].start.getTime() - 30000), function (i) { return NAKSHATRA[i]; })[0];
    if (prevNak) naks.unshift(prevNak);
    naks.forEach(function (n) {
      var len = n.end - n.start;
      VARJYAM[n.index].forEach(function (g) {
        var s = new Date(n.start.getTime() + len * g / 60), e = new Date(s.getTime() + len * 4 / 60);
        if (s >= dayStart && s < dayEnd) out.varjyam.push({ start: s, end: e });
      });
      var as = new Date(n.start.getTime() + len * AMRIT[n.index] / 60), ae = new Date(as.getTime() + len * 4 / 60);
      if (as >= dayStart && as < dayEnd) out.amritKalam.push({ start: as, end: ae });
    });
    return out;
  }

  /* ---------- Formatting ---------- */
  /* Times are rounded to the nearest minute, as Drik Panchang does */
  function fmt(date, tz, withDate) {
    if (!date) return '—';
    date = new Date(Math.round(date.getTime() / MIN) * MIN);
    var s = date.toLocaleTimeString('en-US', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: true });
    if (withDate) s += ', ' + date.toLocaleDateString('en-US', { timeZone: tz, month: 'short', day: '2-digit' });
    return s;
  }

  root.Panchang = {
    day: day, fmt: fmt, localMidnight: localMidnight, localDate: localDate, tzOffset: tzOffset,
    solveFor: solveFor, segments: segments, sunSid: sunSid, moonSid: moonSid, elong: elong, ayanamsa: ayanamsa,
    names: { TITHI: TITHI, NAKSHATRA: NAKSHATRA, YOGA: YOGA, RASHI: RASHI, MASA: MASA, SAMVATSARA: SAMVATSARA },
    tithiName: tithiName, moonEvent: moonEvent, riseSet: riseSet, sunEvent: sunEvent,
    setMoonBias: function (v) { MOON_BIAS = v; },
    setDeltaTFactor: function (v) { DT_FACTOR = v; },
    setNutK: function (v) { NUT_K = v; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
