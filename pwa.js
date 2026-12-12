/* Shared by every ApriCode page: auto-updates, "new version" banner, install button. */
(function () {
  if (!('serviceWorker' in navigator)) return;
  var had = !!navigator.serviceWorker.controller;

  // A new service worker just took over: offer a one-tap reload.
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (!had) { had = true; return; }
    if (document.getElementById('upd')) return;
    var d = document.createElement('div');
    d.id = 'upd';
    d.setAttribute('role', 'button');
    d.textContent = '\u2728 New version ready \u2014 tap to update';
    d.style.cssText = 'position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:9999;background:linear-gradient(135deg,#ff5d8f,#ff9a3c);color:#fff;font:700 15px Poppins,system-ui,sans-serif;padding:12px 20px;border-radius:999px;box-shadow:0 10px 28px rgba(255,93,143,.45);cursor:pointer;white-space:nowrap';
    d.onclick = function () { location.reload(); };
    document.body.appendChild(d);
  });

  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (r) {
      // Look for a new version whenever the app is opened again, and every 10 minutes.
      document.addEventListener('visibilitychange', function () { if (!document.hidden) r.update(); });
      setInterval(function () { r.update(); }, 600000);
    }).catch(function () {});
  });
})();

/* Install button (only on pages that have #inst, i.e. the home page). */
(function () {
  var b = document.getElementById('inst'), h = document.getElementById('insthint');
  if (!b) return;
  var done = false, dip = null;
  try { done = localStorage.getItem('ff_inst') === '1'; } catch (x) {}
  function mark() { try { localStorage.setItem('ff_inst', '1'); } catch (x) {} }
  var standalone = window.navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  if (standalone) { done = true; mark(); }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); dip = e; if (!done) b.style.display = 'block';
  });
  b.addEventListener('click', function () {
    if (!dip) return;
    dip.prompt();
    dip.userChoice.then(function (r) {
      dip = null; b.style.display = 'none';
      if (r && r.outcome === 'accepted') mark();
    }, function () {});
  });
  window.addEventListener('appinstalled', function () { b.style.display = 'none'; mark(); });
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (ios && !standalone && h) h.style.display = 'block';
})();

