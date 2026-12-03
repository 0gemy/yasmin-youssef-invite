/* Counts an open of the invitation. Sends nothing the guest typed: no cookies, no ids. */
(function () {
  var API = 'https://yasmin-youssef-invite.vercel.app/api/open';
  try {
    var payload = JSON.stringify({ lang: navigator.language || '', ref: document.referrer || '' });
    if (navigator.sendBeacon) {
      navigator.sendBeacon(API, new Blob([payload], { type: 'text/plain' }));
    } else {
      fetch(API, { method: 'POST', body: payload, keepalive: true, headers: { 'content-type': 'text/plain' } });
    }
  } catch (e) {}
})();
