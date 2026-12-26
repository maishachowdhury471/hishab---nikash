"""Daily reminder rules + Web Push sending for Hisab Nikash.

Rule (per user — every account has its own entries; v10.21, Roni
2026-12-26): two reminders a day, 09:00 and 14:30 Asia/Dhaka, asking
for TODAY's hisab. A slot is due when that user has no entry and no
zero-day dated today yet; once today is saved, the day's remaining
slot stays silent and the next day both are armed again. At most one
reminder per slot per user per device (de-duplicated on the slot).

Honest platform limit (do not pretend otherwise): a PWA cannot fire a
notification on time when Chrome is fully closed / force-stopped and the
phone is offline — no Notification Triggers in stable Chrome, Periodic
Sync is ~12h minimum and browser-controlled. So the system is layered:
  1. Server Web Push via a daily external trigger (cron-job.org) — works
     when the phone is online, even with the app closed.
  2. In-app + catch-up check on every app load and on the 'online' event —
     any reminder that was due while offline is shown immediately when the
     app opens or the internet returns, WITH its original due time.
  3. Background Sync ('hn-reminder-check') — the service worker re-runs
     the check when connectivity returns, even with the app closed.
  4. Local in-app missed-days card — works fully offline from the last
     known entry date stored on the device.
"""
import json
import os
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

from .models import Entry, PushSubscription, ReminderLog, ZeroDay

try:
    from pywebpush import Vapid, WebPushException, webpush
    _PYWEBPUSH = True
except Exception:  # pywebpush optional — app still boots without it
    Vapid = WebPushException = webpush = None
    _PYWEBPUSH = False

DHAKA = ZoneInfo("Asia/Dhaka")
REMINDER_HOUR = 9

MESSAGE_BN = ("আজকের হিসাব কি লিখেছো? আজকের দিনটাও তোমার দৈনন্দিন হিসাবের "
              "মধ্যে পড়ে — এখনই অ্যাপে ঢুকে আজকের খরচ বা আয় লিখে ফেলো।")
MESSAGE_EN = ("Have you written today's accounts yet? Today is part of "
              "your daily accounts too — open the app now and write "
              "today's expense or income.")
MESSAGE_AFTERNOON_BN = ("আজকের হিসাব কি লেখা হয়েছে? না লিখলে এখনই লিখে "
                        "ফেলো — আর আজ যদি কোনো খরচ-আয় না থাকে, তাহলে "
                        "অ্যাপে ঢুকে সেটাও জানিয়ে দাও।")
MESSAGE_AFTERNOON_EN = ("Have you written today's accounts yet? If not, "
                        "write them now — and if there was no expense or "
                        "income today, open the app and mark that too.")
# (hour, minute, Bangla body) — the two daily slots, Asia/Dhaka.
SLOTS = [(9, 0, MESSAGE_BN), (14, 30, MESSAGE_AFTERNOON_BN)]
TITLE_BN = "হিসাব নিকাশ — আজকের হিসাব"
TITLE_EN = "Hisab Nikash — Today's accounts"


def now_dhaka() -> datetime:
    """Current time in Dhaka, naive (DB stores naive datetimes)."""
    return datetime.now(DHAKA).replace(tzinfo=None)


def today_dhaka() -> date:
    return now_dhaka().date()


def due_time_for(d: date) -> datetime:
    """The morning reminder for day `d` is due at 09:00 Dhaka that day."""
    return datetime.combine(d, time(REMINDER_HOUR, 0))


def slot_for(now: datetime):
    """Which slot a trigger call belongs to: before noon = 09:00 slot,
    from noon on = 14:30 slot. Returns (due_at, message_bn)."""
    hour, minute, message = SLOTS[0] if now.hour < 12 else SLOTS[1]
    return datetime.combine(now.date(), time(hour, minute)), message


def next_slot_after(now: datetime) -> datetime:
    for hour, minute, _msg in SLOTS:
        at = datetime.combine(now.date(), time(hour, minute))
        if at > now:
            return at
    hour, minute, _msg = SLOTS[0]
    return datetime.combine(now.date() + timedelta(days=1), time(hour, minute))


def push_enabled() -> bool:
    return bool(_PYWEBPUSH and os.environ.get("VAPID_PUBLIC_KEY")
                and os.environ.get("VAPID_PRIVATE_KEY"))


