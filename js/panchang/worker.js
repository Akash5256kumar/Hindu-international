/* Works out vrat and festival dates away from the page (js/tithi.js asks for them), so the page
   never freezes while a year of dates is calculated. Same scripts, same results as on the page. */
self.window = self;
importScripts('astronomy.min.js?v=2.1.19', 'corr.js?v=jpl-20261130', 'engine.js?v=drik-20261209', 'vrats.js?v=vr3-20261210', 'festivals.js?v=fest3-20261209');
self.onmessage = function (e) {
  var d = e.data, v = null, f = null;
  try { v = self.PanchangVrats.list(d.place, d.from, d.to); } catch (x) { v = null; }
  try { f = self.PanchangFestivals.list(d.place, d.from, d.to); } catch (x) { f = null; }
  self.postMessage({ id: d.id, v: v, f: f });
};
