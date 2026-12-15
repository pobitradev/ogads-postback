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
  res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
  res.status(200).send(`<!doctype html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>OGAds Postback</title>
<style>*{box-sizing:border-box}body{margin:0;background:#1B1B1B;color:#F5F5F5;font-family:system-ui,sans-serif;padding:20px 14px}main{max-width:760px;margin:0 auto;background:#262626;border:1px solid #3a3a3a;border-radius:16px;padding:24px}h1{font-size:22px;margin:0 0 6px}h2{font-size:16px;margin:24px 0 10px}.sub{color:#bdbdbd;margin:0 0 16px;line-height:1.6}.row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 0;border-top:1px solid #3a3a3a}code{word-break:break-all}.badge{font-size:12px;padding:4px 10px;border-radius:999px;white-space:nowrap}.ok{background:#12351f;color:#4ade80}.miss{background:#3d1420;color:#fb7185}.tpl{background:#1B1B1B;border:1px solid #3a3a3a;border-radius:12px;padding:14px;word-break:break-all;font-size:13px;line-height:1.6}button{margin-top:14px;background:#22c55e;color:#06280f;border:0;border-radius:10px;padding:13px 18px;font-weight:700;cursor:pointer;width:100%;font-size:15px}button:disabled{opacity:.55;cursor:wait}.copy{background:#333;color:#F5F5F5;border:1px solid #4a4a4a}.testbox{background:#1B1B1B;border:1px solid #5b2333;border-radius:14px;padding:16px}input{width:100%;background:#262626;border:1px solid #4a4a4a;border-radius:10px;color:#F5F5F5;padding:13px;font-size:15px;outline:none}input:focus{border-color:#22c55e}#result{margin-top:12px;line-height:1.6;display:none}.good{color:#4ade80}.bad{color:#fb7185}@media(min-width:640px){button{width:auto}.testbox button{width:100%}}</style></head>
<body><main><h1>🟢 OGAds Postback চালু আছে</h1><p class="sub">Conversion এলে Telegram-এ সুন্দর notification যাবে। Env var set আছে কিনা নিচে দেখো (value কখনো দেখানো হয় না)।</p>${rows}
<h2>🧪 Test Notification</h2>
<div class="testbox"><p class="sub" style="margin-bottom:12px">Vercel-এ বসানো <b>POSTBACK_SECRET</b> এখানে বসিয়ে button চাপ দাও — Telegram-এ একটা TEST message যাবে। Secret কোথাও save হয় না।</p>
<input type="password" id="secret" placeholder="POSTBACK_SECRET বসাও" autocomplete="off">
<button id="testBtn" onclick="sendTest()">🧪 Test Notification পাঠাও</button>
<div id="result"></div></div>
<h2>🔗 OGAds-এ বসানোর URL</h2><div class="tpl" id="tpl">${template}</div>
<button class="copy" onclick="navigator.clipboard.writeText(document.getElementById('tpl').textContent).then(()=>this.textContent='Copied ✓')">Copy URL</button>
<p class="sub" style="margin-top:16px">YOUR_SECRET-এর জায়গায় Vercel-এ বসানো POSTBACK_SECRET বসাও।</p></main>
<script>
async function sendTest(){
  var btn=document.getElementById('testBtn'),out=document.getElementById('result'),key=document.getElementById('secret').value.trim();
  out.style.display='block';
  if(!key){out.className='bad';out.textContent='আগে secret বসাও।';return;}
  btn.disabled=true;btn.textContent='পাঠাচ্ছি…';out.className='';out.textContent='';
  try{
    var r=await fetch('/api/test',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:key})});
    var d=await r.json().catch(function(){return{};});
    out.className=d.ok?'good':'bad';
    out.textContent=d.ok?d.message:('হয়নি: '+(d.error||r.status));
  }catch(e){out.className='bad';out.textContent='হয়নি: network সমস্যা, আবার চেষ্টা করো।';}
  btn.disabled=false;btn.textContent='🧪 Test Notification পাঠাও';
}
document.getElementById('secret').addEventListener('keydown',function(e){if(e.key==='Enter')sendTest();});
</script></body></html>`);
};
