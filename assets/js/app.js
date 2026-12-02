(function () {
  'use strict';

  var cfg = window.INVITE_CONFIG || {};
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var body = document.body;
  var intro = document.getElementById('intro');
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
        ? 'rgba(54,74,20,' + alpha.toFixed(3) + ')'
        : 'rgba(137,166,99,' + alpha.toFixed(3) + ')';
      ctx.arc(x, y, p.s, 0, Math.PI * 2);
      ctx.fill();
    }
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(W, H) * 0.30);
    g.addColorStop(0, 'rgba(247,250,242,0.95)');
    g.addColorStop(0.45, 'rgba(237,243,230,0.55)');
    g.addColorStop(1, 'rgba(237,243,230,0)');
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
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight;
    var offset = r.height < vh ? (vh - r.height) / 2 : Math.min(72, vh * 0.09);
    return Math.max(0, Math.round(window.scrollY + r.top - offset));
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
      window.scrollTo({ top: targetY(b), behavior: reduce ? 'auto' : 'smooth' });
      await wait(cfg.scrollTravel || 780);
      if (story.aborted) return;
      await wait(holdOf(b));
    }
    story.on = false;
  }

  /* the user always wins */
  function userInput() {
    if (story.started) abortStory();
    if (!opened) openIntro(true);
  }
  ['wheel', 'touchstart', 'touchmove', 'keydown', 'pointerdown'].forEach(function (ev) {
    window.addEventListener(ev, userInput, { passive: true });
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) abortStory();
  });

  /* ------------------------------------------------------------------ */
  /* intro                                                               */
  /* ------------------------------------------------------------------ */
  var opened = false;
  function openIntro(byGesture) {
    if (opened) return;
    opened = true;
    intro.classList.add('is-open');
    startVortex();
    if (byGesture) startMusic();

    setTimeout(function () { intro.classList.add('is-entering'); }, 1150);
    setTimeout(function () {
      intro.classList.add('is-done');
      body.classList.remove('is-locked');
      body.classList.add('is-started');
      stopVortex();
      document.querySelector('.hero').classList.add('is-in');
      observeBeats();
      if (cfg.autoplay !== false && !reduce) {
        story.started = true;
        setTimeout(runStory, 900);
      }
    }, 1900);
  }

  /* ------------------------------------------------------------------ */
  /* reveal on scroll                                                    */
  /* ------------------------------------------------------------------ */
  function observeBeats() {
    if (!('IntersectionObserver' in window)) {
      beats.forEach(function (b) { b.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) e.target.classList.add('is-in');
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -10% 0px' });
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

  if (reduce) {
    openIntro(false);
    setTimeout(function () { beats.forEach(function (b) { b.classList.add('is-in'); }); }, 0);
  } else {
    setTimeout(function () { openIntro(false); }, cfg.introDelay || 1600);
  }
})();
