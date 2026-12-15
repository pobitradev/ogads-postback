module.exports = (req, res) => {
  const host = String(req.headers.host || 'your-project.vercel.app').replace(/[^a-zA-Z0-9.\-:]/g, '');
  const vars = ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID', 'POSTBACK_SECRET'];
  const rows = vars.map(v => {
    const set = Boolean(process.env[v]);
    return `<div class="row"><code>${v}</code><span class="badge ${set ? 'ok' : 'miss'}">${set ? 'SET ✓' : 'MISSING'}</span></div>`;
  }).join('');
  const template = `https://${host}/api/postback?key=YOUR_SECRET&offer_id={offer_id}&offer_name={offer_name}&payout={payout}&source={source}&session_ip={session_ip}&datetime={datetime}&aff_sub={aff_sub}&aff_sub2={aff_sub2}&aff_sub3={aff_sub3}&aff_sub4={aff_sub4}&aff_sub5={aff_sub5}`;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'");
  res.status(200).send(`<!doctype html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>OGAds Postback</title>
<style>*{box-sizing:border-box}body{margin:0;background:#1B1B1B;color:#F5F5F5;font-family:system-ui,sans-serif;padding:24px}main{max-width:760px;margin:0 auto;background:#262626;border:1px solid #3a3a3a;border-radius:16px;padding:24px}h1{font-size:22px;margin:0 0 6px}.sub{color:#bdbdbd;margin:0 0 20px}.row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 0;border-top:1px solid #3a3a3a}code{word-break:break-all}.badge{font-size:12px;padding:4px 10px;border-radius:999px;white-space:nowrap}.ok{background:#12351f;color:#4ade80}.miss{background:#3d1420;color:#fb7185}.tpl{background:#1B1B1B;border:1px solid #3a3a3a;border-radius:12px;padding:14px;word-break:break-all;font-size:13px;line-height:1.6}button{margin-top:14px;background:#22c55e;color:#06280f;border:0;border-radius:10px;padding:12px 18px;font-weight:700;cursor:pointer;width:100%}@media(min-width:640px){button{width:auto}}</style></head>
<body><main><h1>🟢 OGAds Postback চালু আছে</h1><p class="sub">Conversion এলে Telegram-এ notification যাবে। নিচে env var set আছে কিনা দেখো (value কখনো দেখানো হয় না)।</p>${rows}
<h2 style="font-size:16px;margin:22px 0 10px">OGAds-এ বসানোর URL</h2><div class="tpl" id="tpl">${template}</div>
<button onclick="navigator.clipboard.writeText(document.getElementById('tpl').textContent).then(()=>this.textContent='Copied ✓')">Copy URL</button>
<p class="sub" style="margin-top:16px">YOUR_SECRET-এর জায়গায় Vercel-এ বসানো POSTBACK_SECRET বসাও। Secret না বসালে URL থেকে <code>key=YOUR_SECRET&amp;</code> অংশটা বাদ দাও।</p></main></body></html>`);
};
