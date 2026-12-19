# হিসাব নিকাশ (Hisab Nikash)

দৈনন্দিন আয়-ব্যয়ের হিসাব রাখার অ্যাপ — সম্পূর্ণ বাংলা (বাংলা/English টগল সহ)।
লাইভ: https://hishab-nikash-production.up.railway.app

প্রত্যেকের আলাদা অ্যাকাউন্ট, লগইন শুধু Google দিয়ে। একজনের হিসাব অন্য কেউ
কখনো দেখতে পায় না। কোনো নমুনা ডেটা নেই — শুরু থেকে খালি।

## ফিচার

- **আয়/খরচ লেখা:** তারিখ, টাকা, খাত, নোট। খরচের ৩৯টি ও আয়ের ১৬টি খাত।
  দিন অনুযায়ী গ্রুপ করা তালিকা, মাসের মোট আয়/খরচ/সঞ্চয়।
- **AI দ্রুত লিখন:** লিখে বা মাইকে বলে হিসাব লেখা যায় — যেমন “আজ বাজারে
  ৫০০ টাকা খরচ”। অ্যাপ ফরমে বসিয়ে দেয়, ব্যবহারকারী যাচাই করে সংরক্ষণ করেন;
  নিজে থেকে কখনো সংরক্ষণ হয় না। বাংলা সংখ্যাও চলে (৫০০ → 500)।
- **শূন্য দিন:** যেদিন কোনো আয়-খরচ নেই, সেদিন “শূন্য দিন” হিসেবে চিহ্নিত
  করা যায় — তাহলে রিমাইন্ডার আসে না।
- **মাসের সারসংক্ষেপ ও তুলনা:** খাত অনুযায়ী বার চার্ট, এই মাস বনাম গত মাস
  (আয়/খরচ/সঞ্চয় ও খাতভিত্তিক পার্থক্য)।
- **AI পরামর্শ ও সতর্কতা:** মাসের আসল হিসাব থেকে নিয়মভিত্তিক পরামর্শ; কোনো
  খাত গত মাসের চেয়ে ৩০%-এর বেশি বাড়লে সতর্কতা। কোনো বাইরের AI API নেই —
  সব নিয়মভিত্তিক, তাই বিনামূল্যে চলে।
- **রিমাইন্ডার:** একদিনের বেশি হিসাব না লিখলে সকাল ৯টায় (Asia/Dhaka)
  নোটিফিকেশন; দিনে একটার বেশি নয়। ছুটে যাওয়া রিমাইন্ডার অ্যাপ খুললেই
  আসল সময়সহ দেখা যায়।
- **অফলাইন:** ইন্টারনেট ছাড়াও অ্যাপ খোলে, হিসাব লেখা যায় — লেখাগুলো
  জমা থাকে, ইন্টারনেট ফিরলেই সার্ভারে পাঠানো হয়।
- **ডার্ক/লাইট মোড**, বাংলা মোডে বাংলা সংখ্যা।
- **PWA:** ফোনের হোম স্ক্রিনে ইনস্টল করা যায় (manifest + service worker)।
- **অ্যাডমিন ড্যাশবোর্ড:** ব্যবহারকারীর সংখ্যা, সক্রিয়তা, রোল (user /
  support / admin), মেইনটেন্যান্স মোড, আর পুরো ডেটার ব্যাকআপ এক্সপোর্ট
  (শুধু স্থায়ী অ্যাডমিনের জন্য)।

## Stack

- **Backend:** Python FastAPI — একটাই সার্ভিস (API + স্ট্যাটিক ফ্রন্টএন্ড)
- **Database:** PostgreSQL (Railway); লোকাল ডেভে SQLite ফলব্যাক; SQLAlchemy
- **Frontend:** সাদা HTML/JS + Tailwind CDN (কোনো npm build নেই), PWA
- **Auth:** Google Sign-In (সার্ভারে টোকেন যাচাই) + নিজস্ব JWT (৩০ দিন)

## লোকালে চালানো

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn backend.app.main:app --host 0.0.0.0 --port 8000
```

ব্রাউজারে খুলুন: http://localhost:8000
`DATABASE_URL` না দিলে SQLite ফাইলে চলবে। Postgres ব্যবহার করতে:
`DATABASE_URL=postgresql+psycopg://user:pass@localhost:5432/hisab`

## টেস্ট

```bash
python -m pytest backend/tests/ -q
```

টেস্টে অস্থায়ী SQLite DB ব্যবহার হয় — আসল ডেটা ছোঁয় না।

## Deploy (Railway)

1. কোড GitHub রিপোজিটরিতে push করুন।
2. Railway-তে **New Project → Deploy from GitHub repo** দিয়ে রিপোজিটরি বেছে নিন।
3. প্রজেক্টে **+ New → Database → Add PostgreSQL** যোগ করুন এবং ওয়েব
   সার্ভিসের Variables-এ `DATABASE_URL=${{Postgres.DATABASE_URL}}` বসান।
   (ডাটাবেস না লিংক করলে অ্যাপ SQLite-এ চলবে, কিন্তু Railway-তে ফাইল স্থায়ী
   নয় — হিসাব হারিয়ে যাবে।)
4. নিচের environment variable-গুলো বসান।
5. Deploy শেষ হলে **Settings → Networking → Generate Domain** দিয়ে URL নিন।

## Environment variables

