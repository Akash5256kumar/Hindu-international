/* =====================================================================
   TITHI & UTSAV page (tithi-utsav.html)
   Vrat dates and timings are calculated for the visitor's place by
   js/panchang/vrats.js (Drik Panchang rules); popup texts come from
   js/vrat-content.js.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- Data ---------- */
  /* The seven vrat groups; their dates are filled in for the visitor's place (computeVrats) */
  var VRATS = [
    { key: 'ekadashi', name: 'Ekadashi', icon: 'ic-ekadashi.jpg', kind: 'vrat',
      about: 'Ekadashi is the eleventh tithi of each lunar fortnight, dedicated to Lord Vishnu. Devotees fast from sunrise and break the fast (Parana) the next morning.' },
    { key: 'purnima', name: 'Purnima', icon: 'ic-purnima.jpg', kind: 'tithi',
      about: 'Purnima is the full moon day, auspicious for Satyanarayan Puja, a holy bath and charity. The fast may fall a day before Purnima.' },
    { key: 'amavasya', name: 'Amavasya', icon: 'ic-amavasya.jpg', kind: 'tithi',
      about: 'Amavasya is the new moon day, observed with tarpan and prayers for the ancestors (Pitrs).' },
    { key: 'pradosh', name: 'Pradosh Vrat', icon: 'ic-pradosh.jpg', kind: 'vrat',
      about: 'Pradosh Vrat falls on both Trayodashis of the month. Lord Shiva is worshipped in the evening twilight (Pradosh Kaal).' },
    { key: 'sankashti', name: 'Sankashti Chaturthi', icon: 'ic-sankashti.jpg', kind: 'vrat',
      about: 'Sankashti Chaturthi is the Krishna Paksha Chaturthi of Lord Ganesha. The fast is broken after moonrise.' },
    { key: 'shivratri', name: 'Masik Shivratri', icon: 'ic-shivratri.jpg', kind: 'vrat',
      about: 'Masik Shivratri is the monthly night of Lord Shiva on Krishna Paksha Chaturdashi, worshipped in the Nishita Kaal (midnight).' },
    { key: 'sankranti', name: 'Sankranti', icon: 'ic-sankranti.jpg', kind: 'tithi',
      about: 'Sankranti is the day the Sun moves into a new zodiac sign. Snan, daan and Surya puja are done in the Punya Kaal.' }
  ];
  VRATS.forEach(function (v) { v.dates = []; });

  /* Major festivals for the carousel and calendar. Makar Sankranti, Vasant Panchami and Maha Shivaratri are
     worked out below; the rest come from js/panchang/festivals.js (computeFestivals) for the visitor's place. */
  var FEST_BASE = [
    { key: 'makar-sankranti', name: 'Makar Sankranti', date: '2027-01-15', img: 'fest-makar.jpg', major: true },
    { key: 'vasant-panchami', name: 'Vasant Panchami', date: '2027-02-11', img: 'fest-vasant.jpg', major: true },
    { key: 'mahashivratri', name: 'Maha Shivaratri', date: '2027-03-06', img: 'fest-shivratri.jpg', major: true }
  ];
  var FESTIVALS = FEST_BASE.slice();

  /* Highlighted festival (later: chosen in the admin panel) */
  var HIGHLIGHT = {
    key: 'makar-sankranti',
    name: 'Makar Sankranti',
    date: '2027-01-14',
    desc: "A sacred festival that marks the Sun's transition into Capricorn (Makara Rashi). It symbolizes new energy, charity and spiritual growth.",
    tithi: 'Pausha Shukla Saptami',
    muhurat: '07:15 AM – 12:10 PM',
    sunrise: '06:59 AM', sunset: '05:28 PM',
    quick: {
      do: ['Take a holy bath at sunrise', 'Offer arghya (water) to Surya Dev', 'Donate til, gur, khichdi and warm clothes', 'Eat and share til-gur sweets'],
      avoid: ['Harsh words and anger', 'Cutting trees or plants', 'Non-vegetarian food and alcohol']
    },
    vidhi: ['Wake up before sunrise and take a holy bath, adding a little til (sesame) to the water if you are at home.',
      'Wear clean clothes and offer arghya to Surya Dev from a copper pot with water, red flowers, akshat and til.',
      'Chant the Surya mantra "Om Suryaya Namah" or the Aditya Hridaya Stotra.',
      'Light a diya and offer til-gur laddoo, khichdi and seasonal fruits.',
      'Do daan: til, gur, rice, dal, blankets or warm clothes to the needy.',
      'Share til-gur sweets with family and elders and seek their blessings.'],
    samagri: ['Copper pot (lota) for arghya', 'Til (sesame seeds)', 'Gur (jaggery)', 'Red flowers', 'Akshat (rice)', 'Diya and ghee', 'Incense sticks', 'Khichdi (rice and urad dal)', 'Fruits for prasad', 'Blanket or warm clothes for daan'],
    katha: 'According to tradition, on this day Surya Dev visits the home of his son Shani Dev, the lord of Makara Rashi, showing that bonds of family rise above differences. It is also said that Bhishma Pitamah chose the auspicious Uttarayan period to leave his body, and that Ganga Ji reached the ocean via the ashram of Kapil Muni on this day, which is why the Ganga Sagar snan is held.',
    significance: 'Makar Sankranti marks the start of Uttarayan, the Sun\'s northward journey, when days begin to grow longer. It is a time of harvest thanksgiving, charity and new beginnings, celebrated as Pongal, Lohri, Bihu and Uttarayan across India.'
  };

  var NOTE = 'The full guide for this festival, with its muhurat worked out for your location, is being prepared.';

  /* ---------- Helpers ---------- */
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MON = MONTHS.map(function (m) { return m.slice(0, 3); });
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function parse(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function addDays(isoDate, n) { var d = parse(isoDate); d.setDate(d.getDate() + n); return iso(d); }
  function fmt(isoDate) { var d = parse(isoDate); return ('0' + d.getDate()).slice(-2) + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
  function fmtLong(isoDate) { var d = parse(isoDate); return WD[d.getDay()] + ', ' + d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
  function icon(id, cls) { return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true"><use href="#' + id + '"/></svg>'; }

  /* Range shown: this month and the next twelve (moves forward on its own every month) */
  var TODAY = iso(new Date());
  var START = TODAY.slice(0, 8) + '01';
  /* to the end of the month thirteen months on (Nov 2026 → Dec 2027); moves forward on its own */
  var END = (function () { var d = parse(START); return iso(new Date(d.getFullYear() + 1, d.getMonth() + 2, 0)); })();
  var YEARS = START.slice(0, 4) + ' – ' + END.slice(0, 4);
  function nextOf(list) {
    for (var i = 0; i < list.length; i++) if (list[i].date >= TODAY) return list[i];
    return list[list.length - 1] || null;
  }

  /* All events by day, for the calendar */
  var BY_DAY = {};
  /* short name shown under the date in the calendar */
  var SHORT = { ekadashi: 'Ekadashi', purnima: 'Purnima', amavasya: 'Amavasya', pradosh: 'Pradosh', sankashti: 'Sankashti', shivratri: 'Shivratri', sankranti: 'Sankranti' };
  function addEvent(date, name, kind, short, ref) { (BY_DAY[date] = BY_DAY[date] || []).push({ name: name, kind: kind, short: short || name, ref: ref }); }
  function buildByDay() {
    BY_DAY = {};
    FESTIVALS.forEach(function (f) {
      addEvent(f.date, f.name, 'fest', f.name, 'f:' + f.key);
      if (f.key === 'holi' && f.start) addEvent(f.start, 'Holika Dahan', 'fest', 'Holika Dahan', 'f:' + f.key);
    });
    VRATS.forEach(function (v) { v.dates.forEach(function (x, i) {
      addEvent(x.date, x.name, v.kind, x.special || (x.type === 'sankranti' && x.rashi === 'Makar' ? 'Makar Sankranti' : SHORT[v.key]), 'v:' + v.key + ':' + i);
    }); });
  }
  /* one calendar/list entry as a clickable line: a vrat date opens its popup, a festival its guide */
  function refAttr(x) {
    if (!x.ref) return '';
    var p = x.ref.split(':');
    return p[0] === 'v' ? ' data-occ="' + p[1] + ':' + p[2] + '"' : ' data-open-festival="' + p[1] + '"';
  }

  /* ---------- Toast + modal ---------- */
  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'tu-toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3200);
  }
  var modal = $('tu-modal'), modalBody = $('tu-modal-body');
  function openModal(html) {
    modalBody.innerHTML = html;
    if (modal.showModal) { if (!modal.open) modal.showModal(); } else { modal.setAttribute('open', ''); }
    modal.scrollTop = 0;
  }
  function closeModal() { if (modal.close) modal.close(); else modal.removeAttribute('open'); }
  $('tu-modal-close').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });

  /* ---------- Add to calendar (.ics) ---------- */
  function ics(name, isoDate, desc) {
    var d = isoDate.replace(/-/g, ''), e = addDays(isoDate, 1).replace(/-/g, '');
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Hindu.International//Tithi & Utsav//EN', 'BEGIN:VEVENT',
      'UID:' + d + '-' + name.replace(/\W+/g, '').toLowerCase() + '@hindu.international', 'DTSTAMP:' + stamp,
      'DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + e, 'SUMMARY:' + name,
      'DESCRIPTION:' + (desc || '').replace(/[,;]/g, '\\$&') + '\\nhttps://hindu.international/tithi-utsav',
      'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + name + ' is tomorrow', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }));
    a.download = name.replace(/\W+/g, '-').toLowerCase() + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    toast('Reminder file downloaded. Open it to add ' + name + ' to your calendar.');
  }

  /* ---------- Your location ---------- */
  var P = window.Panchang;
  var PLACE = null, TODAY_P = null, HL = null;
  var placeBtn = $('tu-location'), pop = $('tu-loc-pop'), qInput = $('tu-loc-q'), list = $('tu-loc-list'), msg = $('tu-loc-msg');
  var BROWSER_TZ = (function () { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata'; } catch (e) { return 'Asia/Kolkata'; } })();
  if (BROWSER_TZ === 'Asia/Calcutta') BROWSER_TZ = 'Asia/Kolkata';
  var SHORT_COUNTRY = { 'United Kingdom': 'UK', 'United States': 'USA', 'United Arab Emirates': 'UAE' };
  var FALLBACK = { name: 'New Delhi', region: 'Delhi', country: 'India', lat: 28.6139, lon: 77.209, tz: 'Asia/Kolkata' };

  function pad(n) { return ('0' + n).slice(-2); }
  function isoOf(o) { return o.y + '-' + pad(o.m) + '-' + pad(o.d); }
  function placeLabel(p) {
    var c = SHORT_COUNTRY[p.country] || p.country || '';
    return (p.near ? 'Near ' : '') + p.name + (c ? ', ' + c : '');
  }
  function getJSON(url) {
    return fetch(url, { headers: { Accept: 'application/json' } }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function savePlace(p) { try { localStorage.setItem('tu-place', JSON.stringify(p)); } catch (e) { /* storage blocked */ } }
  function loadPlace() {
    try {
      var p = JSON.parse(localStorage.getItem('tu-place') || 'null');
      return p && isFinite(p.lat) && isFinite(p.lon) && p.tz ? p : null;
    } catch (e) { return null; }
  }
  function setPlace(p, opts) {
    opts = opts || {};
    try { new Intl.DateTimeFormat('en-US', { timeZone: p.tz }); } catch (e) { p.tz = BROWSER_TZ; }
    PLACE = p;
    placeBtn.textContent = placeLabel(p);
    placeBtn.title = placeLabel(p);
    if (opts.save !== false) savePlace(p);
    renderForPlace();
    if (opts.toast) toast('Panchang now shown for ' + placeLabel(p) + '.');
  }

  /* GPS location: the visitor's own coordinates; the town name comes from the nearest place in our list */
  function useGPS(manual) {
    if (!navigator.geolocation) {
      if (manual) msg.textContent = 'This browser cannot share location. Please search your city below.';
      return;
    }
    if (manual) msg.textContent = 'Finding your location…';
    navigator.geolocation.getCurrentPosition(function (pos) {
      var lat = +pos.coords.latitude.toFixed(4), lon = +pos.coords.longitude.toFixed(4);
      var p = { name: 'Your location', country: '', lat: lat, lon: lon, tz: BROWSER_TZ, gps: true };
      setPlace(p, { toast: manual });
      closePop();
      getJSON('panchang-place.php?lat=' + lat + '&lon=' + lon).then(function (c) {
        if (!c || PLACE !== p) return;
        p.name = c.name; p.region = c.region; p.country = c.country; p.near = c.km > 8;
        var tzChanged = c.tz && c.tz !== p.tz;
        if (tzChanged) p.tz = c.tz;
        placeBtn.textContent = placeLabel(p); placeBtn.title = placeLabel(p);
        savePlace(p);
        if (tzChanged) renderForPlace();
      }).catch(function () { /* the coordinates are enough for the Panchang */ });
    }, function () {
      if (manual) msg.textContent = 'Location permission was not given. Please search your city below.';
    }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
  }

  function initPlace() {
    var saved = loadPlace();
    if (saved) {
      setPlace(saved, { save: false });
    } else {
      setPlace(FALLBACK, { save: false });
      if (BROWSER_TZ !== 'Asia/Kolkata') {
        getJSON('panchang-place.php?tz=' + encodeURIComponent(BROWSER_TZ)).then(function (c) { if (c && !loadPlace() && !(PLACE && PLACE.gps)) setPlace(c, { save: false }); }).catch(function () {});
      }
    }
    /* Location switched on: use it automatically (first visit, or when the saved place came from GPS) */
    if (!saved || saved.gps) {
      if (navigator.permissions && navigator.permissions.query) {
        navigator.permissions.query({ name: 'geolocation' }).then(function (s) { if (s.state !== 'denied') useGPS(false); }).catch(function () { useGPS(false); });
      } else {
        useGPS(false);
      }
    }
  }

  /* Search box */
  function openPop() {
    pop.hidden = false; placeBtn.setAttribute('aria-expanded', 'true');
    msg.textContent = ''; qInput.value = ''; list.innerHTML = '';
    setTimeout(function () { qInput.focus(); }, 30);
  }
  function closePop() { pop.hidden = true; placeBtn.setAttribute('aria-expanded', 'false'); }
  placeBtn.addEventListener('click', function () { if (pop.hidden) openPop(); else closePop(); });
  $('tu-change-loc').addEventListener('click', function () { if (pop.hidden) openPop(); else closePop(); });
  document.addEventListener('click', function (e) {
    if (!pop.hidden && !pop.contains(e.target) && !placeBtn.contains(e.target) && !$('tu-change-loc').contains(e.target)) closePop();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { closePop(); placeBtn.focus(); } });
  $('tu-gps').addEventListener('click', function () { useGPS(true); });
  var qTimer, results = [];
  function showResults(q) {
    msg.textContent = 'Searching…';
    getJSON('panchang-place.php?q=' + encodeURIComponent(q)).then(function (r) {
      if (qInput.value.trim() !== q) return;
      results = r || [];
      msg.textContent = results.length ? '' : 'No place found. Try a nearby bigger town.';
      list.innerHTML = results.map(function (c, i) {
        return '<li><button type="button" role="option" data-pi="' + i + '">' + esc(c.name) +
          '<small>' + esc([c.region, c.country].filter(Boolean).join(', ')) + '</small></button></li>';
      }).join('');
    }).catch(function () { msg.textContent = 'Search is not available right now. Please try again.'; });
  }
  qInput.addEventListener('input', function () {
    clearTimeout(qTimer);
    var q = qInput.value.trim();
    if (q.length < 2) { list.innerHTML = ''; msg.textContent = ''; return; }
    qTimer = setTimeout(function () { showResults(q); }, 300);
  });
  qInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && results.length) { e.preventDefault(); setPlace(results[0], { toast: true }); closePop(); }
  });
  list.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pi]');
    if (!b) return;
    setPlace(results[+b.getAttribute('data-pi')], { toast: true });
    closePop();
  });

  /* Country shortcuts in "Your Festival Calendar, Your Local Time" */
  var countryBtns = document.querySelectorAll('[data-country]');
  function markCountry() {
    countryBtns.forEach(function (b) { b.setAttribute('aria-pressed', PLACE && b.getAttribute('data-country') === PLACE.tz ? 'true' : 'false'); });
  }
  countryBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      getJSON('panchang-place.php?tz=' + encodeURIComponent(b.getAttribute('data-country')))
        .then(function (c) { if (c) setPlace(c, { toast: true }); })
        .catch(function () { toast('Could not change the location. Please try again.'); });
    });
  });

  /* ---------- Times at the visitor's place ---------- */
  function T(date, onDay) {
    if (!date) return '—';
    var withDate = false;
    if (onDay) {
      var l = P.localDate(new Date(Math.round(date.getTime() / 60000) * 60000), PLACE.tz);
      withDate = l.y !== onDay.y || l.m !== onDay.m || l.d !== onDay.d;
    }
    return P.fmt(date, PLACE.tz, withDate);
  }
  function range(s, onDay) { return s ? T(s.start, onDay) + ' – ' + T(s.end, onDay) : 'None'; }
  function upto(seg, onDay) { return seg.name + ' upto ' + T(seg.end, onDay); }

  /* ---------- Highlighted festival: Makar Sankranti, worked out for the visitor's place ----------
     Sankranti moment = the Sun entering sidereal Makara. If it falls after sunset the festival is
     observed the next day (Drik Panchang rule); Punya Kaal runs to sunset and Maha Punya Kaal is
     the first sixth of the day (checked against Drik Panchang for New Delhi, 2027). */
  function makarFrom(from) {
    var moment = P.solveFor('sunRashi', 9, from);
    var ld = P.localDate(moment, PLACE.tz);
    var d0 = P.day(ld.y, ld.m, ld.d, PLACE), obs = d0;
    if (d0.sunset && moment >= d0.sunset) {
      var nd = new Date(Date.UTC(ld.y, ld.m - 1, ld.d + 1));
      obs = P.day(nd.getUTCFullYear(), nd.getUTCMonth() + 1, nd.getUTCDate(), PLACE);
    }
    var punya = null, maha = null;
    if (obs.sunrise && obs.sunset) {
      var start = obs === d0 && moment > obs.sunrise ? moment : obs.sunrise;
      punya = { start: start, end: obs.sunset };
      maha = { start: start, end: new Date(Math.min(start.getTime() + (obs.sunset - obs.sunrise) / 6, obs.sunset.getTime())) };
    }
    return { moment: moment, day: obs, iso: isoOf(obs.date), punya: punya, maha: maha,
      tithi: obs.purnimanta.name + ' ' + obs.tithi[0].name };
  }
  function computeHighlight() {
    var t = TODAY.split('-');
    HL = makarFrom(new Date(Date.UTC(+t[0], +t[1] - 1, +t[2] - 3)));
    if (HL.iso < TODAY) HL = makarFrom(new Date(HL.moment.getTime() + 300 * 86400000));
    HIGHLIGHT.date = HL.iso;
    FESTIVALS.forEach(function (f) { if (f.key === 'makar-sankranti') f.date = HL.iso; });
  }

  /* ---------- The highlighted festival: the next one to come, worked out for the visitor's place ----------
     Moves on by itself the day after each festival. Admin → Tithi & Utsav can pin one festival instead. */
  var HLF = 'makar-sankranti';
  function pickHighlight() {
    var pin = ((((window.SITE_CONTENT || {}).tithi || {}).highlight || {}).festival) || 'auto', f = null;
    var up = FESTIVALS.filter(function (x) { return x.major && x.date >= TODAY; });
    if (pin !== 'auto') f = up.filter(function (x) { return x.key === pin; })[0] || null;
    return f || up[0] || FESTIVALS[0];
  }
  function renderHighlight() {
    var f = pickHighlight(), C = (window.TU_FESTIVALS || {})[f.key] || {}, day = isoParts(f.date);
    HLF = f.key;
    var desc, label = 'Puja Muhurat', val = '—', sun = window.PanchangVrats.sunOn(PLACE, f.date), facts = null;
    if (f.key === 'makar-sankranti') {
      desc = HIGHLIGHT.desc; label = 'Punya Kaal'; val = HL.punya ? range(HL.punya, HL.day.date) : '—';
    } else {
      if (FCALC[f.key]) { facts = FCALC[f.key].facts; desc = FEST_INFO[f.key].significance; }
      else if (f.res) { facts = f.res.facts.map(function (r) { return [r[0], factVal(r[1], day), r[2]]; }); desc = C.significance; }
      var hl = facts && (facts.filter(function (r) { return r[2]; })[0] || facts[0]);
      if (hl) { label = hl[0]; val = hl[1]; }
    }
    var pd = P.day(day.y, day.m, day.d, PLACE);
    $('tu-hl-name').textContent = f.name;
    $('tu-hl-date').textContent = fmtLong(f.date);
    $('tu-hl-desc').textContent = desc || '';
    $('tu-hl-tithi').textContent = pd.purnimanta.name + ' ' + pd.tithi[0].name;
    $('tu-hl-muhurat').innerHTML = esc(val) + '<small>' + esc(label) + '</small>';
    $('tu-hl-sunrise').textContent = T(sun.rise, day);
    $('tu-hl-sunset').textContent = T(sun.set, day);
    var tag = document.querySelector('.tu-hl__tag');
    if (tag) tag.textContent = f.date === TODAY ? 'Today’s Festival' : 'Upcoming Festival';
    /* picture: Makar keeps its kalash art; others use their photo, or their colours until a photo is added */
    var art = document.querySelector('.tu-hl__art'), img = art && art.querySelector('img');
    if (img) {
      if (f.key === 'makar-sankranti') { img.hidden = false; img.src = 'assets/images/tithi/kalash-kite.jpg'; art.style.background = ''; }
      else if (festImg(f)) { img.hidden = false; img.src = festImg(f); img.alt = f.name; art.style.background = ''; }
      else { img.hidden = true; art.style.background = 'linear-gradient(135deg,' + (C.a || '#F08A1C') + ',' + (C.b || '#8A2E0A') + ')'; }
    }
  }

  /* ---------- Today's Panchang ---------- */
  function dlHtml(rows) {
    return rows.map(function (r) { return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + (r[2] ? '<small>' + esc(r[2]) + '</small>' : '') + '</dd>'; }).join('');
  }
  function renderPanchang() {
    var p = TODAY_P, d = p.date;
    function first(list) { var s = list[0]; return [s.name, 'upto ' + T(s.end, d)]; }
    $('tu-pan-grid').innerHTML = dlHtml([
      ['Tithi'].concat(first(p.tithi)), ['Nakshatra'].concat(first(p.nakshatra)),
      ['Yoga'].concat(first(p.yoga)), ['Karana'].concat(first(p.karana))
    ]);
    $('tu-pan-rise').textContent = T(p.sunrise, d);
    $('tu-pan-set').textContent = T(p.sunset, d);
    $('tu-pan-times').innerHTML = dlHtml([
      ['Rahu Kaal', range(p.rahuKalam, d)],
      ['Abhijit Muhurat', p.abhijit ? range(p.abhijit, d) : 'None on Wednesday']
    ]);
  }
  $('tu-pan-more').addEventListener('click', function () {
    var p = TODAY_P, d = p.date, ev = BY_DAY[TODAY] || [];
    function all(list) { return list.map(function (s) { return upto(s, d); }).join('; '); }
    function ranges(list) { return list && list.length ? list.map(function (s) { return range(s, d); }).join('; ') : 'None'; }
    var rows = [
      ['Tithi', all(p.tithi)], ['Nakshatra', all(p.nakshatra)], ['Yoga', all(p.yoga)], ['Karana', all(p.karana)],
      ['Paksha', p.paksha + ' Paksha'], ['Weekday', p.weekday + ' (' + p.vara + ')'],
      ['Month (Purnimanta)', p.purnimanta.name], ['Month (Amanta)', p.amanta.name],
      ['Vikram Samvat', p.vikram.year + ' ' + p.vikram.name], ['Shaka Samvat', p.shaka.year + ' ' + p.shaka.name],
      ['Sunrise', T(p.sunrise, d)], ['Sunset', T(p.sunset, d)], ['Moonrise', T(p.moonrise, d)], ['Moonset', T(p.moonset, d)],
      ['Sun Sign', all(p.sunRashi)], ['Moon Sign', all(p.moonRashi)],
      ['Brahma Muhurta', range(p.brahmaMuhurta, d)], ['Pratah Sandhya', range(p.pratahSandhya, d)],
      ['Abhijit Muhurat', p.abhijit ? range(p.abhijit, d) : 'None on Wednesday'], ['Vijaya Muhurat', range(p.vijaya, d)],
      ['Sayahna Sandhya', range(p.sayahnaSandhya, d)], ['Nishita Muhurat', range(p.nishita, d)],
      ['Amrit Kalam', ranges(p.amritKalam)],
      ['Rahu Kaal', range(p.rahuKalam, d)], ['Yamaganda', range(p.yamaganda, d)], ['Gulika Kalam', range(p.gulikaKalam, d)],
      ['Dur Muhurtam', ranges(p.durMuhurtam)], ['Varjyam', ranges(p.varjyam)]
    ];
    openModal('<h2 id="tu-modal-title">Today\'s Panchang</h2><p class="tu-m-sub">' + esc(fmtLong(TODAY)) + ' · ' + esc(placeLabel(PLACE)) +
      ' · times in ' + esc(PLACE.tz.replace(/_/g, ' ')) + '</p>' +
      '<dl class="tu-m-facts">' + rows.map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' +
      (ev.length ? '<h3>Observed today</h3><ul class="tu-m-list">' + ev.map(function (x) { return '<li>' + esc(x.name) + '</li>'; }).join('') + '</ul>' : '') +
      '<p class="tu-m-note">Calculated for your location by the Drik (modern astronomical) method with Lahiri Ayanamsa, as followed by Drik Panchang. The Panchang day runs from sunrise to sunrise.</p>');
  });

  /* testing only, on the local preview server: ?asof=2027-01-16 shows the page as on that date */
  var ASOF = location.hostname === '127.0.0.1' ? (location.search.match(/asof=(\d{4})-(\d\d)-(\d\d)/) || null) : null;
  /* The year of vrat and festival dates takes a second or more to work out (several on a phone).
     It is worked out in the background (js/panchang/worker.js) so the page shows at once, and kept in
     this browser for the day, so the next visit shows the dates straight away. */
  var CALC_VER = 'vr2-20261210.fest3-20261209', CALC_KEY = 'tu-calc-v1', CALC_ID = 0, CALC_PENDING = false, WORKER = null, WREQ = 0, WWAIT = {};
  function calcKey() { return [CALC_VER, (+PLACE.lat).toFixed(3), (+PLACE.lon).toFixed(3), +PLACE.elev || 0, PLACE.tz, TODAY, END].join('|'); }
  var ISO_TIME = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?Z$/;
  function cacheGet(k) {
    try {
      var raw = localStorage.getItem(CALC_KEY); if (!raw) return null;
      var c = JSON.parse(raw, function (key, val) { return typeof val === 'string' && ISO_TIME.test(val) ? new Date(val) : val; });
      return c && c.k === k ? c : null;
    } catch (e) { return null; }
  }
  function cacheSet(k, v, f) { try { localStorage.setItem(CALC_KEY, JSON.stringify({ k: k, v: v, f: f })); } catch (e) { /* storage full or off */ } }
  function calcLists(place, from, to, done) {
    function here() { var v = null, f = null; try { v = window.PanchangVrats.list(place, from, to); } catch (e) {} try { f = window.PanchangFestivals.list(place, from, to); } catch (e) {} done(v, f); }
    if (!window.Worker) { setTimeout(here, 20); return; }
    try {
      if (!WORKER) {
        WORKER = new Worker('js/panchang/worker.js?v=' + CALC_VER);
        WORKER.onmessage = function (e) { var cb = WWAIT[e.data.id]; delete WWAIT[e.data.id]; if (cb) cb(e.data.v, e.data.f); };
        WORKER.onerror = function () { var w = WWAIT; WWAIT = {}; WORKER = null; Object.keys(w).forEach(function (id) { w[id].fallback(); }); };
      }
    } catch (e) { setTimeout(here, 20); return; }
    var id = ++WREQ, cb = function (v, f) { if (v == null && f == null) here(); else done(v, f); };
    cb.fallback = here;
    WWAIT[id] = cb;
    WORKER.postMessage({ id: id, place: JSON.parse(JSON.stringify(place)), from: from, to: to });
  }
  function renderForPlace() {
    var ld = ASOF ? { y: +ASOF[1], m: +ASOF[2], d: +ASOF[3] } : P.localDate(new Date(), PLACE.tz);
    TODAY = isoOf(ld);
    $('tu-today').textContent = fmtLong(TODAY);
    TODAY_P = P.day(ld.y, ld.m, ld.d, PLACE);
    renderPanchang();
    computeHighlight();
    var k = calcKey(), hit = cacheGet(k), my = ++CALC_ID;
    if (hit) { CALC_PENDING = false; applyCalc(hit.v, hit.f); return; }
    CALC_PENDING = true;
    applyCalc(null, null);
    calcLists(PLACE, addDays(TODAY, -2), END, function (v, f) {
      if (my !== CALC_ID) return;
      CALC_PENDING = false;
      if (v || f) cacheSet(k, v, f);
      applyCalc(v, f);
    });
  }
  function applyCalc(L, FL) {
    computeVrats(L);
    computeFestivals(FL);
    renderHighlight();
    buildByDay();
    /* open the calendar on this month, or on next month when nothing is left in this one */
    if (!calTouched) {
      view = parse(TODAY.slice(0, 8) + '01');
      var left = Object.keys(BY_DAY).some(function (k) { return k >= TODAY && k.slice(0, 7) === TODAY.slice(0, 7); });
      if (!left) view.setMonth(view.getMonth() + 1);
    }
    renderVrats();
    renderCarousel();
    renderCal();
    markCountry();
  }

  /* ---------- Festival popups (approved design: the Makar Sankranti popup, tinted, with "Also known as") ----------
     Only festivals whose rules are worked out for every place are listed here; the others keep the
     short "guide being prepared" note until their rules are added and matched with Drik Panchang. */
  var FEST_INFO = {
    'makar-sankranti': { tint: ['#FFE6BF', '#FFF6E8'],
      aka: [['Pongal', 'Tamil Nadu'], ['Uttarayan', 'Gujarat, Rajasthan'], ['Maghi', 'Punjab, Haryana'], ['Magh Bihu', 'Assam'],
        ['Khichdi', 'Uttar Pradesh, Bihar'], ['Poush Sankranti', 'West Bengal'], ['Makara Sankranthi', 'Karnataka, Andhra Pradesh, Telangana']],
      rel: function (iso) { return [['Lohri', fmtLong(addDays(iso, -1)) + ' (the evening before)']]; } },
    'vasant-panchami': { tint: ['#FFF0B8', '#FFFAE6'],
      aka: [['Saraswati Puja', 'West Bengal, Odisha, Assam, Bihar'], ['Shri Panchami', 'North India'], ['Basant', 'Punjab'], ['Vidyarambham', 'South India']],
      quick: { yes: ['Wear yellow; offer yellow flowers and sweets', 'Keep books and instruments before Maa Saraswati', 'Begin learning or new work — the whole day is auspicious (Abujha)'], no: ['Studying or writing during the puja, as books are offered to the Devi'] },
      vidhi: ['Bathe and wear yellow or white clothes.', 'Place Maa Saraswati’s idol or picture on a yellow cloth.', 'Offer yellow flowers, akshat, haldi, kesar, sweets and a diya.', 'Place books, pens and instruments before her and chant the Saraswati Vandana.', 'Do the aarti and share the prasad.'],
      samagri: ['Saraswati idol or picture', 'Yellow cloth and yellow flowers', 'Haldi, kesar, akshat', 'Yellow sweets (boondi, kesari bhaat)', 'Books, pens, musical instrument', 'Diya and incense'],
      katha: 'Brahma Ji created the world but found it silent. He sprinkled water from his kamandal and Devi Saraswati appeared with a veena; her music gave speech and sound to every being. This day is celebrated as her appearance.',
      significance: 'Vasant Panchami welcomes spring and is the day of Maa Saraswati, goddess of knowledge, music and art. Small children are often given their first lesson (Vidyarambham) on this day.' },
    'mahashivratri': { tint: ['#E9DDFF', '#F8F4FF'],
      aka: [['Shivaratri', 'All India'], ['Mahashivaratri', 'South India (Magha Krishna Chaturdashi, the same night)']],
      quick: { yes: ['Fast and keep a night vigil', 'Abhishek in all four prahars, or at least in the Nishita Kaal', 'Offer bel patra and chant Om Namah Shivaya', 'Break the fast in the Parana time'], no: ['Grains during the fast', 'Ketaki flowers and tulsi in Shiva puja'] },
      vidhi: ['Fast from sunrise and visit a Shiva temple if you can.', 'At night do abhishek in each prahar with water, milk, curd, honey and ghee.', 'Offer bel patra, dhatura, bhasma, chandan and white flowers.', 'Chant Om Namah Shivaya and stay awake in bhajan through the night.', 'Next morning break the fast within the Parana time.'],
      samagri: ['Shivling', 'Bel patra', 'Milk, curd, honey, ghee', 'Dhatura and white flowers', 'Bhasma and chandan', 'Ganga jal', 'Diya and incense'],
      katha: 'On this night Lord Shiva married Devi Parvati, and on this night he appeared as an endless pillar of light (Jyotirlinga) before Brahma and Vishnu. A hunter who unknowingly kept the vigil and dropped bel leaves on a Shivling was freed from his sins.',
      significance: 'The greatest night of Lord Shiva. Fasting, night-long worship and chanting are believed to bring self-control, peace and his grace.' }
  };
  var FCALC = {};

  /* Vasant Panchami: Magha Shukla Panchami prevailing in the forenoon (Purvahna); puja from sunrise to midday
     (Drik 2027 New Delhi: 07:03 AM – 12:36 PM, Madhyahna moment 12:36 PM) */
  function calcVasant() {
    var from = P.localMidnight(+TODAY.slice(0, 4), +TODAY.slice(5, 7), +TODAY.slice(8, 10) - 2, PLACE.tz);
    var segs = P.segments('tithi', from, new Date(from.getTime() + 400 * 86400000), function (i) { return i; });
    for (var i = 0; i < segs.length; i++) {
      var s = segs[i];
      if (s.index !== 4) continue;
      var o = P.localDate(s.start, PLACE.tz);
      if (P.day(o.y, o.m, o.d, PLACE).amanta.index !== 10) continue;
      for (var k = -1; k < 2; k++) {
        var dd = addDays(isoOf(o), k), sun = window.PanchangVrats.sunOn(PLACE, dd);
        if (!sun.len) continue;
        var mid = new Date(sun.rise.getTime() + sun.len / 2);
        if (s.start < mid && s.end > sun.rise) {
          if (dd < TODAY) break;
          var day = isoParts(dd);
          return { date: dd, facts: [
            ['Saraswati Puja Muhurat', T(new Date(Math.max(sun.rise, s.start)), day) + ' – ' + T(new Date(Math.min(mid, s.end)), day), 1],
            ['Madhyahna Moment', T(mid, day)],
            ['Panchami Begins', T(s.start, day)], ['Panchami Ends', T(s.end, day)],
            ['Sunrise', T(sun.rise, day)], ['Sunset', T(sun.set, day)]] };
        }
      }
    }
    return null;
  }
  /* Maha Shivaratri: the Phalguna (Purnimanta) Masik Shivaratri; the night in four prahars from sunset to
     sunrise; Parana next morning from sunrise until Chaturdashi ends (matched with Drik 2027 New Delhi) */
  function calcShivratri() {
    var v = vratByKey('shivratri'), it = null;
    for (var i = 0; i < v.dates.length; i++) if (v.dates[i].special === 'Maha Shivaratri') { it = v.dates[i]; break; }
    if (!it) return null;
    var sun = window.PanchangVrats.sunOn(PLACE, it.date), day = isoParts(it.date);
    if (!sun.night) return null;
    var q = sun.night / 4, F = [['Nishita Kaal Puja', range(it.nishita, day), 1]];
    for (var p = 0; p < 4; p++) F.push(['Ratri Prahar ' + (p + 1), T(new Date(sun.set.getTime() + q * p), day) + ' – ' + T(new Date(sun.set.getTime() + q * (p + 1)), day)]);
    var pe = it.tithi.end > sun.next ? it.tithi.end : new Date(sun.next.getTime() + sun.len / 2);
    F.push(['Parana (next morning)', T(sun.next, day) + ' – ' + T(pe, day)]);
    F.push(['Chaturdashi Begins', T(it.tithi.start, day)], ['Chaturdashi Ends', T(it.tithi.end, day)]);
    return { date: it.date, facts: F };
  }
  function computeFestivals(FL) {
    FCALC = {};
    try { FCALC['vasant-panchami'] = calcVasant(); } catch (e) { FCALC['vasant-panchami'] = null; }
    try { FCALC.mahashivratri = calcShivratri(); } catch (e) { FCALC.mahashivratri = null; }
    FESTIVALS.forEach(function (f) { if (FCALC[f.key]) f.date = FCALC[f.key].date; });
    var C = window.TU_FESTIVALS || {};
    var list = FEST_BASE.slice();
    if (FL) Object.keys(FL).forEach(function (k) {
      var r = (FL[k] || []).filter(function (x) { return x.date >= TODAY; })[0];
      if (!r || !C[k]) return;
      list.push({ key: k, name: C[k].name, img: C[k].img || '', date: r.date, start: r.start && r.start !== r.date ? r.start : '', major: true, res: r, all: FL });
    });
    list.sort(function (a, b) { return (a.start || a.date) < (b.start || b.date) ? -1 : 1; });
    FESTIVALS = list;
  }

  /* An engine value as text: Date, {start,end}, 'date:', 'text:', 'after:', 'datewin:day|start|end' */
  function factVal(v, day) {
    if (v == null || v === '—') return '—';
    if (v instanceof Date) return T(v, day);
    if (typeof v === 'string') {
      if (v.indexOf('date:') === 0) return fmtLong(v.slice(5));
      if (v.indexOf('text:') === 0) return v.slice(5);
      if (v.indexOf('after:') === 0) return 'After ' + T(new Date(v.slice(6)), day);
      if (v.indexOf('datewin:') === 0) {
        var q = v.slice(8).split('|'), d = isoParts(q[0]);
        return fmtLong(q[0]) + ', ' + T(new Date(q[1]), d) + (q[2] ? ' – ' + T(new Date(q[2]), d) : '');
      }
      return v;
    }
    if (v.start) return range(v, day);
    return String(v);
  }
  function festDate(key) { for (var i = 0; i < FESTIVALS.length; i++) if (FESTIVALS[i].key === key) return FESTIVALS[i].date; return null; }
  function relFor(f) {
    var R = [];
    if (f.key === 'holi' && f.start) R.push(['Holika Dahan', fmtLong(f.start) + ' (the evening before)']);
    if (f.key === 'janmashtami') R.push(['Dahi Handi', fmtLong(addDays(f.date, 1)) + ' (Maharashtra)']);
    if (f.key === 'diwali') {
      ['dhanteras', 'govardhan', 'bhaidooj'].forEach(function (k) { var d = festDate(k); if (d) R.push([(window.TU_FESTIVALS[k] || {}).name, fmtLong(d)]); });
      if (f.res.narak) R.splice(1, 0, ['Narak Chaturdashi', fmtLong(f.res.narak)]);
    }
    if (f.key === 'navratri' && f.res.extra && f.res.extra.shashthi) R.push(['Durga Puja (Bengal)', fmtLong(f.res.extra.shashthi) + ' to ' + fmtLong(f.res.extra.bijoya || f.res.extra.dussehra)]);
    if (f.key === 'chhath' && f.start) R.push(['Four days of Chhath', fmtLong(f.start) + ' to ' + fmtLong(addDays(f.date, 1))]);
    if (f.key === 'ganesh') { var gv = f.res.facts.filter(function (x) { return /Visarjan/.test(x[0]); })[0]; if (gv) R.push(['Ganesh Visarjan', fmtLong(gv[1].slice(5))]); }
    if (f.key === 'newyear') R.push(['Chaitra Navratri', 'begins ' + fmtLong(f.date)]);
    return R;
  }

  /* The approved festival popup */
  function festHtml(f, info, facts, c) {
    var rel = info.rel ? info.rel(f.date) : [];
    return '<h2 id="tu-modal-title">' + esc(f.name) + ' ' + parse(f.date).getFullYear() + '</h2>' +
      '<p class="tu-m-sub">' + esc(fmtLong(f.date)) + ' · timings for ' + esc(placeLabel(PLACE)) + '</p>' +
      '<div class="tu-fp-aka"><small>Also known as</small>' + info.aka.map(function (a) { return '<span>' + esc(a[0]) + ' <i>· ' + esc(a[1]) + '</i></span>'; }).join('') + '</div>' +
      (rel.length ? '<p class="tu-fp-rel"><span>' + (rel.length > 1 ? '<b class="tu-fp-relt">Related days</b>' : 'Related: ') + rel.map(function (r) { return (rel.length > 1 ? '<span class="tu-fp-reli">' : '') + '<b>' + esc(r[0]) + '</b> – ' + esc(r[1]) + (rel.length > 1 ? '</span>' : ''); }).join('') + '</span></p>' : '') +
      '<h3 class="tu-fp-h">Muhurat &amp; Timings</h3>' +
      '<dl class="tu-m-facts tu-fp-facts">' + facts.map(function (r) { return '<div' + (r[2] ? ' class="hl"' : '') + '><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' +
      '<h3 class="tu-fp-h">30-Second Guide</h3><div class="tu-fp-quick"><div class="do"><b>✓ Do</b>' + esc(c.quick.yes.join(' · ')) + '</div><div class="no"><b>✕ Avoid</b>' + esc(c.quick.no.join(' · ')) + '</div></div>' +
      '<h3 class="tu-fp-h">Puja Vidhi (Rituals)</h3><ol class="tu-fp-vidhi">' + c.vidhi.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
      '<h3 class="tu-fp-h">Puja Samagri Checklist</h3>' + c.samagri.map(function (s) { return '<label class="tu-check"><input type="checkbox"> ' + esc(s) + '</label>'; }).join('') +
      '<h3 class="tu-fp-h">Katha</h3><p>' + esc(c.katha) + '</p>' +
      '<h3 class="tu-fp-h">Significance</h3><p>' + esc(c.significance) + '</p>' +
      '<div class="tu-m-btns"><button type="button" class="tu-btn tu-btn--line" data-ics="' + esc(f.key) + '">' + icon('t-bell') + 'Remind Me</button>' +
      '<a class="tu-btn tu-btn--fill" href="services">Book a Puja' + icon('t-arrow') + '</a></div>';
  }
  function setFestModal(info) {
    modal.classList.remove('tu-modal--vp');
    if (info) { modal.classList.add('tu-modal--fest'); modal.style.setProperty('--t1', info.tint[0]); modal.style.setProperty('--t2', info.tint[1]); }
    else modal.classList.remove('tu-modal--fest');
  }

  function festivalHtml(f) {
    var info = FEST_INFO[f.key];
    if (f.key === 'makar-sankranti' && HL && info) {
      var d = HL.day.date;
      setFestModal(info);
      return festHtml(f, info, [
        ['Sankranti Moment', T(HL.moment, d)], ['Punya Kaal', range(HL.punya, d), 1], ['Maha Punya Kaal', range(HL.maha, d)],
        ['Tithi', HL.tithi], ['Sunrise', T(HL.day.sunrise, d)], ['Sunset', T(HL.day.sunset, d)]],
        { quick: { yes: HIGHLIGHT.quick.do, no: HIGHLIGHT.quick.avoid }, vidhi: HIGHLIGHT.vidhi, samagri: HIGHLIGHT.samagri, katha: HIGHLIGHT.katha, significance: HIGHLIGHT.significance });
    }
    if (info && FCALC[f.key]) { setFestModal(info); return festHtml(f, info, FCALC[f.key].facts, info); }
    var C = (window.TU_FESTIVALS || {})[f.key];
    if (C && f.res) {
      var inf = { tint: C.tint, aka: C.aka, rel: function () { return relFor(f); } };
      setFestModal(inf);
      return festHtml(f, inf, f.res.facts.map(function (r) { return [r[0], factVal(r[1], isoParts(f.date)), r[2]]; }), C);
    }
    setFestModal(null);
    return '<h2 id="tu-modal-title">' + esc(f.name) + ' ' + parse(f.date).getFullYear() + '</h2>' +
      '<p class="tu-m-sub">' + esc(f.start ? fmtLong(f.start) + ' – ' + fmtLong(f.date) : fmtLong(f.date)) + '</p>' +
      '<p>The full guide for ' + esc(f.name) + ', with its muhurat worked out for your location, is being prepared.</p>' +
      '<div class="tu-m-btns"><button type="button" class="tu-btn tu-btn--line" data-ics="' + esc(f.key) + '">' + icon('t-bell') + 'Remind Me</button>' +
      '<a class="tu-btn tu-btn--fill" href="services">Book a Puja' + icon('t-arrow') + '</a></div>';
  }
  function festByKey(key) {
    if (key === 'hl') key = HLF;
    for (var i = 0; i < FESTIVALS.length; i++) if (FESTIVALS[i].key === key) return FESTIVALS[i];
    return { key: HIGHLIGHT.key, name: HIGHLIGHT.name, date: HIGHLIGHT.date };
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-open-festival],[data-remind],[data-ics]');
    if (!t) return;
    if (t.hasAttribute('data-open-festival')) openModal(festivalHtml(festByKey(t.getAttribute('data-open-festival'))));
    else {
      var f = festByKey(t.getAttribute('data-remind') || t.getAttribute('data-ics'));
      ics(f.name, f.start || f.date, f.name + ' – Hindu.International Tithi & Utsav');
    }
  });

  /* ---------- Vrat dates for the visitor's place (Drik rules: js/panchang/vrats.js) ---------- */
  function computeVrats(L) {
    /* Only vrats still to come. An Ekadashi stays until its Parana time is over, so people can see when to break the fast. */
    var now = new Date();
    VRATS.forEach(function (v) {
      v.dates = (L && L[v.key] ? L[v.key] : []).filter(function (x) {
        return x.date >= TODAY || (x.type === 'ekadashi' && x.parana && x.parana.end > now);
      });
    });
  }
  function vratByKey(k) { for (var i = 0; i < VRATS.length; i++) if (VRATS[i].key === k) return VRATS[i]; return null; }
  function occ(key, i) { var v = vratByKey(key); return v && v.dates[i]; }
  function isoParts(isoDate) { var p = isoDate.split('-'); return { y: +p[0], m: +p[1], d: +p[2] }; }

  /* List of all dates of one vrat; every date opens its own popup */
  function vratHtml(v) {
    var n = nextOf(v.dates), ni = v.dates.indexOf(n);
    var span = v.dates.length ? v.dates[0].date.slice(0, 4) + (v.dates[v.dates.length - 1].date.slice(0, 4) !== v.dates[0].date.slice(0, 4) ? ' – ' + v.dates[v.dates.length - 1].date.slice(0, 4) : '') : YEARS;
    return '<h2 id="tu-modal-title">' + esc(v.name) + ' ' + span + ' Dates</h2>' +
      '<p class="tu-m-sub">' + esc(v.about) + ' Dates for ' + esc(placeLabel(PLACE)) + '.</p>' +
      (n ? '<div class="tu-m-next"><div><small>Next ' + esc(v.name) + '</small><b>' + esc(n.name) + '</b><span>' + esc(fmtLong(n.date)) + '</span></div>' +
        '<button type="button" class="tu-btn tu-btn--fill tu-btn--sm" data-occ="' + v.key + ':' + ni + '">View Details' + icon('t-arrow') + '</button></div>' : '') +
      '<ul class="tu-m-dates">' + v.dates.map(function (x, i) {
        return '<li' + (x === n ? ' class="is-next"' : '') + '><button type="button" data-occ="' + v.key + ':' + i + '">' +
          esc(fmtLong(x.date)) + '<small>' + esc(x.name) + '</small><i>View details ' + icon('t-arrow') + '</i></button></li>';
      }).join('') + '</ul>';
  }

  /* ---------- One vrat date: the Classic popup ---------- */
  var TITHI_OF = { ekadashi: 'Ekadashi', pradosh: 'Trayodashi', sankashti: 'Chaturthi', shivratri: 'Chaturdashi', purnima: 'Purnima', amavasya: 'Amavasya' };
  function occFacts(item) {
    var day = isoParts(item.date), sun = window.PanchangVrats.sunOn(PLACE, item.date), F = [];
    var tn = TITHI_OF[item.type];
    function f(label, val, hl) { F.push([label, val, hl]); }
    function at(t) { return T(t, day); }
    if (item.type === 'ekadashi') {
      f('Ekadashi Tithi Begins', at(item.tithi.start)); f('Ekadashi Tithi Ends', at(item.tithi.end));
      if (item.parana) f('Parana (break the fast)', fmtLong(item.parana.day.y + '-' + ('0' + item.parana.day.m).slice(-2) + '-' + ('0' + item.parana.day.d).slice(-2)) + ', ' + T(item.parana.start, item.parana.day) + ' – ' + T(item.parana.end, item.parana.day), 1);
      if (item.parana && item.parana.hariVasara) f('Hari Vasara Ends', T(item.parana.hariVasara, item.parana.day));
      if (item.parana && item.parana.dwadashiEnd) f('Dwadashi Ends (Parana day)', T(item.parana.dwadashiEnd, item.parana.day));
      if (item.gauna) f('Gauna Ekadashi', fmtLong(item.gauna.date) + (item.gauna.parana ? '; Parana ' + T(item.gauna.parana.start, item.gauna.parana.day) + ' – ' + T(item.gauna.parana.end, item.gauna.parana.day) : ''));
      if (item.vaishnava) f('Vaishnava Ekadashi', fmtLong(item.vaishnava.date) + (item.vaishnava.parana ? '; Parana ' + T(item.vaishnava.parana.start, item.vaishnava.parana.day) + ' – ' + T(item.vaishnava.parana.end, item.vaishnava.parana.day) : ''));
    } else if (item.type === 'pradosh') {
      f('Pradosh Puja Muhurat', range(item.muhurat, day), 1);
      f('Trayodashi Begins', at(item.tithi.start)); f('Trayodashi Ends', at(item.tithi.end));
    } else if (item.type === 'sankashti') {
      f('Moonrise (break the fast)', item.moonrise ? at(item.moonrise) : 'No moonrise', 1);
      f('Chaturthi Begins', at(item.tithi.start)); f('Chaturthi Ends', at(item.tithi.end));
    } else if (item.type === 'shivratri') {
      f('Nishita Kaal Puja', range(item.nishita, day), 1);
      f('Chaturdashi Begins', at(item.tithi.start)); f('Chaturdashi Ends', at(item.tithi.end));
    } else if (item.type === 'purnima') {
      f('Purnima Tithi Begins', at(item.tithi.start)); f('Purnima Tithi Ends', at(item.tithi.end));
      f('Moonrise (Purnima Vrat)', item.moonrise ? at(item.moonrise) : '—', 1);
      if (item.purnimaDate !== item.date) f('Purnima Day (snan-daan)', fmtLong(item.purnimaDate));
    } else if (item.type === 'amavasya') {
      f('Amavasya Tithi Begins', at(item.tithi.start), 1); f('Amavasya Tithi Ends', at(item.tithi.end));
      if (item.darsha) f('Darsha Amavasya', fmtLong(item.darsha));
    } else if (item.type === 'sankranti') {
      f('Sankranti Moment', at(item.moment), 1);
      f('Punya Kaal', item.punya ? range(item.punya, day) : '—'); f('Maha Punya Kaal', item.maha ? range(item.maha, day) : '—');
    }
    f('Sunrise', sun.rise ? at(sun.rise) : '—'); f('Sunset', sun.set ? at(sun.set) : '—');
    return { facts: F, tithi: tn };
  }

  var OCC = null;
  var VP_TABS = [['quick', '30-Second Guide'], ['vidhi', 'Puja Vidhi'], ['samagri', 'Samagri'], ['katha', 'Vrat Katha'], ['significance', 'Significance']];
  function vpSection(c, k) {
    function ul(a) { return '<ul class="tu-vp__dots">' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
    if (k === 'quick') return '<h4>Do</h4>' + ul(c.quick.yes) + '<h4>Avoid</h4>' + ul(c.quick.no);
    if (k === 'vidhi') return '<ol>' + c.vidhi.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
    if (k === 'samagri') return c.samagri.map(function (x) { return '<label class="tu-check"><input type="checkbox"> ' + esc(x) + '</label>'; }).join('');
    return '<p>' + esc(c[k]) + '</p>';
  }
  function occHtml(key, i) {
    var item = occ(key, i), c = window.TU_VRAT_CONTENT.forItem(item), x = occFacts(item);
    OCC = { item: item, content: c, key: key, i: i };
    var sub = item.type === 'sankranti' ? 'Sun enters ' + item.rashi + ' · ' + c.deity
      : item.month + ', ' + item.paksha + ' Paksha ' + x.tithi + ' · ' + c.deity;
    var extra = item.type === 'amavasya' && item.weekdayName ? ' · ' + item.weekdayName : item.type === 'sankashti' && item.angarki ? ' · Angarki Chaturthi' : '';
    return '<div class="tu-vp tu-vp--' + key + '">' +
      '<div class="tu-vp__hero"><img src="media.php?src=assets%2Fimages%2Ftithi%2Fvr-' + key + '.png&amp;w=0&amp;f=webp&amp;v=2" width="190" height="144" alt="">' +
        '<div><span class="tu-vp__kind">' + esc(c.kind) + '</span><h2 class="tu-vp__name" id="tu-modal-title">' + esc(item.name) + '</h2>' +
        '<p class="tu-vp__date">' + esc(fmtLong(item.date)) + '</p><p class="tu-vp__sub">' + esc(sub + extra) + '</p></div></div>' +
      '<div class="tu-vp__loc"><span>Timings for <b>' + esc(placeLabel(PLACE)) + '</b> (' + esc(PLACE.tz.replace(/_/g, ' ')) + ')</span>' +
        '<button type="button" data-vp-loc>Change location</button></div>' +
      '<dl class="tu-vp__facts">' + x.facts.map(function (r) { return '<div' + (r[2] ? ' class="hl"' : '') + '><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>' +
      '<div class="tu-vp__tabs" role="tablist">' + VP_TABS.map(function (t, n) {
        return '<button type="button" role="tab" data-vp-tab="' + t[0] + '" aria-selected="' + (n ? 'false' : 'true') + '">' + t[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="tu-vp__panel" role="tabpanel">' + vpSection(c, 'quick') + '</div>' +
      '<div class="tu-vp__foot"><button type="button" class="tu-btn tu-btn--line" data-oics>' + icon('t-bell') + 'Remind Me</button>' +
        '<a class="tu-btn tu-btn--fill" href="services">Book This Puja in Your Name' + icon('t-arrow') + '</a></div>' +
      '<p class="tu-vp__note">Calculated for your location by the Drik Panchang method (Lahiri Ayanamsa, sunrise to sunrise). Smarta dates; Vaishnava dates are shown where they differ.</p>' +
    '</div>';
  }

  /* Each vrat card opens its own page (Admin → Tithi & Vrat pages), e.g. /ekadashi */
  var VRAT_PAGE = { ekadashi: 'ekadashi', purnima: 'purnima', amavasya: 'amavasya', pradosh: 'pradosh-vrat', sankashti: 'sankashti-chaturthi', shivratri: 'masik-shivratri', sankranti: 'sankranti' };
  (function () {
    var vp = (window.SITE_CONTENT || {}).vratPages;
    (vp && Array.isArray(vp.items) ? vp.items : []).forEach(function (p) {
      if (p && p.vrat && p.slug && p.show !== false && /^[a-z0-9-]+$/.test(p.slug)) VRAT_PAGE[p.vrat] = p.slug;
    });
  })();

  function renderVrats() {
    $('tu-vrats').innerHTML = VRATS.map(function (v) {
      var n = nextOf(v.dates);
      return '<li><a class="tu-vc tu-vc--' + v.key + '" href="' + VRAT_PAGE[v.key] + '">' +
        '<span class="tu-vc__icon"><img src="media.php?src=assets%2Fimages%2Ftithi%2Fvr-' + v.key + '.png&amp;w=0&amp;f=webp&amp;v=2" width="190" height="144" alt=""></span>' +
        '<b class="tu-vc__name">' + esc(v.name) + '</b><span class="tu-vc__next">Next: ' + (n ? esc(fmt(n.date)) : CALC_PENDING ? '…' : '—') + '</span>' +
        '<i class="tu-vc__go">' + icon('t-arrow') + '</i></a></li>';
    }).join('');
    $('tu-vlist').innerHTML = VRATS.map(function (v) {
      var n = nextOf(v.dates);
      return '<li><a href="' + VRAT_PAGE[v.key] + '">' +
        '<img src="assets/images/tithi/' + v.icon + '" width="112" height="96" alt="">' +
        '<b>' + esc(v.name) + ' ' + YEARS + '</b><small>Next: ' + (n ? esc(fmt(n.date)) : CALC_PENDING ? '…' : '—') + '</small>' +
        icon('t-arrow') + '</a></li>';
    }).join('');
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-vrat]');
    if (b) { modal.classList.remove('tu-modal--vp', 'tu-modal--fest'); openModal(vratHtml(vratByKey(b.getAttribute('data-vrat')))); return; }
    var o = e.target.closest('[data-occ]');
    if (o) {
      var kk = o.getAttribute('data-occ').split(':');
      modal.classList.remove('tu-modal--fest');
      modal.classList.add('tu-modal--vp');
      openModal(occHtml(kk[0], +kk[1]));
      return;
    }
    var t = e.target.closest('[data-vp-tab]');
    if (t && OCC) {
      t.parentNode.querySelectorAll('[data-vp-tab]').forEach(function (x) { x.setAttribute('aria-selected', x === t ? 'true' : 'false'); });
      t.parentNode.nextElementSibling.innerHTML = vpSection(OCC.content, t.getAttribute('data-vp-tab'));
      return;
    }
    if (e.target.closest('[data-oics]') && OCC) { ics(OCC.item.name, OCC.item.date, OCC.item.name + ' – ' + placeLabel(PLACE)); return; }
    if (e.target.closest('[data-vp-loc]')) { closeModal(); openPop(); }
  });
  modal.addEventListener('close', function () { modal.classList.remove('tu-modal--vp', 'tu-modal--fest'); });

  /* ---------- Guide picker: Puja Vidhi / Samagri / Katha / Significance / 30-second guide / Reminders ----------
     Click a guide → choose any vrat or festival → its popup opens on that part.
     The list opens in a small window (approved layout). */
  var GD = 'B';
  var GUIDE_TITLE = { vidhi: 'Puja Vidhi', samagri: 'Puja Samagri', katha: 'Vrat Katha', significance: 'Festival Significance', quick: 'All 30-Second Festival Guides', remind: 'Festival Reminders' };
  var FP_HEAD = { quick: '30-Second Guide', vidhi: 'Puja Vidhi', samagri: 'Puja Samagri', katha: 'Katha', significance: 'Significance' };
  function pickGroups() {
    var G = [];
    var ek = vratByKey('ekadashi');
    if (ek && ek.dates.length) G.push({ title: 'Ekadashi', items: ek.dates.map(function (x, i) { return { label: x.name, sub: fmt(x.date), act: 'o:ekadashi:' + i }; }) });
    var monthly = [];
    VRATS.forEach(function (v) {
      if (v.key === 'ekadashi') return;
      var n = nextOf(v.dates); if (!n) return;
      monthly.push({ label: v.name, sub: 'Next: ' + n.name + ', ' + fmt(n.date), act: 'o:' + v.key + ':' + v.dates.indexOf(n) });
    });
    G.push({ title: 'Monthly Vrat & Tithi', items: monthly });
    G.push({ title: 'Festivals', items: FESTIVALS.filter(function (f) { return f.major; }).map(function (f) { return { label: f.name, sub: fmt(f.date), act: 'f:' + f.key }; }) });
    return G;
  }
  function pickHtml(kind) {
    return '<div class="tu-pick__head"><b>' + esc(GUIDE_TITLE[kind]) + '</b><span>Choose a vrat or festival</span></div>' +
      '<input class="tu-pick__q" type="search" placeholder="Search, e.g. Ekadashi, Diwali, Durga Puja" aria-label="Search vrat or festival">' +
      '<div class="tu-pick__groups">' + pickGroups().map(function (g) {
        return '<section><h4>' + esc(g.title) + '</h4><ul>' + g.items.map(function (it) {
          return '<li><button type="button" data-pick="' + it.act + '" data-kind="' + kind + '" data-text="' + esc((it.label + ' ' + it.sub + ' ' + g.title).toLowerCase()) + '"><b>' + esc(it.label) + '</b><small>' + esc(it.sub) + '</small></button></li>';
        }).join('') + '</ul></section>';
      }).join('') + '</div>';
  }
  var pickPanel = $('tu-gpick');
  function openPicker(kind) {
    if (GD === 'B') {
      modal.classList.remove('tu-modal--vp', 'tu-modal--fest');
      modal.classList.add('tu-modal--pick');
      openModal('<h2 id="tu-modal-title" class="tu-pick__title">' + esc(GUIDE_TITLE[kind]) + '</h2>' + pickHtml(kind));
      var q = modalBody.querySelector('.tu-pick__q'); if (q) q.focus();
      return;
    }
    if (!pickPanel.hidden && pickPanel.getAttribute('data-kind') === kind) { pickPanel.hidden = true; return; }
    pickPanel.innerHTML = '<button type="button" class="tu-pick__x" aria-label="Close">&times;</button>' + pickHtml(kind);
    pickPanel.setAttribute('data-kind', kind);
    pickPanel.hidden = false;
    document.querySelectorAll('[data-guide]').forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-guide') === kind); });
    pickPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  /* open the chosen vrat/festival on the chosen part */
  function openPicked(act, kind) {
    var p = act.split(':');
    modal.classList.remove('tu-modal--pick');
    if (kind === 'remind') {
      if (p[0] === 'o') { var it = occ(p[1], +p[2]); ics(it.name, it.date, it.name + ' – ' + placeLabel(PLACE)); }
      else { var fr = festByKey(p[1]); ics(fr.name, fr.start || fr.date, fr.name + ' – Hindu.International'); }
      return;
    }
    if (p[0] === 'o') {
      modal.classList.remove('tu-modal--fest'); modal.classList.add('tu-modal--vp');
      openModal(occHtml(p[1], +p[2]));
      var tab = modalBody.querySelector('[data-vp-tab="' + kind + '"]'); if (tab) tab.click();
      var tabs = modalBody.querySelector('.tu-vp__tabs'); if (tabs && kind !== 'quick') setTimeout(function () { tabs.scrollIntoView({ block: 'start' }); }, 30);
    } else {
      openModal(festivalHtml(festByKey(p[1])));
      var h = [].filter.call(modalBody.querySelectorAll('h3.tu-fp-h'), function (x) { return x.textContent.indexOf(FP_HEAD[kind]) === 0; })[0];
      if (h) { h.classList.add('is-focus'); setTimeout(function () { h.scrollIntoView({ block: 'start' }); }, 30); }
    }
  }
  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-guide]');
    if (g) { e.stopPropagation(); openPicker(g.getAttribute('data-guide')); return; }
    var pk = e.target.closest('[data-pick]');
    if (pk) { if (GD === 'A') pickPanel.hidden = true; openPicked(pk.getAttribute('data-pick'), pk.getAttribute('data-kind')); return; }
    if (e.target.closest('.tu-pick__x')) { pickPanel.hidden = true; document.querySelectorAll('[data-guide]').forEach(function (b) { b.classList.remove('is-on'); }); }
  }, true);
  document.addEventListener('input', function (e) {
    if (!e.target.classList.contains('tu-pick__q')) return;
    var q = e.target.value.trim().toLowerCase(), box = e.target.parentNode;
    box.querySelectorAll('[data-pick]').forEach(function (b) { b.parentNode.hidden = q && b.getAttribute('data-text').indexOf(q) < 0; });
    box.querySelectorAll('.tu-pick__groups section').forEach(function (s) { s.hidden = !s.querySelector('li:not([hidden])'); });
  });
  modal.addEventListener('close', function () { modal.classList.remove('tu-modal--pick'); });

  /* ---------- Monthly calendar ---------- */
  var first = parse(START), last = parse(END);
  var view = parse(TODAY < START ? START : TODAY > END ? END : TODAY);
  view.setDate(1);
  function renderCal() {
    var y = view.getFullYear(), m = view.getMonth();
    $('tu-cal-month').textContent = MONTHS[m] + ' ' + y;
    var html = WD.map(function (w) { return '<span class="tu-cal__wd" role="columnheader">' + w + '</span>'; }).join('');
    var lead = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
    for (var i = 0; i < lead; i++) html += '<span></span>';
    for (var d = 1; d <= days; d++) {
      var key = iso(new Date(y, m, d)), ev = BY_DAY[key] || [], cls = 'tu-cal__day';
      if (ev.some(function (x) { return x.kind === 'fest'; })) cls += ' is-fest';
      else if (ev.some(function (x) { return x.kind === 'vrat'; })) cls += ' is-vrat';
      else if (ev.length) cls += ' is-tithi';
      if (ev.length) cls += ' has-ev';
      if (key === TODAY) cls += ' is-today';
      var label = d + ' ' + MONTHS[m] + (ev.length ? ': ' + ev.map(function (x) { return x.name; }).join(', ') : '');
      var lbl = ev.length ? '<span class="tu-cal__lbl">' + esc(ev[0].short) + (ev.length > 1 ? ' <i>+' + (ev.length - 1) + '</i>' : '') + '</span>' : '';
      html += ev.length
        ? '<button type="button" class="' + cls + '" data-day="' + key + '" aria-label="' + esc(label) + '" title="' + esc(ev.map(function (x) { return x.name; }).join(', ')) + '"><span class="tu-cal__num">' + d + '</span>' + lbl + '</button>'
        : '<span class="' + cls + '"><span class="tu-cal__num">' + d + '</span></span>';
    }
    $('tu-cal-grid').innerHTML = html;
    /* this month's vrats and festivals, as a short list under the calendar */
    var rows = [];
    for (var dd = 1; dd <= days; dd++) {
      var k2 = iso(new Date(y, m, dd));
      (BY_DAY[k2] || []).forEach(function (x) { if (k2 >= TODAY) rows.push('<li><button type="button"' + refAttr(x) + '><b>' + dd + ' ' + MON[m] + '</b><span>' + esc(x.name) + '</span></button></li>'); });
    }
    $('tu-cal-list').innerHTML = rows.length ? rows.join('') : '<li class="tu-cal__none">No more vrats this month</li>';
    $('tu-cal-prev').disabled = y === first.getFullYear() && m === first.getMonth();
    $('tu-cal-next').disabled = y === last.getFullYear() && m === last.getMonth();
  }
  var calTouched = false;
  $('tu-cal-prev').addEventListener('click', function () { calTouched = true; view.setMonth(view.getMonth() - 1); renderCal(); });
  $('tu-cal-next').addEventListener('click', function () { calTouched = true; view.setMonth(view.getMonth() + 1); renderCal(); });
  $('tu-cal-grid').addEventListener('click', function (e) {
    var b = e.target.closest('[data-day]');
    if (!b) return;
    var key = b.getAttribute('data-day');
    openModal('<h2 id="tu-modal-title">' + esc(fmtLong(key)) + '</h2><ul class="tu-m-list">' +
      BY_DAY[key].map(function (x) { return '<li>' + (x.ref ? '<button type="button" class="tu-m-link"' + refAttr(x) + '>' + esc(x.name) + ' →</button>' : esc(x.name)) + '</li>'; }).join('') + '</ul>' +
      '<div class="tu-m-btns"><button type="button" class="tu-btn tu-btn--line" data-dics="' + key + '">' + icon('t-bell') + 'Remind Me</button></div>' +
      '<p class="tu-m-note">' + esc(NOTE) + '</p>');
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-dics]');
    if (b) { var k = b.getAttribute('data-dics'); ics(BY_DAY[k].map(function (x) { return x.name; }).join(' / '), k, ''); }
  });

  /* Festival photo: Admin → Tithi & Utsav → Festival card pictures wins; otherwise the built-in file */
  function festImg(f) {
    var A = ((window.SITE_CONTENT || {}).tithi || {}).festImages || {}, a = String(A[f.key] || '').trim();
    if (a && /^(assets|uploads)\/[\w\-./]+$/.test(a) && a.indexOf('..') === -1) return a;
    return f.img ? 'assets/images/tithi/' + f.img + '?v=3' : '';
  }
  /* ---------- Major festivals carousel ---------- */
  var track = $('tu-car');
  function renderCarousel() {
  track.innerHTML = FESTIVALS.filter(function (f) { return f.major; }).map(function (f) {
    var when = f.start ? ('0' + parse(f.start).getDate()).slice(-2) + (f.start.slice(5, 7) !== f.date.slice(5, 7) ? ' ' + MON[parse(f.start).getMonth()] : '') + ' – ' + fmt(f.date) : fmt(f.date);
    var C = (window.TU_FESTIVALS || {})[f.key] || {};
    return '<li><button type="button" class="tu-fc" data-open-festival="' + f.key + '">' +
      '<span class="tu-fc__img">' + (festImg(f) ? '<img src="' + esc(festImg(f)) + '" width="400" height="240" alt="" loading="lazy">'
        : '<span class="tu-fc__ph" style="background:linear-gradient(135deg,' + (C.a || '#F08A1C') + ',' + (C.b || '#8A2E0A') + ')"></span>') + '</span>' +
      '<span class="tu-fc__body"><b class="tu-fc__name">' + esc(f.name) + '</b><i class="tu-fc__div" aria-hidden="true"></i><span class="tu-fc__date">' + esc(when) + '</span></span></button></li>';
  }).join('');
  }
  document.querySelectorAll('[data-car]').forEach(function (b) {
    b.addEventListener('click', function () {
      var card = track.querySelector('li');
      var step = card ? card.getBoundingClientRect().width + 12 : 200;
      var dir = +b.getAttribute('data-car');
      var atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      if (dir > 0 && atEnd) track.scrollTo({ left: 0, behavior: 'smooth' });
      else if (dir < 0 && track.scrollLeft <= 4) track.scrollTo({ left: track.scrollWidth, behavior: 'smooth' });
      else track.scrollBy({ left: dir * step, behavior: 'smooth' });
    });
  });

  /* Major Hindu Festivals background: uploaded in Admin → Tithi & Utsav (built-in dark glow until then) */
  (function () {
    var c = ((window.SITE_CONTENT || {}).tithi || {}).festSection || {};
    var ok = function (p) { return /^(assets|uploads)\/[\w\-./]+(\?v=\d+)?$/.test(p) && p.indexOf('..') === -1; };
    /* the uploaded laptop and phone pictures until others are chosen in the admin */
    var img = String(c.bgImage || 'assets/images/tithi/fs-bg.jpg?v=2'), imgM = String(c.bgImageMobile || (c.bgImage ? '' : 'assets/images/tithi/fs-bg-m.jpg?v=2'));
    if (!ok(img)) return;
    var sec = $('tu-fs');
    /* full address: a url() inside a CSS variable would otherwise be read from the css/ folder */
    var abs = function (p) { return new URL(p, location.href).href; };
    sec.style.setProperty('--fs-bg', 'url("' + abs(img) + '")');
    if (imgM && ok(imgM)) sec.style.setProperty('--fs-bg-m', 'url("' + abs(imgM) + '")');
    sec.style.backgroundPosition = /^(center|top|bottom|left|right)$/.test(c.bgPosition) ? c.bgPosition : 'center';
    sec.style.backgroundSize = /^(cover|contain|auto)$/.test(c.bgSize) ? c.bgSize : 'cover';
    sec.classList.add('has-image');
  })();

  /* Top banner pictures: Admin → Tithi & Utsav (laptop and phone) */
  (function () {
    var c = ((window.SITE_CONTENT || {}).tithi || {}).hero || {};
    var ok = function (p) { return /^(assets|uploads)\/[\w\-./]+$/.test(p) && p.indexOf('..') === -1; };
    var d = String(c.image || ''), m = String(c.imageMobile || '');
    if (d && ok(d)) { $('tu-hero-img').src = d; if (!m) $('tu-hero-m').srcset = d; }
    if (m && ok(m)) $('tu-hero-m').srcset = m;
  })();

  /* Popular Vrat & Tithi background: uploaded in Admin → Tithi & Utsav */
  (function () {
    var c = ((window.SITE_CONTENT || {}).tithi || {}).vratSection || {};
    /* the approved background (Om, Swastik, Trishul, lotus, waves) until another is uploaded in the admin */
    var ok = function (p) { return /^(assets|uploads)\/[\w\-./]+$/.test(p) && p.indexOf('..') === -1; };
    var abs = function (p) { return new URL(p, location.href).href; };
    var img = String(c.bgImage || 'assets/images/tithi/vr-bg.jpg'), imgM = String(c.bgImageMobile || (c.bgImage ? '' : 'assets/images/tithi/vr-bg-m.jpg'));
    if (!ok(img)) return;
    var sec = $('tu-vr');
    sec.style.setProperty('--vr-bg', 'url("' + abs(img) + '")');
    if (imgM && ok(imgM)) sec.style.setProperty('--vr-bg-m', 'url("' + abs(imgM) + '")');
    sec.style.backgroundPosition = /^(center|top|bottom|left|right)$/.test(c.bgPosition) ? c.bgPosition : 'center';
    sec.style.backgroundSize = /^(cover|contain|auto)$/.test(c.bgSize) ? c.bgSize : 'cover';
    sec.classList.add('has-image');
  })();

  /* Puja CTA band: one full background picture from Admin → Tithi & Utsav (laptop + phone) */
  (function () {
    var c = ((window.SITE_CONTENT || {}).tithi || {}).ctaSection || {};
    var ok = function (p) { return /^(assets|uploads)\/[\w\-./]+$/.test(p) && p.indexOf('..') === -1; };
    var img = String(c.bgImage || '').trim(), imgM = String(c.bgImageMobile || '').trim();
    var sec = document.querySelector('.tu-cta');
    if (!sec || !(ok(img) || ok(imgM))) return;
    var abs = function (p) { return 'url("' + new URL(p, location.href).href + '")'; };
    sec.style.setProperty('--cta-bg', abs(ok(img) ? img : imgM));
    if (ok(imgM)) sec.style.setProperty('--cta-bg-m', abs(imgM));
    sec.classList.add('has-bg');
  })();

  initPlace();
})();
