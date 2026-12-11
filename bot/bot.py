#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""بوت تليجرام لصفحة «حكايات أطفال».

بيشتغل من GitHub Actions كل خمس دقايق:
  - يقرأ الرسايل الجديدة (/start و /stop و /stories و /latest)
  - يبعت حكاية اليوم لكل المشتركين الساعة ٥ العصر بتوقيت القاهرة
مفيش سيرفر بيفضل صاحي، ومفيش رسايل لحد ما عمل /start.
"""

import hashlib
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime
from zoneinfo import ZoneInfo

HERE = os.path.dirname(os.path.abspath(__file__))
STATE_FILE = os.path.join(HERE, "state.enc")
STATUS_FILE = os.path.join(HERE, "status.json")
STORIES_FILE = os.path.join(HERE, "stories.json")
# A token pasted from a screenshot or a wrapped line can carry a stray space or
# line break inside it. Telegram tokens never contain whitespace, so drop it all.
TOKEN = re.sub(r"\s+", "", os.environ.get("TELEGRAM_BOT_TOKEN") or "")
CAIRO = ZoneInfo("Africa/Cairo")
API = "https://api.telegram.org/bot%s/" % TOKEN
KEY = "hakayat-" + hashlib.sha256(TOKEN.encode("utf-8")).hexdigest()[:32]

AR_DIGITS = "٠١٢٣٤٥٦٧٨٩"


def ar(value):
    return str(value).translate(str.maketrans("0123456789", AR_DIGITS))


def api(method, payload=None, timeout=25):
    body = json.dumps(payload or {}).encode("utf-8")
    request = urllib.request.Request(
        API + method, data=body, headers={"Content-Type": "application/json"}
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            return json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as error:
        try:
            return json.loads(error.read().decode("utf-8"))
        except Exception:
            return {"ok": False, "description": "http %s" % error.code}
    except Exception as error:  # network trouble: the next run retries
        return {"ok": False, "description": str(error)}


def send(chat_id, text):
    result = api(
        "sendMessage",
        {
            "chat_id": chat_id,
            "text": text,
            "parse_mode": "HTML",
            "disable_web_page_preview": False,
        },
    )
    if not result.get("ok"):
        print("send failed for a chat: %s" % result.get("description"))
    return bool(result.get("ok"))


def _openssl(args, data):
    command = [
        "openssl", "enc", "-aes-256-cbc", "-pbkdf2", "-salt",
        "-pass", "pass:" + KEY,
    ] + args
    result = subprocess.run(command, input=data, capture_output=True)
    if result.returncode != 0:
        print("openssl failed: %s" % result.stderr.decode("utf-8", "ignore")[:200])
        return None
    return result.stdout


def empty_state():
    return {"offset": 0, "subs": {}, "last_sent": "", "next": 0, "heartbeat": ""}


def load_state():
    if not os.path.exists(STATE_FILE):
        return empty_state()
    raw = _openssl(["-d"], open(STATE_FILE, "rb").read())
    if not raw:
        return empty_state()
    try:
        state = json.loads(raw.decode("utf-8"))
    except Exception:
        return empty_state()
    for key, value in empty_state().items():
        state.setdefault(key, value)
    return state


def save_state(state):
    raw = _openssl([], json.dumps(state, ensure_ascii=False).encode("utf-8"))
    if raw is None:
        return False
    with open(STATE_FILE, "wb") as handle:
        handle.write(raw)
    return True


def stories():
    with open(STORIES_FILE, encoding="utf-8") as handle:
        items = json.load(handle)["stories"]
    return [item for item in items if item.get("url")]


def latest_story():
    items = stories()
    if not items:
        return None
    return sorted(items, key=lambda item: item.get("date", ""))[-1]


def stories_text():
    items = sorted(stories(), key=lambda item: item.get("date", ""), reverse=True)
    if not items:
        return "مفيش حكايات مضافة لسه."
    lines = ["الحكايات:"]
    for number, item in enumerate(items, start=1):
        lines.append("%s. %s" % (ar(number), item["title"]))
        lines.append(item["url"])
    lines.append("")
    lines.append("حكاية جديدة كل يوم الساعة ٥ العصر.")
    return "\n".join(lines)


def latest_text():
    item = latest_story()
    if not item:
        return "مفيش حكايات مضافة لسه."
    return "آخر حكاية: %s\n%s\n\n%s" % (item["title"], item["url"], item.get("lesson", ""))


def start_text():
    return (
        "أهلاً بيك في حكايات أطفال.\n"
        "هبعتلك كل يوم الساعة ٥ العصر حكاية جديدة.\n\n"
        "اكتب /stories لو عايز تشوف الحكايات كلها،\n"
        "و /latest لو عايز آخر حكاية،\n"
        "و /stop لو عايز توقف الرسايل."
    )


def stop_text():
    return "تمام، وقفنا. مش هبعتلك حاجة تاني.\nلو غيرت رأيك اكتب /start."


def hint_text():
    return "اكتب /start للاشتراك، أو /stories للحكايات، أو /stop للتوقف."


def handle_update(update, state):
    message = update.get("message") or update.get("edited_message")
    if not message:
        return
    chat = message.get("chat") or {}
    chat_id = str(chat.get("id", ""))
    if not chat_id:
        return
    text = (message.get("text") or "").strip()
    command = ""
    if text.startswith("/"):
        command = text.split()[0].split("@")[0].lower()

    if command == "/start":
        if chat_id not in state["subs"]:
            print("new subscriber")
        state["subs"][chat_id] = {
            "name": chat.get("first_name") or "",
            "joined": datetime.now(CAIRO).strftime("%Y-%m-%d"),
        }
        send(chat_id, start_text())
    elif command == "/stop":
        if state["subs"].pop(chat_id, None):
            print("unsubscribed")
        send(chat_id, stop_text())
    elif command in ("/stories", "/story"):
        send(chat_id, stories_text())
    elif command in ("/latest", "/new"):
        send(chat_id, latest_text())
    elif command and chat_id in state["subs"]:
        send(chat_id, hint_text())


def maybe_broadcast(state):
    now = datetime.now(CAIRO)
    today = now.strftime("%Y-%m-%d")
    if now.hour < 17:
        return False
    if state.get("last_sent") == today:
        return False
    items = stories()
    if not items or not state["subs"]:
        return False
    item = items[state.get("next", 0) % len(items)]
    text = "حكاية النهاردة:\n%s\n%s\n\n%s" % (
        item["title"],
        item.get("lesson", ""),
        item["url"],
    )
    sent = 0
    for chat_id in list(state["subs"].keys()):
        if send(chat_id, text):
            sent += 1
        else:
            state["subs"].pop(chat_id, None)  # blocked the bot or chat is gone
        time.sleep(0.06)
    state["last_sent"] = today
    state["next"] = (state.get("next", 0) + 1) % len(items)
    print("broadcast sent to %s chat(s)" % ar(sent))
    return True


def write_status(state, username, ok):
    status = {
        "ok": ok,
        "username": username,
        "checked_at": datetime.now(CAIRO).strftime("%Y-%m-%d %H:%M"),
        "subscribers": len(state["subs"]),
        "last_sent": state.get("last_sent", ""),
    }
    with open(STATUS_FILE, "w", encoding="utf-8") as handle:
        json.dump(status, handle, ensure_ascii=False, indent=2)
        handle.write("\n")


def main():
    if not TOKEN:
        print("TELEGRAM_BOT_TOKEN is not set: add it as a repository secret.")
        return 0
    print("token length: %s" % len(TOKEN))
    me = api("getMe")
    username = ""
    if me.get("ok"):
        username = (me.get("result") or {}).get("username", "")
        print("bot: @%s" % username)
    else:
        print("getMe failed: %s" % me.get("description"))

    state = load_state()
    changed = False
    updates = api(
        "getUpdates",
        {"offset": state.get("offset", 0), "timeout": 0, "allowed_updates": ["message"]},
    )
    if updates.get("ok"):
        for update in updates.get("result", []):
            state["offset"] = update.get("update_id", 0) + 1
            changed = True
            try:
                handle_update(update, state)
            except Exception as error:
                print("update failed: %s" % error)
    else:
        print("getUpdates failed: %s" % updates.get("description"))

    if maybe_broadcast(state):
        changed = True

    today = datetime.now(CAIRO).strftime("%Y-%m-%d")
    if state.get("heartbeat", "")[:7] != today[:7]:
        state["heartbeat"] = today  # keeps the scheduled workflow from expiring
        changed = True

    if changed and save_state(state):
        write_status(state, username, bool(me.get("ok")))
        print("state saved")
    else:
        print("no change")
    print("subscribers: %s" % ar(len(state["subs"])))
    return 0


if __name__ == "__main__":
    sys.exit(main())
