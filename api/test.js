const { clean, secretOk, rateLimited, clientIp, buildMessage, sendTelegram } = require('../lib/telegram');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (!['GET', 'POST'].includes(req.method)) return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  if (rateLimited('test', clientIp(req), 5)) return res.status(429).json({ ok: false, error: 'একটু অপেক্ষা করো — মিনিটে সর্বোচ্চ ৫টা test' });

  let body = {};
  if (req.method === 'POST' && req.body) {
    if (typeof req.body === 'object') body = req.body;
    else { try { body = JSON.parse(req.body); } catch { body = {}; } }
  }
  const given = clean(body.key || (req.query && req.query.key), 256);
  const secret = process.env.POSTBACK_SECRET || '';
  if (!secret) return res.status(500).json({ ok: false, error: 'POSTBACK_SECRET env var বসানো নেই' });
  if (!secretOk(given, secret)) return res.status(401).json({ ok: false, error: 'Secret ভুল হয়েছে' });

  const now = new Date().toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', hour12: true });
  const text = buildMessage({
    test: true,
    offerId: '12345',
    offerName: 'Test Offer (নমুনা)',
    payout: '1.50',
    source: 'test-button',
    subs: ['hello'],
    sessionIp: clientIp(req),
    when: now + ' (Dhaka)',
  });
  const r = await sendTelegram(text);
  if (!r.ok) {
    if (r.missing) return res.status(500).json({ ok: false, error: 'Missing environment variables', missing: r.missing });
    return res.status(502).json({ ok: false, error: 'Telegram-এ পাঠানো যায়নি — bot token / chat id / channel admin যাচাই করো' });
  }
  return res.status(200).json({ ok: true, message: 'Test notification পাঠানো হয়েছে — Telegram দেখো ✅' });
};
