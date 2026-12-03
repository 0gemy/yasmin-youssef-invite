/* Envelope opening. The butterfly is the wax seal: pull it (or tap) and the envelope opens. */
(function () {
  'use strict';
  var env = document.getElementById('env');
  var seal = document.getElementById('envSeal');
  var box = document.getElementById('envBox');
  if (!env || !seal) return;
  var opened = false, drag = null, cb = null, auto = null;

  function open() {
    if (opened) return;
    opened = true;
    clearTimeout(auto);
    env.classList.remove('is-drag', 'is-release');
    env.classList.add('is-open');
    setTimeout(function () { env.classList.add('is-unfold'); }, 2000);
    setTimeout(function () { if (cb) cb(); }, 2500);
    setTimeout(function () { env.classList.add('is-gone'); }, 2700);
    setTimeout(function () { env.classList.remove('is-on'); env.setAttribute('aria-hidden', 'true'); }, 3800);
  }

  seal.addEventListener('pointerdown', function (e) {
    if (opened) return;
    drag = { x: e.clientX, y: e.clientY, moved: 0 };
    env.classList.add('is-drag');
    env.classList.remove('is-release');
    try { seal.setPointerCapture(e.pointerId); } catch (x) {}
    e.stopPropagation();
  });
  seal.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = Math.max(-20, e.clientY - drag.y);
    drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy));
    var cl = Math.max(-60, Math.min(60, dx));
    seal.style.setProperty('--sx', cl + 'px');
    seal.style.setProperty('--sy', Math.min(dy, 170) + 'px');
    seal.style.setProperty('--sr', (cl * 0.18) + 'deg');
    if (dy > 70) { drag = null; open(); }
  });
  function end() {
    if (!drag) return;
    var moved = drag.moved;
    drag = null;
    if (moved < 8) { open(); return; }          /* a tap opens it too */
    env.classList.remove('is-drag');
    env.classList.add('is-release');
    setTimeout(function () {
      env.classList.remove('is-release');
      seal.style.removeProperty('--sx'); seal.style.removeProperty('--sy'); seal.style.removeProperty('--sr');
    }, 400);
  }
  seal.addEventListener('pointerup', end);
  seal.addEventListener('pointercancel', end);
  seal.addEventListener('click', function (e) { if (e.detail === 0) open(); });
  seal.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  box.addEventListener('click', function (e) { if (e.target !== seal && !seal.contains(e.target)) open(); });

  window.InviteEnvelope = {
    show: function (done) {
      cb = done;
      env.classList.add('is-on');
      env.setAttribute('aria-hidden', 'false');
      auto = setTimeout(open, 45000);          /* never leave a guest stuck */
    }
  };
})();
