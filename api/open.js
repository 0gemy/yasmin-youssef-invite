// Records one open of the invitation. Insert-only; reading is locked to the owner by database policy.
const SB = 'https://xeaaupzfmpydcdsepneq.supabase.co';
const KEY = 'sb_publishable_5aEyfa5IylaUxdnp62OD_w_UGasTs9P';

function dec(v) { try { return decodeURIComponent(v || ''); } catch (e) { return v || ''; } }

function device(ua) {
  ua = ua || '';
  let os = 'Unknown';
  if (/iPhone/.test(ua)) os = 'iPhone';
  else if (/iPad/.test(ua)) os = 'iPad';
  else if (/Android/.test(ua)) {
    const m = ua.match(/Android [\d.]+; ([^;)]+)/);
    os = 'Android' + (m && !/^K$/.test(m[1].trim()) ? ' (' + m[1].trim() + ')' : '');
  } else if (/Windows/.test(ua)) os = 'Windows';
  else if (/Mac OS X/.test(ua)) os = 'Mac';
  else if (/Linux/.test(ua)) os = 'Linux';
  let br = 'Browser';
  if (/FBAN|FBAV/.test(ua)) br = 'Facebook app';
  else if (/Instagram/.test(ua)) br = 'Instagram app';
  else if (/WhatsApp/.test(ua)) br = 'WhatsApp';
  else if (/EdgA?\//.test(ua)) br = 'Edge';
  else if (/SamsungBrowser/.test(ua)) br = 'Samsung Internet';
  else if (/OPR\//.test(ua)) br = 'Opera';
  else if (/CriOS|Chrome\//.test(ua)) br = 'Chrome';
  else if (/FxiOS|Firefox\//.test(ua)) br = 'Firefox';
  else if (/Safari\//.test(ua)) br = 'Safari';
  return os + ' · ' + br;
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'content-type');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  if (req.method !== 'POST') { res.statusCode = 405; return res.end(); }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};
  const ua = String(req.headers['user-agent'] || '').slice(0, 400);
  const row = {
    device: device(ua),
    ua: ua,
    city: dec(req.headers['x-vercel-ip-city']).slice(0, 80) || null,
    region: dec(req.headers['x-vercel-ip-country-region']).slice(0, 80) || null,
    country: dec(req.headers['x-vercel-ip-country']).slice(0, 8) || null,
    lang: String(body.lang || '').slice(0, 20) || null,
    ref: String(body.ref || '').slice(0, 200) || null
  };
  try {
    const r = await fetch(SB + '/rest/v1/invite_opens', {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(row)
    });
    res.statusCode = r.ok ? 204 : 502;
  } catch (e) { res.statusCode = 502; }
  res.end();
};
