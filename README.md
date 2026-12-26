# Hisab Nikash

A daily income and expense tracker, Bangla-first with a Bangla/English
toggle. Live: https://hishab-nikash-production.up.railway.app

Every user has a separate account and signs in with Google only. One
user's data is never visible to anyone else. The app starts empty — no
sample data.

## Features

- **Income/expense entries:** date, amount, category, note. 39 expense
  categories and 16 income categories. Entries grouped by day, with
  monthly income/expense/savings totals.
- **AI quick entry:** type or speak an entry (for example, "bazar 500
  taka khoroch"). The app fills the form for review and never saves on
  its own; the user checks and presses Save. Bangla digits work too.
- **Zero days:** a day with no income or expense can be marked as a
  zero day, so no reminder is sent for it.
- **Monthly summary and comparison:** category bar chart, this month
  vs last month (totals and per-category differences).
- **AI advice and overspend warning:** rule-based advice from the
  month's real totals; a warning when a category rises more than 30%
  over last month. No external AI API — everything is rule-based and
  free to run.
- **Daily reminders:** two notifications a day, 9:00 AM and 2:30 PM
  (Asia/Dhaka), asking for today's entry. Once today's entry or
  zero-day is saved, that day's remaining reminder stays silent. In
  the Android APK they are native on-device alarms and fire offline
  with the app closed; the PWA uses Web Push plus a catch-up
  notification when the app opens. There is no reminder settings
  section — the phone's Allow prompt on first open turns them on.
- **Offline support:** the app opens and accepts entries without
  internet; entries are queued and sent when the connection returns.
- **Dark/light mode;** Bangla digits in Bangla mode.
- **PWA:** installable on the phone home screen (manifest + service
  worker). An Android APK (Capacitor) is published in GitHub Releases.
- **Admin dashboard:** user counts and activity, roles (user / support
  / admin), maintenance mode, and a full data backup export
  (permanent admin only).

## Tech stack

- **Backend:** Python FastAPI — one service for the API and the static
  frontend
- **Database:** PostgreSQL (Railway), SQLite fallback for local dev,
  SQLAlchemy
- **Frontend:** plain HTML/JS + Tailwind CDN (no npm build), PWA
- **Android:** Capacitor
- **Auth:** Google Sign-In (ID token verified server-side) + own JWT
  (30 days)

## Run locally

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn backend.app.main:app --host 0.0.0.0 --port 8000
```

Open http://localhost:8000. Without `DATABASE_URL` the app uses a
local SQLite file. For Postgres:
`DATABASE_URL=postgresql+psycopg://user:pass@localhost:5432/hisab`

## Tests

```bash
python -m pytest backend/tests/ -q
```

Tests use a temporary SQLite database and never touch real data.

## Deploy on Railway

1. Push the code to a GitHub repository.
2. On Railway: **New Project → Deploy from GitHub repo**, choose the
   repository.
3. Add PostgreSQL: **+ New → Database → Add PostgreSQL**, then set
   `DATABASE_URL=${{Postgres.DATABASE_URL}}` on the web service.
   (Without a linked database the app falls back to SQLite, which is
   not persistent on Railway — data would be lost.)
4. Set the environment variables below.
5. After deploy: **Settings → Networking → Generate Domain**.

## Environment variables

| Name | Purpose | If missing |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection | SQLite file (not persistent on Railway) |
| `JWT_SECRET` | Secret used to sign login tokens (one long random value) | Every restart logs all users out |
| `GOOGLE_CLIENT_ID` | Google Sign-In OAuth client ID | Google login button stays hidden |
| `ADMIN_EMAIL` | Permanent admin's email | The default admin email in code is used |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` | Server push notifications | Server push off; in-app reminders still work |
| `REMINDER_SECRET` | Secret for the reminder trigger (09:00 + 14:30) | Trigger does not work |

Never commit real secret values to Git — keep them in Railway
Variables only. Generate VAPID keys with:
`python scripts/gen_vapid_keys.py`

### Google Sign-In setup (one time)

1. Google Cloud Console → new project → **APIs & Services →
   Credentials → Create Credentials → OAuth client ID → Web
   application**.
2. Under **Authorized JavaScript origins**, add the app URL (for
   example `https://hishab-nikash-production.up.railway.app`; add
   `http://localhost:8000` for local testing). No redirect URI needed.
3. Set the **Client ID** as `GOOGLE_CLIENT_ID`. No client secret is
   needed.

### Daily reminder trigger (9:00 AM and 2:30 PM)

Railway cannot call the app on a schedule by itself, so use a free
cron service (for example cron-job.org) to POST every day at 09:00
and again at 14:30 (Asia/Dhaka). The endpoint picks the slot from
the time of day and only notifies users who have not written
today's entry yet:

- **URL:** `https://<your-domain>/api/reminders/trigger`
- **Header:** `X-Reminder-Secret: <your REMINDER_SECRET value>`

## API

Locked endpoints need an `Authorization: Bearer <token>` header.
Every user only ever receives their own data; another user's data
returns 404.

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/google` | Google ID token → account + token |
| GET | `/api/auth/me` | Current user (locked) |
| GET | `/api/health` | `{"status":"ok"}` |
| GET | `/api/config` | Public settings (push on/off, maintenance, Google client ID) |
| GET | `/api/entries?month=YYYY-MM` | Own entries for a month (locked) |
| POST | `/api/entries` | New entry (locked) |
| PUT / DELETE | `/api/entries/{id}` | Update / delete own entry (locked) |
| POST / GET / DELETE | `/api/zero-days` | Mark / list / remove zero days (locked) |
| GET | `/api/summary?month=YYYY-MM&lang=bn\|en` | Totals, categories, comparison, advice (locked) |
| POST | `/api/parse` | Parse typed/spoken text into an entry (never saves) |
| POST | `/api/push/subscribe` / `/api/push/unsubscribe` | Push subscription (locked) |
| GET | `/api/reminders/status` / `/api/reminders/history` | Reminder status and history (locked) |
| POST | `/api/reminders/trigger` | Daily cron trigger (`X-Reminder-Secret` header) |
| POST | `/api/reminders/shown` | Record a locally shown reminder (locked) |
| GET | `/api/admin/stats` / `/api/admin/users` | Dashboard numbers and users (admin/support) |
| POST | `/api/admin/users/{id}/role` | Change a role (admin only) |
| GET / POST | `/api/admin/settings` | Maintenance mode (change: admin only) |
| GET | `/api/admin/export` | Full data backup as JSON (permanent admin only) |

## Limitations

- If the phone's Chrome is fully force-stopped and there is no
  internet, a notification cannot arrive exactly on time — that is a
  PWA limit. The reminder therefore works in three layers: server
  push, in-app checks, and catch-up with the original time when the
  app is opened again.
- Voice entry works only in browsers with the Web Speech API
  (Chrome/Android); typing always works.

## Developer

Nabinur Islam Roni
