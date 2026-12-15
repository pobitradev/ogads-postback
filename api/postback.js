const crypto = require('crypto');
const hits = new Map();
function clean(v, max = 200) {
  if (v === undefined || v === null) return '';
  return String(v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
}
function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function rateLimited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter(t => now - t < 60000);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > 60;
}
function secretOk(given, expected) {
  const a = Buffer.from(given || '');
  const b = Buffer.from(expected || '');
  if (a.length !== b.length || b.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (!['GET', 'POST'].includes(req.method)) return res.status(405).send('Method Not Allowed');
  const ip = clean((req.headers['x-forwarded-for'] || '').split(',')[0] || req.socket?.remoteAddress || 'unknown', 64);
  if (rateLimited(ip)) return res.status(429).send('Too Many Requests');

  let body = {};
  if (req.method === 'POST' && req.body) {
    if (typeof req.body === 'object') body = req.body;
    else { try { body = JSON.parse(req.body); } catch { body = Object.fromEntries(new URLSearchParams(String(req.body))); } }
  }
  const q = { ...body, ...(req.query || {}) };
  const secret = process.env.POSTBACK_SECRET || '';
  if (secret && !secretOk(clean(q.key, 256), secret)) return res.status(401).send('Unauthorized');

  const token = process.env.TELEGRAM_BOT_TOKEN || '';
  const chatId = process.env.TELEGRAM_CHAT_ID || '';
  if (!token || !chatId) {
    const missing = [!token && 'TELEGRAM_BOT_TOKEN', !chatId && 'TELEGRAM_CHAT_ID'].filter(Boolean);
    return res.status(500).json({ ok: false, error: 'Missing environment variables', missing });
  }

  const offerId = clean(q.offer_id || q.id, 64);
  const offerName = clean(q.offer_name, 200);
  const payoutRaw = clean(q.payout, 32);
  const payoutNum = Number(payoutRaw);
  const payout = payoutRaw && Number.isFinite(payoutNum) ? '$' + payoutNum.toFixed(2) : (payoutRaw || '-');
  const source = clean(q.source, 100);
  const sessionIp = clean(q.session_ip || q.ip, 64);
  const when = clean(q.datetime || [q.date, q.time].filter(Boolean).join(' '), 64);
  const subs = [q.aff_sub, q.aff_sub2, q.aff_sub3, q.aff_sub4, q.aff_sub5].map(v => clean(v, 100));

  const lines = [
    '💰 <b>New OGAds Conversion!</b>',
    '',
    `🎯 <b>Offer:</b> ${esc(offerName || '-')}${offerId ? ` (ID: ${esc(offerId)})` : ''}`,
    `💵 <b>Payout:</b> ${esc(payout)}`,
  ];
  if (source) lines.push(`📍 <b>Source:</b> ${esc(source)}`);
  subs.forEach((s, i) => { if (s) lines.push(`🏷 <b>Sub${i + 1}:</b> ${esc(s)}`); });
  if (sessionIp) lines.push(`🌐 <b>IP:</b> ${esc(sessionIp)}`);
  if (when) lines.push(`🕐 <b>Time:</b> ${esc(when)}`);

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: lines.join('\n'), parse_mode: 'HTML', disable_web_page_preview: true }),
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (!r.ok) return res.status(502).send('Telegram delivery failed');
  } catch {
    return res.status(502).send('Telegram delivery failed');
  }
  return res.status(200).send('OK');
};
