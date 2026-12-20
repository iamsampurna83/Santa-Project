import hashlib
import logging
import os
import re
import secrets
import time
from datetime import datetime
from pathlib import Path

import jwt
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv()
log = logging.getLogger("santa")
logging.basicConfig(level=logging.INFO)

JWT_SECRET = os.getenv("JWT_SECRET", "change-me")
# Hash of the shared password, made by `python3 set_password.py`. Format: pbkdf2_sha256$iterations$salt$hash
APP_PASSWORD_HASH = os.getenv("APP_PASSWORD_HASH", "")
LETTERS_DIR = Path(os.getenv("LETTERS_DIR", Path(__file__).parent / "letters"))  # Letter-to-Santa .txt files go here
MAX_FAILS = 5  # wrong passwords allowed per number...
FAIL_WINDOW = 600  # ...within this many seconds
SESSION_HOURS = 12


def norm(num: str) -> str:
    # Keep only the last 10 digits, so "+91 98765 43210" and "9876543210" match
    return re.sub(r"\D", "", num or "")[-10:]


# The only mobile numbers allowed in, taken from .env (not dynamic).
# Format: 9876543210 or 9876543210:Name (the name is shown on the home screen)
ALLOWED: set[str] = set()
NAMES: dict[str, str] = {}
for _item in os.getenv("ALLOWED_MOBILES", "").split(","):
    if not _item.strip():
        continue
    _num, _, _name = _item.partition(":")
    _m = norm(_num)
    ALLOWED.add(_m)
    if _name.strip():
        NAMES[_m] = _name.strip()

app = FastAPI(title="Santa API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")],
    allow_methods=["*"],
    allow_headers=["*"],
)

_fails: dict[str, list[float]] = {}  # mobile -> times of recent wrong passwords


def check_password(password: str) -> bool:
    try:
        scheme, iterations, salt, stored = APP_PASSWORD_HASH.split("$")
    except ValueError:
        return False
    if scheme != "pbkdf2_sha256":
        return False
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), int(iterations)).hex()
    return secrets.compare_digest(digest, stored)


class LoginReq(BaseModel):
    mobile: str
    password: str


@app.get("/api/health")
def health():
    return {
        "ok": True,
        "allowed_mobiles_configured": len(ALLOWED),
        "password_configured": bool(APP_PASSWORD_HASH),
    }


@app.post("/api/login")
def login(req: LoginReq):
    m = norm(req.mobile)
    if len(m) != 10 or m not in ALLOWED:
        raise HTTPException(403, "This number is not on Santa's list.")
    if not APP_PASSWORD_HASH:
        raise HTTPException(500, "Password is not set on the server.")
    now = time.time()
    recent = [t for t in _fails.get(m, []) if now - t < FAIL_WINDOW]
    _fails[m] = recent
    if len(recent) >= MAX_FAILS:
        raise HTTPException(429, "Too many wrong attempts. Try again in 10 minutes.")
    if not check_password(req.password):
        recent.append(now)
        raise HTTPException(401, "Wrong password.")
    _fails.pop(m, None)
    token = jwt.encode(
        {"sub": m, "exp": int(now) + SESSION_HOURS * 3600}, JWT_SECRET, algorithm="HS256"
    )
    return {"token": token}


def current_user(authorization: str = Header(default="")) -> str:
    try:
        data = jwt.decode(authorization.removeprefix("Bearer ").strip(), JWT_SECRET, algorithms=["HS256"])
    except jwt.PyJWTError:
        raise HTTPException(401, "Please log in again.")
    if data["sub"] not in ALLOWED:
        raise HTTPException(401, "Not allowed.")
    return data["sub"]


WISHES = [
    {"title": "Merry Christmas! 🎄", "text": "May your home be filled with laughter, your heart with warmth, and your table with love this Christmas."},
    {"title": "Peace & Joy ⭐", "text": "Wishing you the peace of the manger, the joy of the angels, and the love that shines brighter than any star."},
    {"title": "Cozy Wishes ☕", "text": "May your Christmas be wrapped in warm hugs, hot cocoa, and moments you'll treasure all year long."},
    {"title": "Santa Says 🎅", "text": "You've been wonderful this year. Santa has checked his list twice, and you're right at the top of the nice one!"},
    {"title": "Twinkle & Shine ✨", "text": "May every light on your tree remind you how brightly you shine in the lives of the people who love you."},
    {"title": "Together ❤️", "text": "The best gift of Christmas is not under the tree. It's the people sitting around it. Cherish every one."},
    {"title": "New Year Ahead 🎆", "text": "May the magic of Christmas carry into the new year with good health, happiness, and endless reasons to smile."},
    {"title": "Little Miracles 🕯️", "text": "May a little Christmas miracle find you today, and many more in the year to come."},
]

QUOTES = [
    {"q": "Christmas isn't a season. It's a feeling.", "a": "Edna Ferber"},
    {"q": "The best way to spread Christmas cheer is singing loud for all to hear.", "a": "Buddy, Elf"},
    {"q": "Christmas is not as much about opening our presents as opening our hearts.", "a": "Janice Maeditere"},
    {"q": "Blessed is the season which engages the whole world in a conspiracy of love.", "a": "Hamilton Wright Mabie"},
    {"q": "Peace on earth will come to stay, when we live Christmas every day.", "a": "Helen Steiner Rice"},
    {"q": "Christmas is a time when you get homesick, even when you're home.", "a": "Carol Nelson"},
    {"q": "Joy is the simplest form of gratitude.", "a": "Karl Barth"},
    {"q": "Love is what's in the room with you at Christmas if you stop opening presents long enough.", "a": "Kate Wilson, Jingle All the Way style"},
    {"q": "Kindness is a gift everyone can afford to give.", "a": "Unknown"},
    {"q": "A merry Christmas to us all, my dears. God bless us, every one!", "a": "Charles Dickens"},
]


class LetterReq(BaseModel):
    name: str
    text: str


@app.post("/api/letter")
async def send_letter(req: LetterReq, user: str = Depends(current_user)):
    name = req.name.strip()[:40]
    text = req.text.strip()[:800]
    if not name or not text:
        raise HTTPException(400, "Please write your name and your letter.")
    now = datetime.now()
    safe_name = re.sub(r"[^A-Za-z0-9_-]+", "_", name)[:30].strip("_") or "guest"
    LETTERS_DIR.mkdir(parents=True, exist_ok=True)
    path = LETTERS_DIR / f"{now:%Y%m%d-%H%M%S}_{safe_name}.txt"
    counter = 1
    while path.exists():  # two letters in the same second
        path = LETTERS_DIR / f"{now:%Y%m%d-%H%M%S}_{safe_name}_{counter}.txt"
        counter += 1
    path.write_text(
        f"Letter to Santa\n"
        f"From: {name}\n"
        f"Mobile: +91 {user}\n"
        f"Date: {now:%Y-%m-%d %H:%M:%S}\n"
        f"\n{text}\n",
        encoding="utf-8",
    )
    log.info("Letter saved to %s\nFrom: %s (%s)\n%s", path.name, name, user, text)
    return {"sent": True, "saved_to": path.name}


@app.get("/api/content")
def content(user: str = Depends(current_user)):
    return {"name": NAMES.get(user, ""), "wishes": WISHES, "quotes": QUOTES}