| নাম | কাজ | না থাকলে |
|---|---|---|
| `DATABASE_URL` | PostgreSQL সংযোগ | SQLite ফাইলে চলবে (Railway-তে স্থায়ী নয়) |
| `JWT_SECRET` | লগইন টোকেনে সই করার গোপন কথা (লম্বা এলোমেলো লেখা) | প্রতিবার সার্ভার চালু হলে সবাই লগআউট হয়ে যাবে |
| `GOOGLE_CLIENT_ID` | Google লগইনের OAuth Client ID | Google লগইন বোতাম দেখা যাবে না |
| `ADMIN_EMAIL` | স্থায়ী অ্যাডমিনের ইমেইল | কোডের ডিফল্ট অ্যাডমিন ইমেইল ব্যবহার হবে |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` | সার্ভার পুশ নোটিফিকেশন | সার্ভার পুশ বন্ধ; অ্যাপের ভেতরের রিমাইন্ডার চলবে |
| `REMINDER_SECRET` | প্রতিদিনের রিমাইন্ডার ট্রিগারের গোপন কথা | ট্রিগার কাজ করবে না |

গোপন মানগুলো কখনো Git-এ তুলবেন না — শুধু Railway Variables-এ রাখুন।
VAPID কী বানাতে: `python scripts/gen_vapid_keys.py`

### Google লগইন সেটআপ (একবার)

1. Google Cloud Console → নতুন প্রোজেক্ট → **APIs & Services → Credentials →
   Create Credentials → OAuth client ID → Web application**।
2. **Authorized JavaScript origins**-এ অ্যাপের URL বসান
   (যেমন `https://hishab-nikash-production.up.railway.app`;
   লোকাল পরীক্ষার জন্য `http://localhost:8000` যোগ করা যায়)।
   Redirect URI লাগে না।
3. পাওয়া **Client ID** `GOOGLE_CLIENT_ID` হিসেবে বসান। Client Secret লাগে না।

### রিমাইন্ডার ট্রিগার (প্রতিদিন সকাল ৯টা)

Railway নিজে থেকে সময়মতো ডাকতে পারে না, তাই বাইরের ফ্রি cron সার্ভিস
(যেমন cron-job.org) দিয়ে প্রতিদিন 09:00 (Asia/Dhaka) এই URL-এ POST পাঠান:

- **URL:** `https://<আপনার-ডোমেইন>/api/reminders/trigger`
- **Header:** `X-Reminder-Secret: <REMINDER_SECRET-এর মান>`

## API

🔒 = `Authorization: Bearer <টোকেন>` হেডার লাগে। প্রত্যেকে শুধু নিজের
ডেটাই পায়; অন্যের ডেটা চাইলে 404।

| Method | পথ | কাজ |
|---|---|---|
| POST | `/api/auth/google` | Google ID token → অ্যাকাউন্ট + টোকেন |
| GET | `/api/auth/me` | 🔒 বর্তমান ব্যবহারকারী |
| GET | `/api/health` | `{"status":"ok"}` |
| GET | `/api/config` | পাবলিক সেটিংস (push চালু কিনা, মেইনটেন্যান্স, Google Client ID) |
| GET | `/api/entries?month=YYYY-MM` | 🔒 নিজের মাসের হিসাব |
| POST | `/api/entries` | 🔒 নতুন হিসাব |
| PUT / DELETE | `/api/entries/{id}` | 🔒 নিজের হিসাব বদলানো / মোছা |
| POST / GET / DELETE | `/api/zero-days` | 🔒 শূন্য দিন চিহ্নিত করা / তালিকা / মোছা |
| GET | `/api/summary?month=YYYY-MM&lang=bn\|en` | 🔒 মোট, খাতভিত্তিক, তুলনা, পরামর্শ |
| POST | `/api/parse` | লেখা/ভয়েস থেকে হিসাব বের করা (সংরক্ষণ করে না) |
| POST | `/api/push/subscribe` / `/api/push/unsubscribe` | 🔒 পুশ সাবস্ক্রিপশন |
| GET | `/api/reminders/status` / `/api/reminders/history` | 🔒 রিমাইন্ডারের অবস্থা ও ইতিহাস |
| POST | `/api/reminders/trigger` | দৈনিক cron ট্রিগার (`X-Reminder-Secret` হেডার) |
| POST | `/api/reminders/shown` | 🔒 লোকালে দেখানো রিমাইন্ডার ইতিহাসে লেখা |
| GET | `/api/admin/stats` / `/api/admin/users` | 🔒 অ্যাডমিন/সাপোর্ট: ড্যাশবোর্ডের সংখ্যা ও ব্যবহারকারী |
| POST | `/api/admin/users/{id}/role` | 🔒 শুধু অ্যাডমিন: রোল বদলানো |
| GET / POST | `/api/admin/settings` | 🔒 মেইনটেন্যান্স মোড দেখা / বদলানো (বদলানো শুধু অ্যাডমিন) |
| GET | `/api/admin/export` | 🔒 শুধু স্থায়ী অ্যাডমিন: পুরো ডেটার ব্যাকআপ (JSON) |

## সীমাবদ্ধতা

- ফোনের Chrome পুরোপুরি বন্ধ (force-stop) থাকলে আর ইন্টারনেট না থাকলে
  ঠিক সময়ে নোটিফিকেশন পৌঁছানো যায় না — এটা PWA-র সীমা। তাই ব্যবস্থা
  তিন স্তরে: সার্ভার পুশ, অ্যাপের ভেতরের চেক, আর অ্যাপ খুললেই ছুটে
  যাওয়া রিমাইন্ডার আসল সময়সহ দেখানো (ক্যাচ-আপ)।
- ভয়েস লেখা শুধু Web Speech API সমর্থন করে এমন ব্রাউজারে (Chrome/Android)
  চলে; না থাকলে টাইপ করে লেখা যায়।

## Developer

Nabinur Islam Roni
