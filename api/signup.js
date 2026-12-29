/*
  CAPYBARA UPRISING — BETA SIGN UP ENDPOINT (Vercel Serverless Function)
  ------------------------------------------------------------------------
  Receives a sign up from the landing page form and saves it to a Google
  Sheet through a Google Apps Script Web App URL stored in:

      GOOGLE_SHEET_WEBHOOK_URL   (Vercel > Project > Settings > Environment Variables)

  No secrets live in this file or in the repository.
*/

'use strict';

var ALLOWED_SOURCES = [
  'TikTok', 'YouTube', 'YouTube Shorts', 'Instagram', 'Facebook',
  'X (Twitter)', 'Discord', 'Reddit', 'A friend or family',
  'Search engine', 'Somewhere else'
];

function send(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function clean(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function readBody(req) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      try { return JSON.parse(req.body); } catch (err) { return null; }
    }
    if (Buffer.isBuffer(req.body)) {
      try { return JSON.parse(req.body.toString('utf8')); } catch (err) { return null; }
    }
    if (typeof req.body === 'object') return req.body;
  }
  if (typeof req.on !== 'function') return Promise.resolve(null);
  return new Promise(function (resolve) {
    var data = '';
    req.on('data', function (chunk) {
      data += chunk;
      if (data.length > 50000) {
        try { req.destroy(); } catch (err) { /* ignore */ }
        resolve(null);
      }
    });
    req.on('end', function () {
      try { resolve(JSON.parse(data || '{}')); } catch (err) { resolve(null); }
    });
    req.on('error', function () { resolve(null); });
  });
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { ok: false, error: 'Method not allowed' });
  }

  // Only accept browser posts from this site (or direct server tests with no Origin).
  var origin = req.headers.origin;
  var host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  if (origin && host) {
    try {
      var originHost = new URL(origin).host;
      var isLocal = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(originHost);
      if (originHost !== host && !isLocal) {
        return send(res, 403, { ok: false, error: 'Forbidden' });
      }
    } catch (err) {
      return send(res, 403, { ok: false, error: 'Forbidden' });
    }
  }

  var body = await readBody(req);
  if (!body || typeof body !== 'object') {
    return send(res, 400, { ok: false, error: 'Invalid request body' });
  }

  // Hidden honeypot field filled in = bot. Pretend it worked, save nothing.
  if (clean(body.company, 100)) {
    return send(res, 200, { ok: true });
  }

  var name = clean(body.name, 80);
  var email = clean(body.email, 160).toLowerCase();
  var phone = clean(body.phone, 24);
  var source = clean(body.source, 80);

  if (name.length < 2) {
    return send(res, 400, { ok: false, error: 'Please add your name' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return send(res, 400, { ok: false, error: 'Please add a valid email address' });
  }
  if (!source || ALLOWED_SOURCES.indexOf(source) === -1) {
    return send(res, 400, { ok: false, error: 'Please choose where you found out about us' });
  }
  if (phone) {
    var digits = phone.replace(/\D/g, '');
    var charsOk = /^[+\d\s().-]+$/.test(phone);
    if (!charsOk || digits.length < 7 || digits.length > 15) {
      return send(res, 400, { ok: false, error: 'Please check the phone number' });
    }
  }

  var webhook = (process.env.GOOGLE_SHEET_WEBHOOK_URL || '').trim();
  if (!webhook) {
    return send(res, 503, { ok: false, error: 'Sign up service is not configured yet' });
  }

  var controller = new AbortController();
  var timer = setTimeout(function () { controller.abort(); }, 9000);

  try {
    var sheetRes = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        name: name,
        email: email,
        phone: phone,
        source: source,
        submittedAt: new Date().toISOString(),
        page: 'beta-landing'
      }),
      redirect: 'follow',
      signal: controller.signal
    });

    if (!sheetRes.ok) {
      throw new Error('Sheet webhook responded with HTTP ' + sheetRes.status);
    }

    var sheetData = null;
    try { sheetData = await sheetRes.json(); } catch (err) { /* non JSON is okay if HTTP was ok */ }
    if (sheetData && sheetData.ok === false) {
      throw new Error(sheetData.error || 'Sheet webhook rejected the sign up');
    }

    return send(res, 200, { ok: true });
  } catch (err) {
    if (typeof console !== 'undefined' && console.error) {
      console.error('[beta-signup] could not save sign up:', err && err.message ? err.message : err);
    }
    return send(res, 502, { ok: false, error: 'Could not save your sign up right now' });
  } finally {
    clearTimeout(timer);
  }
};
