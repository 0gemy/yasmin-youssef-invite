(function () {
  'use strict';
  var root = document.documentElement;

  /* ---- dark mode ---- */
  var tbtn = document.getElementById('theme');
  var meta = document.querySelector('meta[name="theme-color"]');
  function sync() {
    var d = root.classList.contains('dark');
    if (tbtn) tbtn.setAttribute('aria-pressed', d ? 'true' : 'false');
    if (meta) meta.setAttribute('content', d ? '#1B120C' : '#FBF3E1');
  }
  if (tbtn) tbtn.addEventListener('click', function () {
    var d = root.classList.toggle('dark');
    try { localStorage.setItem('invite.theme', d ? 'dark' : 'light'); } catch (e) {}
    sync();
  });
  sync();

  /* ---- save the invitation as an image ---- */
  var sbtn = document.getElementById('saveImg');
  var IMG = 'assets/img/invitation.jpg';
  function download(blob) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'invitation-yasmin-youssef.jpg';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  if (sbtn) sbtn.addEventListener('click', function () {
    fetch(IMG).then(function (r) { return r.blob(); }).then(function (blob) {
      var file = new File([blob], 'invitation-yasmin-youssef.jpg', { type: 'image/jpeg' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        return navigator.share({ files: [file] }).catch(function (e) {
          if (e && e.name === 'AbortError') return;
          download(blob);
        });
      }
      download(blob);
    }).catch(function () { window.open(IMG, '_blank'); });
  });
})();

/* ---- candle: burns down a little each day ---- */
(function () {
  var cfg = window.INVITE_CONFIG || {};
  var target = new Date(cfg.dateISO).getTime();
  var start = new Date(cfg.candleStartISO || '2026-12-02T18:00:00+02:00').getTime();
  var c = document.getElementById('candle');
  if (!c || !target) return;
  var wax = document.getElementById('candleWax'), top = document.getElementById('candleTop'),
      wick = document.getElementById('candleWick'), fl = document.getElementById('candleFlameG'),
      note = document.getElementById('candleNote');
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[d]; }); }
  function paint() {
    var left = target - Date.now();
    var f = Math.max(0, Math.min(1, left / (target - start)));
    var h = 12 + 68 * f, y = 140 - h;
    wax.setAttribute('y', y); wax.setAttribute('height', h);
    top.setAttribute('cy', y);
    wick.setAttribute('d', 'M30 ' + y + ' V' + (y - 8));
    fl.setAttribute('transform', 'translate(0 ' + (y - 60) + ')');
    c.classList.toggle('is-out', left <= 0);
    var days = Math.ceil(left / 86400000);
    if (note) note.textContent = left <= 0 ? 'جه يوم الفرح' : 'فاضل ' + ar(days) + ' يوم · والشمعة بتدوب كل يوم';
  }
  paint(); setInterval(paint, 60000);
})();

/* ---- sky: stars and clouds that follow the phone's tilt ---- */
(function () {
  var sky = document.getElementById('sky');
  if (!sky) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var layers = sky.querySelectorAll('.sky__l');
  function rnd(a, b) { return a + Math.random() * (b - a); }
  [[0, 22, 1.6], [1, 14, 2.4], [2, 8, 3.2]].forEach(function (c) {
    for (var i = 0; i < c[1]; i++) {
      var s = document.createElement('i'); s.className = 'star';
      s.style.cssText = 'left:' + rnd(0, 100).toFixed(1) + '%;top:' + rnd(0, 100).toFixed(1) + '%;--s:' + (c[2] * rnd(.6, 1.2)).toFixed(1) + 'px;--d:' + rnd(2.4, 5).toFixed(1) + 's;--dl:' + (-rnd(0, 5)).toFixed(1) + 's';
      layers[c[0]].appendChild(s);
    }
  });
  [[0, 3, 260], [1, 3, 320]].forEach(function (c) {
    for (var i = 0; i < c[1]; i++) {
      var d = document.createElement('i'); d.className = 'cloud';
      d.style.cssText = 'left:' + rnd(-10, 90).toFixed(0) + '%;top:' + rnd(0, 95).toFixed(0) + '%;--w:' + (c[2] * rnd(.8, 1.3)).toFixed(0) + 'px';
      layers[c[0]].appendChild(d);
    }
  });
  if (reduce) return;
  var tx = 0, ty = 0, rx = 0, ry = 0, raf = 0;
  function loop() {
    tx += (rx - tx) * .08; ty += (ry - ty) * .08;
    sky.style.setProperty('--tx', tx.toFixed(3)); sky.style.setProperty('--ty', ty.toFixed(3));
    raf = (Math.abs(rx - tx) + Math.abs(ry - ty) > .002) ? requestAnimationFrame(loop) : 0;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }
  function onTilt(e) {
    if (e.gamma == null) return;
    rx = Math.max(-1, Math.min(1, e.gamma / 28));
    ry = Math.max(-1, Math.min(1, ((e.beta || 0) - 45) / 28));
    kick();
  }
  var tiltOn = false;
  function enable() {
    if (tiltOn) return; tiltOn = true;
    window.addEventListener('deviceorientation', onTilt, true);
  }
  /* iPhones ask once, and only from a tap: the sound-gate buttons are that tap */
  function ask() {
    var D = window.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === 'function') {
      D.requestPermission().then(function (r) { if (r === 'granted') enable(); }).catch(function () {});
    } else enable();
  }
  ['gateSound', 'gateSilent'].forEach(function (id) {
    var b = document.getElementById(id); if (b) b.addEventListener('click', ask, { capture: true });
  });
  /* desktop: follow the pointer a little */
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch' || tiltOn) return;
    rx = (e.clientX / window.innerWidth - .5) * 2; ry = (e.clientY / window.innerHeight - .5) * 2; kick();
  }, { passive: true });
})();

/* ---- fold shut like a butterfly ---- */
(function () {
  var fold = document.getElementById('fold'), btn = document.getElementById('foldBtn'), again = document.getElementById('foldAgain');
  if (!fold || !btn) return;
  btn.addEventListener('click', function () {
    fold.classList.add('is-live');
    fold.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(function () { requestAnimationFrame(function () { fold.classList.add('is-closed'); }); });
  });
  if (again) again.addEventListener('click', function () {
    fold.classList.remove('is-closed');
    setTimeout(function () { fold.classList.remove('is-live'); fold.setAttribute('aria-hidden', 'true'); }, 1600);
  });
})();
