/* SCORM-1.2-Anbindung für Moodle.
   - meldet sich einmal beim LMS an (LMSInitialize) und am Ende ab (LMSFinish)
   - merkt sich die besuchten Seiten (cmi.suspend_data) und die letzte Seite (cmi.core.lesson_location)
   - Status: "incomplete" beim ersten Öffnen, "completed", sobald alle Seiten geöffnet wurden
   Ohne LMS (z. B. lokal geöffnet) läuft das E-Learning ganz normal, nur ohne Fortschrittsmeldung. */
(function () {
  'use strict';

  var SEITEN = ['index.html', 'unternehmen.html', 'kapitel-1.html', 'kapitel-2.html', 'kapitel-3.html', 'kapitel-4.html', 'kapitel-5.html'];

  function apiSuchen(w) {
    for (var i = 0; w && i < 10; i++) {
      try { if (w.API) return w.API; } catch (e) { return null; }
      if (w.parent === w) break;
      w = w.parent;
    }
    return null;
  }
  var api = (window.parent !== window && apiSuchen(window.parent)) || (window.opener && apiSuchen(window.opener)) || null;
  var aktiv = false;
  if (api) {
    try { aktiv = String(api.LMSInitialize('')) === 'true'; } catch (e) { aktiv = false; }
  }

  function lesen(k) {
    if (!aktiv) return '';
    try { return String(api.LMSGetValue(k) || ''); } catch (e) { return ''; }
  }
  function schreiben(k, v) {
    if (!aktiv) return;
    try { api.LMSSetValue(k, v); } catch (e) { /* ignorieren */ }
  }
  function speichern() {
    if (!aktiv) return;
    try { api.LMSCommit(''); } catch (e) { /* ignorieren */ }
  }

  var startZeit = Date.now();
  var status = lesen('cmi.core.lesson_status');
  var fertig = status === 'completed' || status === 'passed';
  if (!fertig) schreiben('cmi.core.lesson_status', 'incomplete');

  var besucht = {};
  lesen('cmi.suspend_data').split(',').forEach(function (s) {
    if (SEITEN.indexOf(s) >= 0) besucht[s] = true;
  });

  var start = lesen('cmi.core.lesson_location');
  if (SEITEN.indexOf(start) < 0) start = 'index.html';

  var rahmen = document.getElementById('inhalt');
  rahmen.addEventListener('load', function () {
    var name;
    try {
      name = rahmen.contentWindow.location.pathname.split('/').pop() || 'index.html';
      if (rahmen.contentDocument && rahmen.contentDocument.title) document.title = rahmen.contentDocument.title;
    } catch (e) {
      return; // Seite außerhalb des Pakets
    }
    if (SEITEN.indexOf(name) < 0) return;
    besucht[name] = true;
    schreiben('cmi.core.lesson_location', name);
    schreiben('cmi.suspend_data', SEITEN.filter(function (s) { return besucht[s]; }).join(','));
    if (!fertig && SEITEN.every(function (s) { return besucht[s]; })) {
      schreiben('cmi.core.lesson_status', 'completed');
      fertig = true;
    }
    speichern();
  });
  rahmen.src = start;

  function dauer(ms) {
    var s = Math.floor(ms / 1000);
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    function zwei(n) { return (n < 10 ? '0' : '') + n; }
    return (h < 1000 ? ('000' + h).slice(-4) : String(h)) + ':' + zwei(m) + ':' + zwei(r);
  }

  var beendet = false;
  function beenden() {
    if (beendet || !aktiv) return;
    beendet = true;
    schreiben('cmi.core.session_time', dauer(Date.now() - startZeit));
    schreiben('cmi.core.exit', 'suspend');
    speichern();
    try { api.LMSFinish(''); } catch (e) { /* ignorieren */ }
  }
  window.addEventListener('pagehide', beenden);
  window.addEventListener('beforeunload', beenden);
  window.addEventListener('unload', beenden);
})();