def vapid_public_key():
    return os.environ.get("VAPID_PUBLIC_KEY") or None


def compute_status(db, user_id=None, now=None):
    """Reminder status from ONE user's saved entries.

    Returns dict with last_entry_date, days_since_last_entry, missed_dates
    (whole days with no entry, oldest first, max 30), missed_count, due,
    due_at (09:00 on the latest missed date) and next_due_at.
    Entries without an owner (user_id NULL, from before logins existed)
    belong to nobody and are never counted here.
    """
    now = now or now_dhaka()
    today = now.date()
    q = db.query(Entry.date)
    if user_id is not None:
        q = q.filter(Entry.user_id == user_id)
    row = q.order_by(Entry.date.desc()).first()
    # A zero day (v10.9 — "আজ কোনো খরচ/আয় নেই") is activity too: the
    # last activity is the newest of the last entry and the last zero day.
    zq = db.query(ZeroDay.date)
    if user_id is not None:
        zq = zq.filter(ZeroDay.user_id == user_id)
    zrow = zq.order_by(ZeroDay.date.desc()).first()
    candidates = [d for d in ((row[0] if row else None),
                              (zrow[0] if zrow else None)) if d is not None]
    if not candidates:
        return {"last_entry_date": None, "days_since_last_entry": None,
                "missed_dates": [], "missed_count": 0, "due": False,
                "due_at": None, "next_due_at": None}
    last = max(candidates)
    days_since = (today - last).days
    missed = []
    d = last + timedelta(days=1)
    while d < today:
        missed.append(d)
        d += timedelta(days=1)
    missed = missed[-30:]  # keep the list short; missed_count is exact
    # v10.21: due whenever today is not written yet (entry or zero-day).
    due = last < today
    if due:
        due_at = due_time_for(today)
        next_due = next_slot_after(now)
    else:
        due_at = None
        next_due = next_slot_after(now)
    return {"last_entry_date": last.isoformat(),
            "days_since_last_entry": days_since,
            "missed_dates": [m.isoformat() for m in missed],
            "missed_count": len(missed), "due": due,
            "due_at": due_at.isoformat() if due_at else None,
            "next_due_at": next_due.isoformat() if next_due else None}


def last_reminder_out(db, user_id=None):
    q = db.query(ReminderLog)
    if user_id is not None:
        q = q.filter(ReminderLog.user_id == user_id)
    row = q.order_by(ReminderLog.id.desc()).first()
    return reminder_out(row) if row else None


def reminder_out(r: ReminderLog) -> dict:
    return {"id": r.id, "device_id": r.device_id, "kind": r.kind,
            "channel": r.channel,
            "due_at": r.due_at.isoformat() if r.due_at else None,
            "sent_at": r.sent_at.isoformat() if r.sent_at else None,
            "status": r.status, "message": r.message or ""}


def already_logged_today(db, device_id, due_date: date, user_id=None,
                         due_at=None) -> bool:
    """One reminder per user per device per slot — the de-dup check.
    With due_at given, only that exact slot counts (09:00 and 14:30
    are separate reminders); without it, the whole day counts."""
    if due_at is not None:
        start, end = due_at, due_at + timedelta(minutes=1)
    else:
        start = datetime.combine(due_date, time(0, 0))
        end = start + timedelta(days=1)
    q = db.query(ReminderLog).filter(
        ReminderLog.kind == "daily",
        ReminderLog.due_at >= start, ReminderLog.due_at < end)
    if user_id is not None:
        q = q.filter(ReminderLog.user_id == user_id)
    if device_id:
        q = q.filter(ReminderLog.device_id == device_id)
    return q.first() is not None


def send_push(sub: PushSubscription, payload: dict):
    """Send one Web Push. Raises on failure (caller records 'failed')."""
    if not push_enabled():
        raise RuntimeError("push not configured (VAPID keys missing)")
    vapid = Vapid.from_string(os.environ["VAPID_PRIVATE_KEY"])
    webpush(
        subscription_info={"endpoint": sub.endpoint,
                           "keys": {"p256dh": sub.p256dh, "auth": sub.auth}},
        data=json.dumps(payload, ensure_ascii=False),
        vapid_private_key=vapid,
        vapid_claims={"sub": os.environ.get(
            "VAPID_SUBJECT", "mailto:admin@example.com")},
        timeout=10,
    )
