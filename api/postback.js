const { clean, secretOk, rateLimited, clientIp, buildMessage, sendTelegram } = require('../lib/telegram');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (!['GET', 'POST'].includes(req.method)) return res.status(405).send('Method Not Allowed');
  if (rateLimited('postback', clientIp(req), 60)) return res.status(429).send('Too Many Requests');

  let body = {};
  if (req.method === 'POST' && req.body) {
    if (typeof req.body === 'object') body = req.body;
    else { try { body = JSON.parse(req.body); } catch { body = Object.fromEntries(new URLSearchParams(String(req.body))); } }
  }
  const q = { ...body, ...(req.query || {}) };
  const secret = process.env.POSTBACK_SECRET || '';
  if (secret && !secretOk(clean(q.key, 256), secret)) return res.status(401).send('Unauthorized');

  const text = buildMessage({
    offerId: clean(q.offer_id || q.id, 64),
    offerName: clean(q.offer_name, 200),
    payout: clean(q.payout, 32),
    source: clean(q.source, 100),
    sessionIp: clean(q.session_ip || q.ip, 64),
    when: clean(q.datetime || [q.date, q.time].filter(Boolean).join(' '), 64),
    subs: [q.aff_sub, q.aff_sub2, q.aff_sub3, q.aff_sub4, q.aff_sub5].map(v => clean(v, 100)),
  });
  const r = await sendTelegram(text);
  if (!r.ok) {
    if (r.missing) return res.status(500).json({ ok: false, error: 'Missing environment variables', missing: r.missing });
    return res.status(502).send('Telegram delivery failed');
  }
  return res.status(200).send('OK');
};