/* ------------------------------------------------------------------
   TEMPORARY NAME GATE
   Every player must write a name before playing. The name is kept on the
   phone (so it is asked only once) and sent to the place you choose below.
   - Change "version" to ask EVERYONE for their name again.
   - Set enabled to false (or an end date in "until") to switch it off.
------------------------------------------------------------------- */
(function () {
  var CFG = {
    enabled: false,  // false = never ask for a name (turned off in version 20)
    until: '',       // optional last day, e.g. '2026-12-31' (nobody is asked after it)
    version: 3,      // change this number (3 -> 4 ...) and every player is asked again
    // SheetDB (Google Sheet) address. The sheet's first row must be: name | id | time | page
    sheetdb: 'https://sheetdb.io/api/v1/gadelfd8mgqqh',
    // Option A: any web address that accepts a JSON POST (Formspree, Firebase, your own server...)
    endpoint: '',
    // Option B: a Google Form (no Apps Script, no extra permissions needed)
    form: { url: '', name: '', id: '' }   // url = the form's .../formResponse address, name/id = its entry.123456 field names
  };
  if (!CFG.enabled) return;
  if (CFG.until && new Date() > new Date(CFG.until + 'T23:59:59')) return;

  var KEY = 'ap_name_v' + CFG.version;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function configured() { return !!(CFG.sheetdb || CFG.endpoint || (CFG.form && CFG.form.url && CFG.form.name)); }

  function post(rec) {
    var jobs = [];
    if (CFG.sheetdb) {
      jobs.push(fetch(CFG.sheetdb, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data: { name: rec.name, id: rec.id, time: rec.time, page: rec.page } }) })
        .then(function (r) { if (!r.ok) throw new Error('sheetdb ' + r.status); }));
    }
    if (CFG.endpoint) {
      jobs.push(fetch(CFG.endpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(rec) }));
    }
    if (CFG.form && CFG.form.url && CFG.form.name) {
      var b = new URLSearchParams();
      b.append(CFG.form.name, rec.name);
      if (CFG.form.id) b.append(CFG.form.id, rec.id);
      jobs.push(fetch(CFG.form.url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: b.toString() }));
    }
    return Promise.all(jobs);
  }
  // If the phone is offline the name waits and is sent the next time the app opens.
  function flush() {
    if (!configured()) return;
    var list = []; try { list = JSON.parse(get('ap_pending') || '[]'); } catch (e) {}
    if (!list.length) return;
    set('ap_pending', '[]');
    list.forEach(function (rec) {
      post(rec).catch(function () {
        var p = []; try { p = JSON.parse(get('ap_pending') || '[]'); } catch (e) {}
        p.push(rec); set('ap_pending', JSON.stringify(p));
      });
    });
  }
  function queue(rec) {
    var p = []; try { p = JSON.parse(get('ap_pending') || '[]'); } catch (e) {}
    p.push(rec); set('ap_pending', JSON.stringify(p)); flush();
  }

  if (get(KEY)) { flush(); return; }

  var css = document.createElement('style');
  css.textContent =
    '#apgate{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;' +
    'background:linear-gradient(160deg,#fff1e4,#ffd6e0);font-family:Poppins,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#3b2340;-webkit-user-select:auto;user-select:auto;touch-action:auto;overflow:hidden}' +
    '#apgate:before,#apgate:after{content:"";position:absolute;width:60vmax;height:60vmax;border-radius:50%;filter:blur(70px);opacity:.5;pointer-events:none}' +
    '#apgate:before{background:#ffb27f;top:-24vmax;left:-24vmax}#apgate:after{background:#ff7aa8;bottom:-28vmax;right:-24vmax}' +
    '#apgate .c{position:relative;z-index:1;width:100%;max-width:340px;background:rgba(255,255,255,.9);border:1px solid #fff;border-radius:30px;box-shadow:0 24px 60px rgba(80,30,90,.28);padding:26px 20px 20px;text-align:center;display:flex;flex-direction:column;gap:12px}' +
    '#apgate img{height:54px;width:auto;align-self:center;border-radius:14px}' +
    '#apgate h2{margin:0;font-size:28px;font-weight:800;letter-spacing:-.02em}' +
    '#apgate p{margin:0;font-weight:500;font-size:14.5px;color:#7d6476}' +
    '#apgate input{font:inherit;font-size:19px;font-weight:600;text-align:center;padding:14px;border:2px solid rgba(59,35,64,.12);background:#fff;border-radius:18px;outline:none;width:100%;box-sizing:border-box;color:#3b2340}' +
    '#apgate input:focus{border-color:#ff5d8f;box-shadow:0 0 0 4px rgba(255,93,143,.2)}' +
    '#apgate button{font:inherit;font-weight:700;font-size:18px;color:#fff;border:0;border-radius:18px;padding:15px;background:linear-gradient(135deg,#ff5d8f,#ff9a3c);box-shadow:0 8px 22px rgba(255,93,143,.38);cursor:pointer}' +
    '#apgate button:active{transform:scale(.96)}' +
    '#apgate small{font-weight:500;color:#7d6476;font-size:12px}' +
    '#aperr{min-height:18px;font-weight:600;font-size:14px;color:#d12b3c}';
  document.head.appendChild(css);

  var g = document.createElement('div');
  g.id = 'apgate';
  g.setAttribute('role', 'dialog');
  g.setAttribute('aria-modal', 'true');
  g.innerHTML =
    '<div class="c"><img src="logo.png" alt="ApriCode"><h2>Welcome! \uD83D\uDC4B</h2>' +
    '<p>Please write your name to start playing.</p>' +
    '<input id="apname" type="text" maxlength="30" placeholder="Your name" autocomplete="given-name" enterkeyhint="go">' +
    '<div id="aperr"></div><button id="apgo">Let\u2019s play</button>' +
    '<small>We save your name only to count how many people play.</small></div>';
  document.body.appendChild(g);

  var input = document.getElementById('apname'), err = document.getElementById('aperr');
  // keep typing from triggering game keys (e.g. Space)
  ['keydown', 'keyup', 'keypress'].forEach(function (t) { input.addEventListener(t, function (e) { e.stopPropagation(); }); });

  function go() {
    var name = input.value.replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30);
    if (name.length < 2) { err.textContent = 'Please write your name (at least 2 letters).'; input.focus(); return; }
    var id = get('ap_id') || (Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
    set('ap_id', id); set(KEY, name);
    queue({ name: name, id: id, time: new Date().toISOString(), page: location.pathname });
    g.remove(); css.remove();
  }
  document.getElementById('apgo').addEventListener('click', go);
  input.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
  setTimeout(function () { try { input.focus(); } catch (e) {} }, 300);
})();
