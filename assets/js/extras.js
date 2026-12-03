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
