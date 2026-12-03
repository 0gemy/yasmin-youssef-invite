(function () {
  'use strict';

  var cfg = window.INVITE_CONFIG || {};
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var body = document.body;
  var intro = document.getElementById('intro');
  var stage = document.getElementById('stage');
  var win = document.getElementById('window');
  var scroller = document.getElementById('scroller');
  var canvas = document.getElementById('vortex');
  var soundBtn = document.getElementById('sound');
  var audio = document.getElementById('music');
  var tz = cfg.timeZone || 'Africa/Cairo';
  var target = new Date(cfg.dateISO).getTime();

  /* ------------------------------------------------------------------ */
  /* digits + date                                                       */
  /* ------------------------------------------------------------------ */
  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; });
  }

  function renderDate() {
    var d = new Date(target);
    var dateText = new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric', month: 'long', year: 'numeric', timeZone: tz
    }).format(d);

    var parts = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz
    }).formatToParts(d).reduce(function (acc, p) { acc[p.type] = p.value; return acc; }, {});
    var hh = parseInt(parts.hour, 10) % 24;
    var mm = parseInt(parts.minute, 10);
    var h12 = hh % 12 === 0 ? 12 : hh % 12;
    var timeText = ar(h12) + (mm ? ':' + ar(String(mm).padStart(2, '0')) : '') +
      ' ' + (hh < 12 ? 'صباحًا' : 'مساءً');

    document.querySelectorAll('[data-date-text]').forEach(function (el) { el.textContent = dateText; });
    document.querySelectorAll('[data-time-text]').forEach(function (el) { el.textContent = timeText; });
  }

  /* ------------------------------------------------------------------ */
  /* countdown                                                           */
  /* ------------------------------------------------------------------ */
  var cd = {
    days: document.querySelector('[data-cd="days"]'),
    hours: document.querySelector('[data-cd="hours"]'),
    minutes: document.querySelector('[data-cd="minutes"]'),
    seconds: document.querySelector('[data-cd="seconds"]')
  };
  function pad(n) { return String(n).padStart(2, '0'); }
  function tick() {
    var diff = Math.max(0, target - Date.now());
    var s = Math.floor(diff / 1000);
    if (cd.days) cd.days.textContent = String(Math.floor(s / 86400));
    if (cd.hours) cd.hours.textContent = pad(Math.floor(s % 86400 / 3600));
    if (cd.minutes) cd.minutes.textContent = pad(Math.floor(s % 3600 / 60));
    if (cd.seconds) cd.seconds.textContent = pad(s % 60);
  }

  /* ------------------------------------------------------------------ */
  /* share                                                        */
  /* ------------------------------------------------------------------ */
  function setupActions() {
    var share = document.getElementById('share');
    if (share) {
      share.addEventListener('click', function () {
        var url = cfg.shareUrl || window.location.href;
        var text = (cfg.shareText ? cfg.shareText + '\n' : '') + url;
        window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* audio                                                               */
  /* ------------------------------------------------------------------ */
  var fadeRaf = null;
  function fadeTo(v, ms, done) {
    if (!audio) return;
    var from = audio.volume, start = performance.now();
    cancelAnimationFrame(fadeRaf);
    function step(now) {
      var k = Math.min(1, (now - start) / ms);
      audio.volume = Math.max(0, Math.min(1, from + (v - from) * k));
      if (k < 1) fadeRaf = requestAnimationFrame(step);
      else if (done) done();
    }
    fadeRaf = requestAnimationFrame(step);
  }
  function setSound(on) {
    if (!soundBtn) return;
    soundBtn.classList.toggle('is-on', !!on);
    soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    soundBtn.setAttribute('aria-label', on ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى');
  }
  function startMusic() {
    if (!audio) return;
    audio.muted = false;
    audio.volume = 0;
    var p = audio.play();
    if (p && p.then) {
      p.then(function () { fadeTo(0.4, 2600); setSound(true); })
       .catch(function () { audio.muted = true; setSound(false); });
    }
  }
  if (soundBtn) {
    soundBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (audio.paused) {
        audio.muted = false; audio.volume = 0;
        audio.play().then(function () { fadeTo(0.4, 900); setSound(true); })
          .catch(function () { setSound(false); });
      } else {
        fadeTo(0, 350, function () { audio.pause(); });
        setSound(false);
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* vortex                                                              */
  /* ------------------------------------------------------------------ */
  var ctx = canvas ? canvas.getContext('2d') : null;
  var W = 0, H = 0, DPR = 1, parts = [], raf = null, t0 = 0;

  function buildParticles() {
    var n = window.innerWidth < 640 ? 230 : 440;
    var maxR = Math.min(W, H) * 0.62;
    parts = [];
    for (var i = 0; i < n; i++) {
      parts.push({
        a: Math.random() * Math.PI * 2,
        r: 24 + Math.pow(Math.random(), 0.65) * maxR,
        w: 0.0035 + Math.random() * 0.011,
        s: 0.6 + Math.random() * 1.5,
        o: 0.10 + Math.random() * 0.45,
        d: Math.random()
      });
    }
  }
  function resizeCanvas() {
    if (!canvas) return;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    buildParticles();
  }
  function drawFrame(now) {
    if (!t0) t0 = now;
    var el = (now - t0) / 1000;
    var grow = Math.min(1, el / 1.7);
    ctx.clearRect(0, 0, W, H);
    var cx = W / 2, cy = H * 0.48;

    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.a += p.w * (0.6 + 1.6 / Math.max(1, p.r / 80));
      var rr = p.r * (0.55 + 0.45 * grow);
      var x = cx + Math.cos(p.a) * rr;
      var y = cy + Math.sin(p.a) * rr * 0.92;
      var alpha = p.o * (0.2 + 0.8 * grow) * (0.4 + 0.6 * (1 - rr / (Math.min(W, H) * 0.7)));
      ctx.beginPath();
      ctx.fillStyle = p.d > 0.62
        ? 'rgba(201,161,74,' + alpha.toFixed(3) + ')'
        : 'rgba(221,163,157,' + alpha.toFixed(3) + ')';
      ctx.arc(x, y, p.s, 0, Math.PI * 2);
      ctx.fill();
    }
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(W, H) * 0.30);
    g.addColorStop(0, 'rgba(255,246,226,0.9)');
    g.addColorStop(0.45, 'rgba(241,223,186,0.5)');
    g.addColorStop(1, 'rgba(241,223,186,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(W, H) * 0.30, 0, Math.PI * 2);
    ctx.fill();

    raf = requestAnimationFrame(drawFrame);
  }
  function startVortex() {
    if (!canvas || reduce) return;
    resizeCanvas();
    t0 = 0;
    if (!raf) raf = requestAnimationFrame(drawFrame);
  }
  function stopVortex() {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  }
  window.addEventListener('resize', function () {
    if (raf) { resizeCanvas(); }
  });

  /* ------------------------------------------------------------------ */
  /* story autoplay                                                      */
  /* ------------------------------------------------------------------ */
  var beats = Array.prototype.slice.call(document.querySelectorAll('[data-beat]'));
  var story = { on: false, aborted: false, timer: null, started: false };

  function holdOf(el) {
    var v = parseInt(el.getAttribute('data-hold'), 10);
    return isNaN(v) ? 1800 : v;
  }
  function targetY(el) {
    var vh = scroller.clientHeight;
    var offset = el.offsetHeight < vh ? (vh - el.offsetHeight) / 2 : 24;
    return Math.max(0, Math.round(el.offsetTop - offset));
  }
  function wait(ms) {
    return new Promise(function (resolve) {
      story.timer = setTimeout(resolve, ms);
    });
  }
  function abortStory() {
    if (!story.on) return;
    story.on = false;
    story.aborted = true;
    clearTimeout(story.timer);
  }
  async function runStory() {
    story.on = true;
    for (var i = 0; i < beats.length; i++) {
      if (story.aborted) return;
      var b = beats[i];
      b.classList.add('is-in');
      scroller.scrollTo({ top: targetY(b), behavior: reduce ? 'auto' : 'smooth' });
      await wait(cfg.scrollTravel || 780);
      if (story.aborted) return;
      var end = Date.now() + holdOf(b), ty = targetY(b);
      while (Date.now() < end) {
        await wait(250);
        /* a stray swipe or tap never stops the story: ease back to the beat */
        if (Date.now() - lastInput > 700 && Math.abs(scroller.scrollTop - ty) > 10) {
          scroller.scrollTo({ top: ty, behavior: reduce ? 'auto' : 'smooth' });
        }
      }
    }
    story.on = false;
  }

  /* the user always wins */
  var lastInput = 0;
  function userInput() {
    lastInput = Date.now();
    if (gateDone && envDone && !opened) openIntro(false);
  }
  ['wheel', 'touchstart', 'touchmove', 'keydown', 'pointerdown'].forEach(function (ev) {
    window.addEventListener(ev, userInput, { passive: true });
  });
  /* desktop: a wheel over the wings scrolls the window too */
  window.addEventListener('wheel', function (e) {
    if (win.classList.contains('is-live') && !scroller.contains(e.target)) scroller.scrollTop += e.deltaY;
  }, { passive: true });
  document.addEventListener('visibilitychange', function () {
    /* the story keeps its own clock; nothing to cancel */
  });

  /* ------------------------------------------------------------------ */
  /* intro                                                               */
  /* ------------------------------------------------------------------ */
  var opened = false;
  var gateDone = false;
  var envDone = false;
  /* camera: z0 shows the whole butterfly, z1 dives into the gap */
  function fitStage() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var z0 = Math.min(vw * 1.0 / 1072, vh * 0.95 / 1072);
    var z1 = Math.max(z0, Math.min(vw * 0.88 / 254, vh * 0.86 / 380));
    stage.style.setProperty('--z0', z0.toFixed(4));
    stage.style.setProperty('--z1', z1.toFixed(4));
  }
  window.addEventListener('resize', fitStage);
  fitStage();

  /* 1 folded butterfly -> 2 wings open -> 3 camera dives through the gap
     (time portal) -> 4 flash, the window opens out of the light */
  function openIntro(byGesture) {
    if (opened) return;
    opened = true;
    intro.classList.add('is-open');
    startVortex();
    if (byGesture) startMusic();

    setTimeout(function () { intro.classList.add('is-zoom'); }, reduce ? 50 : 2300);
    setTimeout(function () {
      intro.classList.add('is-flash');
      win.classList.add('is-expanded');
      intro.classList.add('is-expanded');
    }, reduce ? 100 : 4000);

    setTimeout(function () {
      win.classList.add('is-live');
      body.classList.remove('is-locked');
      body.classList.add('is-started');
      document.querySelector('.hero').classList.add('is-in');
      observeBeats();
      if (cfg.autoplay !== false && !reduce) {
        story.started = true;
        setTimeout(runStory, 900);
      }
    }, reduce ? 200 : 6000);
  }

  /* roses and petals drifting down over everything */
  (function falling() {
    var host = document.getElementById('ambient');
    if (!host || reduce) return;
    var cols = ['#F4C9C6', '#EBA3A8', '#FBD9D6', '#E39AA0'];
    for (var i = 0; i < 26; i++) {
      var rose = i % 6 === 0;
      var el = document.createElement('div');
      el.className = 'fall';
      var size = rose ? 26 + Math.random() * 16 : 14 + Math.random() * 14;
      var d = 9 + Math.random() * 10;
      el.style.setProperty('--l', (Math.random() * 100).toFixed(1) + '%');
      el.style.setProperty('--s', size.toFixed(1) + 'px');
      el.style.setProperty('--d', d.toFixed(1) + 's');
      el.style.setProperty('--dl', (-Math.random() * d).toFixed(1) + 's');
      el.style.setProperty('--x', (14 + Math.random() * 26).toFixed(0) + 'px');
      el.style.setProperty('--dx', ((Math.random() - .5) * 14).toFixed(1) + 'vw');
      el.innerHTML = rose
        ? '<svg viewBox="-20 -20 40 40"><use href="#rose"/></svg>'
        : '<svg viewBox="0 0 20 30" style="opacity:.92"><use href="#petal"/></svg>';
      host.appendChild(el);
    }
  })();

  /* ------------------------------------------------------------------ */
  /* reveal on scroll                                                    */
  /* ------------------------------------------------------------------ */
  (function maskNames() {
    var amb = document.getElementById('ambient');
    var els = Array.prototype.slice.call(document.querySelectorAll('.names, .duo__pt figcaption, .outro__names'));
    if (!amb || !els.length) return;
    var last = '';
    function upd() {
      var vh = window.innerHeight, vw = window.innerWidth, holes = [];
      els.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh || r.width < 4) return;
        holes.push([r.left - 10, r.top - 8, r.width + 20, r.height + 16]);
      });
      var key = holes.join('|');
      if (key === last) return;
      last = key;
      if (!holes.length) { amb.style.webkitMaskImage = amb.style.maskImage = 'none'; return; }
      var g = 'linear-gradient(#000,#000)';
      var imgs = [g], sizes = ['100% 100%'], pos = ['0 0'];
      holes.forEach(function (h) {
        imgs.push(g); sizes.push(h[2] + 'px ' + h[3] + 'px'); pos.push(h[0] + 'px ' + h[1] + 'px');
      });
      var set = function (k, v) { amb.style[k] = v; };
      set('webkitMaskImage', imgs.join(','));
      set('maskImage', imgs.join(','));
      set('webkitMaskSize', sizes.join(','));
      set('maskSize', sizes.join(','));
      set('webkitMaskPosition', pos.join(','));
      set('maskPosition', pos.join(','));
      set('webkitMaskRepeat', 'no-repeat');
      set('maskRepeat', 'no-repeat');
      set('webkitMaskComposite', 'xor');
      set('maskComposite', 'exclude');
    }
    setInterval(upd, 100);
  })();
  function observeBeats() {
    if (!('IntersectionObserver' in window)) {
      beats.forEach(function (b) { b.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) e.target.classList.add('is-in');
      });
    }, { root: scroller, threshold: 0.2, rootMargin: '0px 0px -10% 0px' });
    beats.forEach(function (b) { io.observe(b); });
  }

  /* ------------------------------------------------------------------ */
  /* boot                                                                */
  /* ------------------------------------------------------------------ */
  renderDate();
  tick();
  setInterval(tick, 1000);
  setupActions();
  setSound(false);

  /* the sound gate comes first: one tap turns the sound on (a tap is the
     only thing browsers accept for audio) and then the invitation opens. */
  var gate = document.getElementById('gate');
  function passGate(withSound) {
    if (gateDone) return;
    gateDone = true;
    if (withSound) startMusic();
    gate.classList.add('is-gone');
    body.classList.remove('is-gated');
    setTimeout(function () { gate.style.display = 'none'; }, 900);
    if (reduce) {
      envDone = true;
      openIntro(false);
      beats.forEach(function (b) { b.classList.add('is-in'); });
    } else {
      function afterEnvelope() {
        envDone = true;
        intro.classList.add('is-seen');
        setTimeout(function () { openIntro(false); }, 1100);
      }
      if (window.InviteEnvelope) window.InviteEnvelope.show(afterEnvelope);
      else { envDone = true; intro.classList.add('is-seen'); setTimeout(function () { openIntro(false); }, cfg.introDelay || 1600); }
    }
  }
  document.getElementById('gateSound').addEventListener('click', function (e) { e.stopPropagation(); passGate(true); });
  document.getElementById('gateSilent').addEventListener('click', function (e) { e.stopPropagation(); passGate(false); });
})();
