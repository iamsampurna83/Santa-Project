import { useEffect, useRef, useState } from "react";
import "./pages.css";

const ADVENT_MESSAGES = [
  "Start your day with a smile. 😊",
  "A hot cocoa break is well deserved. ☕",
  "Someone out there is thinking of you. 💌",
  "Hum gaate hain, Jingle Bells! 🔔",
  "Share a little kindness today. 🤝",
  "Lights on, worries off. ✨",
  "Make a snowman, even a small one. ⛄",
  "Call an old friend. 📞",
  "Bake something warm and sweet. 🍪",
  "Take a walk under the stars. 🌟",
  "Write down one thing you're grateful for. 📝",
  "Dance to your favourite carol. 💃",
  "Wrap a gift with love, not perfection. 🎁",
  "Hug someone twice today. 🤗",
  "Look at the tree and breathe. 🌲",
  "Forgive a little, laugh a lot. 😄",
  "Let the candles glow a bit longer. 🕯️",
  "Be the reason someone smiles. 🙂",
  "Sing the loudest in the room. 🎤",
  "Gather your people around the table. 🍽️",
  "Ho ho ho, you're doing great! 🎅",
  "Count your blessings tonight. 🙏",
  "Almost there, the magic is near. 🌠",
  "Merry Christmas, from Santa's room! 🎄",
];

const ADVENT_KEY = "santa_advent_opened";
const LETTER_KEY = "santa_letter";
const GAME_KEY = "santa_game_best";

function todayDay() {
  const now = new Date();
  // Advent doors open in December; outside it, every door is shown as "coming soon"
  return now.getMonth() === 11 ? now.getDate() : 0;
}

export function Advent({ onBack }) {
  const [opened, setOpened] = useState(() => JSON.parse(localStorage.getItem(ADVENT_KEY) || "[]"));
  const [active, setActive] = useState(null);
  const day = todayDay();

  const open = (n) => {
    if (n > day) return;
    setActive(n);
    if (!opened.includes(n)) {
      const next = [...opened, n];
      setOpened(next);
      localStorage.setItem(ADVENT_KEY, JSON.stringify(next));
    }
  };

  return (
    <div className="page">
      <header className="top"><button className="link" onClick={onBack}>← Back</button><span>🎄 Advent</span></header>
      <h1 className="title small">Advent Calendar</h1>
      <p className="muted center-text">
        {day === 0 ? "Doors open in December. Come back then!" : `${opened.length} of 24 doors opened`}
      </p>
      <div className="advent-grid">
        {Array.from({ length: 24 }, (_, i) => i + 1).map((n) => {
          const locked = n > day;
          return (
            <button key={n} disabled={locked} className={`door ${opened.includes(n) ? "done" : ""}`} onClick={() => open(n)}>
              {locked ? "🔒" : opened.includes(n) ? "🎁" : n}
            </button>
          );
        })}
      </div>
      {active && <p className="door-msg">Day {active}: {ADVENT_MESSAGES[active - 1]}</p>}
    </div>
  );
}

const API = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

export function Letter({ token, onBack }) {
  const saved = JSON.parse(localStorage.getItem(LETTER_KEY) || "null");
  const [name, setName] = useState(saved?.name || "");
  const [text, setText] = useState(saved?.text || "");
  const [sent, setSent] = useState(Boolean(saved));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [popup, setPopup] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const data = { name: name.trim(), text: text.trim(), at: new Date().toISOString() };
    setErr(""); setBusy(true);
    try {
      const res = await fetch(API + "/api/letter", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: data.name, text: data.text }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.detail || "Could not send your letter.");
      localStorage.setItem(LETTER_KEY, JSON.stringify(data));
      setSent(true);
      setPopup(true);
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  };

  // "Write another": clear the form and the saved copy so it opens empty
  const edit = () => {
    localStorage.removeItem(LETTER_KEY);
    setName("");
    setText("");
    setErr("");
    setSent(false);
  };

  return (
    <div className="page">
      <header className="top"><button className="link" onClick={onBack}>← Back</button><span>💌 Letter</span></header>
      <h1 className="title small">Letter to Santa</h1>
      {popup && (
        <div className="notice-backdrop" role="dialog" aria-modal="true">
          <div className="notice-card">
            <div className="notice-icon">🎅</div>
            <p className="notice-text">Santa has received your letter{name.trim() ? `, ${name.trim()}` : ""}!</p>
            <button className="btn" onClick={() => setPopup(false)}>OK</button>
          </div>
        </div>
      )}
      {sent ? (
        <div className="card letter-card">
          <p>🎅 Santa has received your letter, {name || "friend"}!</p>
          <blockquote className="letter-text">{text}</blockquote>
          <div className="letter-actions">
            <button className="btn" onClick={edit}>Write another</button>
            <button className="btn" onClick={onBack}>Home</button>
          </div>
        </div>
      ) : (
        <form className="card letter-card" onSubmit={submit}>
          <input placeholder="Your name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
          <textarea placeholder="Dear Santa, this year I wish for…" value={text} maxLength={800} rows={7}
            onChange={(e) => setText(e.target.value)} />
          <button className="btn" disabled={busy || !name.trim() || !text.trim()}>{busy ? "Sending…" : "Send to Santa"}</button>
          {err && <p className="err">{err}</p>}
        </form>
      )}
    </div>
  );
}

export function SnowGame({ onBack }) {
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(20);
  const [score, setScore] = useState(0);
  const [flakes, setFlakes] = useState([]);
  const [best, setBest] = useState(() => Number(localStorage.getItem(GAME_KEY) || 0));
  const idRef = useRef(0);

  // countdown
  useEffect(() => {
    if (!running) return;
    if (left <= 0) {
      setRunning(false);
      setFlakes([]);
      if (score > best) { setBest(score); localStorage.setItem(GAME_KEY, String(score)); }
      return;
    }
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [running, left, score, best]);

  // spawn + fall
  useEffect(() => {
    if (!running) return;
    const spawn = setInterval(() => {
      const id = ++idRef.current;
      setFlakes((f) => [...f, { id, x: Math.random() * 85 + 5 }]);
      setTimeout(() => setFlakes((f) => f.filter((x) => x.id !== id)), 2600);
    }, 500);
    return () => clearInterval(spawn);
  }, [running]);

  const start = () => { setScore(0); setLeft(20); setFlakes([]); setRunning(true); };
  const catchFlake = (id) => {
    setFlakes((f) => f.filter((x) => x.id !== id));
    setScore((s) => s + 1);
  };

  return (
    <div className="page">
      <header className="top"><button className="link" onClick={onBack}>← Back</button><span>⛄ Game</span></header>
      <h1 className="title small">Snowball Catch</h1>
      <p className="muted center-text">Tap the snowflakes before they fall! 20 seconds.</p>
      <div className="game-stats">
        <span>⏱ {left}s</span><span>❄️ {score}</span><span>🏆 Best {best}</span>
      </div>
      <div className="game-field">
        {flakes.map((f) => (
          <button key={f.id} className="flake" style={{ left: `${f.x}%` }} onClick={() => catchFlake(f.id)}>❄️</button>
        ))}
        {!running && (
          <div className="game-over">
            <button className="btn big-btn" onClick={start}>{score && left <= 0 ? "Play again" : "Start"}</button>
            {score > 0 && left <= 0 && <p>Final score: {score}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
