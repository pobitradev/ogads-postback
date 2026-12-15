# OGAds Postback → Telegram

OGAds-এ conversion এলে এই Vercel page-টা Telegram bot/channel-এ notification পাঠায়।

## ১) Vercel-এ Environment Variable বসাও

Vercel Dashboard → এই project (`ogads-postback`) → **Settings → Environment Variables** → নিচের ৩টা বসাও (Production), তারপর **Deployments → Redeploy** দাও:

| Name | Value |
|---|---|
| `TELEGRAM_BOT_TOKEN` | BotFather থেকে পাওয়া bot token |
| `TELEGRAM_CHAT_ID` | Channel/group/user-এর chat id (নিচে দেখো) |
| `POSTBACK_SECRET` | নিজের বানানো গোপন শব্দ (যেমন লম্বা random লেখা) — **বসানো উচিত**, না বসালে যে কেউ ভুয়া conversion পাঠাতে পারবে |

Token কখনো chat-এ বা code-এ দিও না — শুধু Vercel env-এ।

## ২) Chat ID কীভাবে পাবে

- **Channel:** bot-কে channel-এর **admin** বানাও, তারপর `TELEGRAM_CHAT_ID`-তে `@channelusername` বসাও (public channel হলে)। Private channel হলে `-100...` দিয়ে শুরু হওয়া numeric id লাগবে।
- **Group:** bot-কে group-এ যোগ করে group-এ একটা message দাও, তারপর browser-এ `https://api.telegram.org/bot<TOKEN>/getUpdates` খুললে `chat.id` দেখতে পাবে।
- **নিজের কাছে:** bot-কে `/start` পাঠিয়ে একই `getUpdates` থেকে নিজের id নাও।

## ৩) OGAds-এ Postback URL বসাও

OGAds → Tools → Postback URL-এ এই URL-টা বসাও (`YOUR-DOMAIN` আর `YOUR_SECRET` বদলে নাও):

```
https://YOUR-DOMAIN.vercel.app/api/postback?key=YOUR_SECRET&offer_id={offer_id}&offer_name={offer_name}&payout={payout}&source={source}&session_ip={session_ip}&datetime={datetime}&aff_sub={aff_sub}&aff_sub2={aff_sub2}&aff_sub3={aff_sub3}&aff_sub4={aff_sub4}&aff_sub5={aff_sub5}
```

## ৪) Test

সবচেয়ে সহজ: live page খোলো → **🧪 Test Notification** অংশে নিজের `POSTBACK_SECRET` বসাও → **Test Notification পাঠাও** button চাপ দাও। Telegram-এ TEST message এলে সব ঠিক আছে।

Browser URL দিয়েও test করা যায় (নিজের domain/secret বসিয়ে):

```
https://YOUR-DOMAIN.vercel.app/api/test?key=YOUR_SECRET
```

Env var না বসালে কোনটা missing সেটা নামসহ দেখাবে (value কখনো দেখায় না)।
