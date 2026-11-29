/* =====================================================================
   TITHI & UTSAV page (tithi-utsav.html)
   All dates, timings and texts live in TU_DATA below, so they can later
   come from the admin panel (or a verified Panchang file) without
   touching the layout code.
   NOTE: the dates here are a working preview (worked out from new/full
   moon days) and must be checked against the Panchang before launch.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- Data ---------- */
  var NEW_MOON = ['2026-11-09', '2026-12-09', '2027-01-07', '2027-02-06', '2027-03-08', '2027-04-06', '2027-05-06', '2027-06-04',
    '2027-07-04', '2027-08-02', '2027-08-31', '2027-09-30', '2027-10-29', '2027-11-28', '2027-12-27'];
  var FULL_MOON = ['2026-11-24', '2026-12-24', '2027-01-22', '2027-02-20', '2027-03-22', '2027-04-20', '2027-05-20', '2027-06-19',
    '2027-07-18', '2027-08-17', '2027-09-15', '2027-10-15', '2027-11-14', '2027-12-13'];
  var SANKRANTI = [['2026-12-16', 'Dhanu Sankranti'], ['2027-01-14', 'Makar Sankranti'], ['2027-02-13', 'Kumbha Sankranti'],
    ['2027-03-15', 'Meena Sankranti'], ['2027-04-14', 'Mesha Sankranti'], ['2027-05-15', 'Vrishabha Sankranti'],
    ['2027-06-15', 'Mithuna Sankranti'], ['2027-07-16', 'Karka Sankranti'], ['2027-08-17', 'Simha Sankranti'],
    ['2027-09-17', 'Kanya Sankranti'], ['2027-10-17', 'Tula Sankranti'], ['2027-11-16', 'Vrishchika Sankranti'],
    ['2027-12-16', 'Dhanu Sankranti']];

  function shift(list, days, label) {
    return list.map(function (d) { return { date: addDays(d, days), label: label }; });
  }

  var VRATS = [
    { key: 'ekadashi', name: 'Ekadashi', icon: 'ic-ekadashi.jpg', kind: 'vrat',
      about: 'Ekadashi is the eleventh tithi of each lunar fortnight, dedicated to Lord Vishnu. Devotees fast from sunrise and break the fast (parana) the next morning.',
      dates: shift(NEW_MOON, 11, 'Shukla Paksha').concat(shift(FULL_MOON, 10, 'Krishna Paksha')) },
    { key: 'purnima', name: 'Purnima', icon: 'ic-purnima.jpg', kind: 'tithi',
      about: 'Purnima is the full moon day. It is considered auspicious for Satyanarayan Puja, charity and a holy bath.',
      dates: shift(FULL_MOON, 0, 'Full Moon') },
    { key: 'amavasya', name: 'Amavasya', icon: 'ic-amavasya.jpg', kind: 'tithi',
      about: 'Amavasya is the new moon day, observed for tarpan and prayers to the ancestors (Pitru).',
      dates: shift(NEW_MOON, 0, 'New Moon') },
    { key: 'pradosh', name: 'Pradosh Vrat', icon: 'ic-pradosh.jpg', kind: 'vrat',
      about: 'Pradosh Vrat falls on Trayodashi of each fortnight. Lord Shiva is worshipped in the evening twilight (Pradosh Kaal).',
      dates: shift(NEW_MOON, 12, 'Shukla Trayodashi').concat(shift(FULL_MOON, 12, 'Krishna Trayodashi')) },
    { key: 'sankashti', name: 'Sankashti Chaturthi', icon: 'ic-sankashti.jpg', kind: 'vrat',
      about: 'Sankashti Chaturthi is the Krishna Paksha Chaturthi dedicated to Lord Ganesha. The fast is broken after moonrise.',
      dates: shift(FULL_MOON, 3, 'Krishna Chaturthi') },
    { key: 'shivratri', name: 'Masik Shivratri', icon: 'ic-shivratri.jpg', kind: 'vrat',
      about: 'Masik Shivratri is the monthly night of Lord Shiva, observed on Krishna Paksha Chaturdashi.',
      dates: shift(NEW_MOON, -1, 'Krishna Chaturdashi') },
    { key: 'sankranti', name: 'Sankranti', icon: 'ic-sankranti.jpg', kind: 'tithi',
      about: 'Sankranti is the day the Sun moves into a new zodiac sign. Snan, daan and Surya puja are observed.',
      dates: SANKRANTI.map(function (s) { return { date: s[0], label: s[1] }; }) }
  ];

  var FESTIVALS = [
    { key: 'vivah-panchami', name: 'Vivah Panchami', date: '2026-12-14' },
    { key: 'gita-jayanti', name: 'Gita Jayanti', date: '2026-12-20' },
    { key: 'makar-sankranti', name: 'Makar Sankranti', date: '2027-01-14', img: 'fest-makar.jpg', major: true },
    { key: 'vasant-panchami', name: 'Vasant Panchami', date: '2027-02-11', img: 'fest-vasant.jpg', major: true },
    { key: 'mahashivratri', name: 'Mahashivratri', date: '2027-03-06', img: 'fest-shivratri.jpg', major: true },
    { key: 'holi', name: 'Holi', date: '2027-03-22', start: '2027-03-21', img: 'fest-holi.jpg', major: true },
    { key: 'chaitra-navratri', name: 'Chaitra Navratri begins', date: '2027-04-07' },
    { key: 'ram-navami', name: 'Ram Navami', date: '2027-04-15', img: 'fest-ramnavami.jpg', major: true },
    { key: 'hanuman-jayanti', name: 'Hanuman Jayanti', date: '2027-04-20' },
    { key: 'akshaya-tritiya', name: 'Akshaya Tritiya', date: '2027-05-09' },
    { key: 'guru-purnima', name: 'Guru Purnima', date: '2027-07-18' },
    { key: 'raksha-bandhan', name: 'Raksha Bandhan', date: '2027-08-17' },
    { key: 'janmashtami', name: 'Janmashtami', date: '2027-08-25', img: 'fest-janmashtami.jpg', major: true },
    { key: 'ganesh-chaturthi', name: 'Ganesh Chaturthi', date: '2027-09-04' },
    { key: 'sharad-navratri', name: 'Sharad Navratri begins', date: '2027-10-01' },
    { key: 'dussehra', name: 'Dussehra', date: '2027-10-10' },
    { key: 'karwa-chauth', name: 'Karwa Chauth', date: '2027-10-18' },
    { key: 'dhanteras', name: 'Dhanteras', date: '2027-10-27' },
    { key: 'diwali', name: 'Diwali', date: '2027-10-29', img: 'fest-diwali.jpg', major: true },
    { key: 'bhai-dooj', name: 'Bhai Dooj', date: '2027-10-31' },
    { key: 'chhath-puja', name: 'Chhath Puja', date: '2027-11-04' }
  ];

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

  var NOTE = 'Vrat and festival dates in these lists are a preview; they will soon be calculated for your location the same way as Today\'s Panchang.';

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

  var START = '2026-12-01', END = '2027-12-31';
  var TODAY = iso(new Date());

  VRATS.forEach(function (v) {
    v.dates = v.dates.filter(function (x) { return x.date >= '2026-11-29' && x.date <= END; })
      .sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  });
  function nextOf(list) {
    for (var i = 0; i < list.length; i++) if (list[i].date >= TODAY) return list[i];
    return list[list.length - 1];
  }

  /* All events by day, for the calendar */
  var BY_DAY = {};
  function addEvent(date, name, kind) { (BY_DAY[date] = BY_DAY[date] || []).push({ name: name, kind: kind }); }
  function buildByDay() {
    BY_DAY = {};
    VRATS.forEach(function (v) { v.dates.forEach(function (x) { addEvent(x.date, v.name + (x.label && v.key !== 'sankranti' ? ' (' + x.label + ')' : v.key === 'sankranti' ? ' – ' + x.label : ''), v.kind); }); });
    FESTIVALS.forEach(function (f) { addEvent(f.date, f.name, 'fest'); });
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
  function computeHighlight() {
    var moment = P.solveFor('sunRashi', 9, new Date(Date.UTC(2027, 0, 5)));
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
    HL = { moment: moment, day: obs, iso: isoOf(obs.date), punya: punya, maha: maha,
      tithi: obs.purnimanta.name + ' ' + obs.tithi[0].name };
    HIGHLIGHT.date = HL.iso;
    FESTIVALS.forEach(function (f) { if (f.key === HIGHLIGHT.key) f.date = HL.iso; });
  }
  function renderHighlight() {
    var d = HL.day.date;
    $('tu-hl-name').textContent = HIGHLIGHT.name;
    $('tu-hl-date').textContent = fmtLong(HL.iso);
    $('tu-hl-desc').textContent = HIGHLIGHT.desc;
    $('tu-hl-tithi').textContent = HL.tithi;
    $('tu-hl-muhurat').innerHTML = HL.punya ? esc(range(HL.punya, d)) + '<small>Punya Kaal</small>' : '—';
    $('tu-hl-sunrise').textContent = T(HL.day.sunrise, d);
    $('tu-hl-sunset').textContent = T(HL.day.sunset, d);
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

  function renderForPlace() {
    var ld = P.localDate(new Date(), PLACE.tz);
    TODAY = isoOf(ld);
    $('tu-today').textContent = fmtLong(TODAY);
    TODAY_P = P.day(ld.y, ld.m, ld.d, PLACE);
    renderPanchang();
    computeHighlight();
    renderHighlight();
    buildByDay();
    renderVrats();
    renderCarousel();
    renderCal();
    markCountry();
  }

  function festivalHtml(f, focus) {
    var h = f.key === HIGHLIGHT.key ? HIGHLIGHT : null;
    var html = '<h2 id="tu-modal-title">' + esc(f.name) + ' ' + parse(f.date).getFullYear() + '</h2>' +
      '<p class="tu-m-sub">' + esc(f.start ? fmtLong(f.start) + ' – ' + fmtLong(f.date) : fmtLong(f.date)) +
      (h ? ' · timings for ' + esc(placeLabel(PLACE)) : '') + '</p>';
    if (h && HL) {
      var d = HL.day.date;
      html += '<dl class="tu-m-facts">' +
        '<div><dt>Sankranti Moment</dt><dd>' + esc(T(HL.moment, d)) + '</dd></div>' +
        '<div><dt>Punya Kaal</dt><dd>' + esc(range(HL.punya, d)) + '</dd></div>' +
        '<div><dt>Maha Punya Kaal</dt><dd>' + esc(range(HL.maha, d)) + '</dd></div>' +
        '<div><dt>Tithi</dt><dd>' + esc(HL.tithi) + '</dd></div>' +
        '<div><dt>Sunrise / Sunset</dt><dd>' + esc(T(HL.day.sunrise, d) + ' / ' + T(HL.day.sunset, d)) + '</dd></div></dl>';
      var sections = {
        quick: '<h3>30-second guide</h3><p><b>Do:</b> ' + esc(h.quick.do.join(' · ')) + '</p><p><b>Avoid:</b> ' + esc(h.quick.avoid.join(' · ')) + '</p>',
        vidhi: '<h3>Puja Vidhi</h3><ol>' + h.vidhi.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>',
        samagri: '<h3>Puja Samagri checklist</h3>' + h.samagri.map(function (s) { return '<label class="tu-check"><input type="checkbox"> ' + esc(s) + '</label>'; }).join(''),
        katha: '<h3>Katha</h3><p>' + esc(h.katha) + '</p>',
        significance: '<h3>Significance</h3><p>' + esc(h.significance) + '</p>'
      };
      var order = ['quick', 'vidhi', 'samagri', 'katha', 'significance'];
      if (focus && sections[focus]) order = [focus].concat(order.filter(function (k) { return k !== focus; }));
      html += order.map(function (k) { return sections[k]; }).join('');
    } else {
      html += '<p>The full guide for ' + esc(f.name) + ' with tithi timings, puja muhurat, vidhi and samagri will be added here before the festival.</p>';
    }
    html += '<div class="tu-m-btns"><button type="button" class="tu-btn tu-btn--line" data-ics="' + esc(f.key) + '">' + icon('t-bell') + 'Remind Me</button>' +
      '<a class="tu-btn tu-btn--fill" href="services">Book a Puja' + icon('t-arrow') + '</a></div>' +
      (h ? '' : '<p class="tu-m-note">' + esc(NOTE) + '</p>');
    return html;
  }
  function festByKey(key) {
    if (key === 'hl') key = HIGHLIGHT.key;
    for (var i = 0; i < FESTIVALS.length; i++) if (FESTIVALS[i].key === key) return FESTIVALS[i];
    return { key: HIGHLIGHT.key, name: HIGHLIGHT.name, date: HIGHLIGHT.date };
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-open-festival],[data-remind],[data-guide],[data-ics]');
    if (!t) return;
    if (t.hasAttribute('data-open-festival')) openModal(festivalHtml(festByKey(t.getAttribute('data-open-festival'))));
    else if (t.hasAttribute('data-guide')) openModal(festivalHtml(festByKey('hl'), t.getAttribute('data-guide')));
    else {
      var f = festByKey(t.getAttribute('data-remind') || t.getAttribute('data-ics'));
      ics(f.name, f.start || f.date, f.name + ' – Hindu.International Tithi & Utsav');
    }
  });

  /* ---------- Popular Vrat & Tithi + Vrat lists ---------- */
  function vratHtml(v) {
    var n = nextOf(v.dates);
    var items = v.dates.filter(function (x) { return x.date >= START || x.date >= TODAY; });
    return '<h2 id="tu-modal-title">' + esc(v.name) + ' 2026 – 2027 Dates</h2>' +
      '<p class="tu-m-sub">' + esc(v.about) + '</p>' +
      '<p><b>Next ' + esc(v.name) + ':</b> ' + esc(fmtLong(n.date)) + (n.label ? ' (' + esc(n.label) + ')' : '') + '</p>' +
      '<ul class="tu-m-dates">' + items.map(function (x) {
        return '<li' + (x === n ? ' class="is-next"' : '') + '>' + esc(fmtLong(x.date)) + '<small>' + esc(x.label || '') + '</small></li>';
      }).join('') + '</ul>' +
      '<div class="tu-m-btns"><button type="button" class="tu-btn tu-btn--line" data-vics="' + v.key + '">' + icon('t-bell') + 'Remind Me (next ' + esc(v.name) + ')</button></div>' +
      '<p class="tu-m-note">' + esc(NOTE) + '</p>';
  }
  function vratByKey(k) { for (var i = 0; i < VRATS.length; i++) if (VRATS[i].key === k) return VRATS[i]; return null; }

  function renderVrats() {
  var ICONS = window.TU_ICONS || {};
  $('tu-vrats').innerHTML = VRATS.map(function (v) {
    return '<li><button type="button" class="tu-vc tu-vc--' + v.key + '" data-vrat="' + v.key + '">' +
      '<span class="tu-vc__icon"><img src="assets/images/tithi/vr-' + v.key + '.png?v=2" width="190" height="144" alt=""></span>' +
      '<b class="tu-vc__name">' + esc(v.name) + '</b><span class="tu-vc__next">Next: ' + esc(fmt(nextOf(v.dates).date)) + '</span>' +
      '<i class="tu-vc__go">' + icon('t-arrow') + '</i></button></li>';
  }).join('');

  $('tu-vlist').innerHTML = VRATS.map(function (v) {
    return '<li><button type="button" data-vrat="' + v.key + '">' +
      '<img src="assets/images/tithi/' + v.icon + '" width="112" height="96" alt="">' +
      '<b>' + esc(v.name) + ' 2026 – 2027</b><small>Next: ' + esc(fmt(nextOf(v.dates).date)) + '</small>' +
      icon('t-arrow') + '</button></li>';
  }).join('');
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-vrat]');
    if (b) { openModal(vratHtml(vratByKey(b.getAttribute('data-vrat')))); return; }
    var r = e.target.closest('[data-vics]');
    if (r) { var v = vratByKey(r.getAttribute('data-vics')); var n = nextOf(v.dates); ics(v.name, n.date, v.name + (n.label ? ' (' + n.label + ')' : '')); }
  });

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
      html += ev.length
        ? '<button type="button" class="' + cls + '" data-day="' + key + '" aria-label="' + esc(label) + '" title="' + esc(ev.map(function (x) { return x.name; }).join(', ')) + '">' + d + '</button>'
        : '<span class="' + cls + '">' + d + '</span>';
    }
    $('tu-cal-grid').innerHTML = html;
    $('tu-cal-prev').disabled = y === first.getFullYear() && m === first.getMonth();
    $('tu-cal-next').disabled = y === last.getFullYear() && m === last.getMonth();
  }
  $('tu-cal-prev').addEventListener('click', function () { view.setMonth(view.getMonth() - 1); renderCal(); });
  $('tu-cal-next').addEventListener('click', function () { view.setMonth(view.getMonth() + 1); renderCal(); });
  $('tu-cal-grid').addEventListener('click', function (e) {
    var b = e.target.closest('[data-day]');
    if (!b) return;
    var key = b.getAttribute('data-day');
    openModal('<h2 id="tu-modal-title">' + esc(fmtLong(key)) + '</h2><ul class="tu-m-list">' +
      BY_DAY[key].map(function (x) { return '<li>' + esc(x.name) + '</li>'; }).join('') + '</ul>' +
      '<div class="tu-m-btns"><button type="button" class="tu-btn tu-btn--line" data-dics="' + key + '">' + icon('t-bell') + 'Remind Me</button></div>' +
      '<p class="tu-m-note">' + esc(NOTE) + '</p>');
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-dics]');
    if (b) { var k = b.getAttribute('data-dics'); ics(BY_DAY[k].map(function (x) { return x.name; }).join(' / '), k, ''); }
  });

  /* ---------- Major festivals carousel ---------- */
  var track = $('tu-car');
  function renderCarousel() {
  track.innerHTML = FESTIVALS.filter(function (f) { return f.major; }).map(function (f) {
    var when = f.start ? parse(f.start).getDate() + ' – ' + fmt(f.date) : fmt(f.date);
    return '<li><button type="button" class="tu-fest" data-open-festival="' + f.key + '">' +
      '<img src="assets/images/tithi/' + f.img + '" width="290" height="138" alt="" loading="lazy">' +
      '<b>' + esc(f.name) + '</b><span>' + esc(when) + '</span></button></li>';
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

  /* Popular Vrat & Tithi background: uploaded in Admin → Tithi & Utsav */
  (function () {
    var c = ((window.SITE_CONTENT || {}).tithi || {}).vratSection || {};
    var img = String(c.bgImage || '');
    if (!/^(assets|uploads)\/[\w\-./]+$/.test(img) || img.indexOf('..') !== -1) return;
    var sec = $('tu-vr');
    sec.style.backgroundImage = 'url("' + img + '")';
    sec.style.backgroundPosition = /^(center|top|bottom|left|right)$/.test(c.bgPosition) ? c.bgPosition : 'center';
    sec.style.backgroundSize = /^(cover|contain|auto)$/.test(c.bgSize) ? c.bgSize : 'cover';
    sec.classList.add('has-image');
  })();

  initPlace();
})();
