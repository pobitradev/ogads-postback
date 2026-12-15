const crypto = require('crypto');

function clean(v, max = 200) {
  if (v === undefined || v === null) return '';
  return String(v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
}
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function secretOk(given, expected) {
  const a = Buffer.from(given || '');
  const b = Buffer.from(expected || '');
  if (a.length !== b.length || b.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}
const buckets = new Map();
function rateLimited(bucket, ip, limit) {
  const key = bucket + ':' + ip;
  const now = Date.now();
  const arr = (buckets.get(key) || []).filter(t => now - t < 60000);
  arr.push(now);
  buckets.set(key, arr);
  if (buckets.size > 5000) buckets.clear();
  return arr.length > limit;
}
function clientIp(req) {
  return clean((req.headers['x-forwarded-for'] || '').split(',')[0] || req.socket?.remoteAddress || 'unknown', 64);
}

function buildMessage(d) {
  const payoutNum = Number(d.payout);
  const payout = d.payout && Number.isFinite(payoutNum) ? '$' + payoutNum.toFixed(2) : (d.payout || '-');
  const lines = [];
  if (d.test) {
    lines.push('🧪 <b>TEST NOTIFICATION</b> 🧪');
    lines.push('<i>এটা শুধু test — আসল conversion না</i>');
  } else {
    lines.push('🎉 <b>নতুন Conversion এসেছে!</b> 🎉');
  }
  lines.push('━━━━━━━━━━━━━━');
  lines.push('');
  lines.push(`💰 <b>Payout:  ${esc(payout)}</b>`);
  lines.push('');
  if (d.offerName) lines.push(`🎯 <b>Offer:</b>  ${esc(d.offerName)}`);
  if (d.offerId) lines.push(`🆔 <b>Offer ID:</b>  <code>${esc(d.offerId)}</code>`);
  if (d.source) lines.push(`🌐 <b>Source:</b>  ${esc(d.source)}`);
  (d.subs || []).forEach((s, i) => { if (s) lines.push(`🔗 <b>Sub${i + 1}:</b>  <code>${esc(s)}</code>`); });
  if (d.sessionIp) lines.push(`📍 <b>IP:</b>  <code>${esc(d.sessionIp)}</code>`);
  if (d.when) lines.push(`🕐 <b>সময়:</b>  ${esc(d.when)}`);
  lines.push('');
  lines.push('━━━━━━━━━━━━━━');
  lines.push(d.test ? '✅ <b>সব ঠিক আছে — postback কাজ করছে!</b>' : '🏆 <b>OGAds • BulletCash</b>');
  return lines.join('\n');
}

async function sendTelegram(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN || '';
  const chatId = process.env.TELEGRAM_CHAT_ID || '';
  if (!token || !chatId) {
    const missing = [!token && 'TELEGRAM_BOT_TOKEN', !chatId && 'TELEGRAM_CHAT_ID'].filter(Boolean);
    return { ok: false, status: 500, missing };
  }
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true }),
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (!r.ok) return { ok: false, status: 502 };
  } catch {
    return { ok: false, status: 502 };
  }
  return { ok: true };
}

module.exports = { clean, esc, secretOk, rateLimited, clientIp, buildMessage, sendTelegram };
