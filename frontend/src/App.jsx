import { useEffect, useRef, useState } from "react";
import { GIFTS } from "./gifts.js";
import { Letter } from "./pages.jsx";
import SleighPacking from "./sleigh.jsx";
import Playlist from "./playlist.jsx";
import Notice from "./notice.jsx";
import { BackgroundPicker, applySavedBackground } from "./backgrounds.jsx";
import "./backgrounds.css";

const API = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

async function api(path, body, token) {
  const res = await fetch(API + path, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.detail || "Something went wrong");
    err.status = res.status;
    throw err;
  }
  return data;
}

function Snow() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, ctx = c.getContext("2d");
    let w, h, raf;
    const flakes = Array.from({ length: 90 }, () => ({
      x: Math.random(), y: Math.random(), r: Math.random() * 2.6 + 0.8, s: Math.random() * 0.6 + 0.3, d: Math.random() * 6,
    }));
    const size = () => { w = c.width = innerWidth; h = c.height = innerHeight; };
    size(); addEventListener("resize", size);
    let t = 0;
    const draw = () => {
      t += 0.01; ctx.clearRect(0, 0, w, h); ctx.fillStyle = "rgba(255,255,255,.85)";
      for (const f of flakes) {
        f.y += f.s / 400 * 4; f.x += Math.sin(t + f.d) * 0.0004;
        if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
        ctx.beginPath(); ctx.arc(f.x * w, f.y * h, f.r, 0, 7); ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); };
  }, []);
  return <canvas ref={ref} className="snow" />;
}

function Login({ onLogin }) {
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const login = async (e) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const { token } = await api("/api/login", { mobile, password });
      onLogin(token);
    } catch (ex) {
      setErr(ex.message);
      setPassword("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="center">
      <div className="card login">
        <div className="big">🎅</div>
        <h1>Santa's Secret Room</h1>
        <p className="muted">Gift from a elder brother</p>
        <form onSubmit={login}>
          <div className="phone"><span>+91</span>
            <input inputMode="numeric" maxLength={10} placeholder="Mobile number" value={mobile} autoFocus
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))} />
          </div>
          <input type="password" placeholder="Password" value={password}
            onChange={(e) => setPassword(e.target.value)} />
          <button className="btn" disabled={busy || mobile.length !== 10 || !password}>{busy ? "Checking…" : "Enter"}</button>
        </form>
        {err && <p className="err">{err}</p>}
        <p className="muted login-note"><b>Note:</b> Password is on your table, write it on a paper.</p>
      </div>
    </div>
  );
}

function daysToChristmas() {
  const now = new Date();
  let xmas = new Date(now.getFullYear(), 11, 25);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (today > xmas) xmas = new Date(now.getFullYear() + 1, 11, 25);
  return Math.round((xmas - today) / 86400000);
}

const NAV = [
  { view: "gifts", emoji: "🎁", title: "Gift Picks", note: "Something for you" },
  { view: "letter", emoji: "💌", title: "Letter", note: "Write to Santa" },
  { view: "sleigh", emoji: "🛷", title: "Sleigh", note: "Pack the gifts" },
  { view: "playlist", emoji: "🎶", title: "Playlist", note: "Carols to play" },
];

function Home({ content, onNavigate, onLogout }) {
  const [qi, setQi] = useState(0);
  const days = daysToChristmas();
  useEffect(() => {
    const t = setInterval(() => setQi((i) => (i + 1) % content.quotes.length), 6000);
    return () => clearInterval(t);
  }, [content.quotes.length]);
  const q = content.quotes[qi];

  return (
    <div className="page">
      <header className="top"><span>🎄 Secret Santa</span><div className="top-right"><BackgroundPicker /><button className="link" onClick={onLogout}>Log out</button></div></header>
      <section className="hero">
        <h1 className="title">Merry Christmas{content.name ? `, ${content.name}` : ""}!</h1>
        <p className="count">{days === 0 ? "🎉 It's Christmas Day! 🎉" : `${days} ${days === 1 ? "day" : "days"} to Christmas`}</p>
        <blockquote key={qi} className="quote">“{q.q}”<footer>— {q.a}</footer></blockquote>
        <button className="btn big-btn" onClick={() => onNavigate("gifts")}>🎁 Explore Gift Items</button>
      </section>
      <div className="nav-grid">
        {NAV.map((n) => (
          <button key={n.view} className="nav-tile" onClick={() => onNavigate(n.view)}>
            <span className="emoji">{n.emoji}</span>{n.title}<br /><small>{n.note}</small>
          </button>
        ))}
      </div>
      <h2 className="section">Christmas Wishes For You</h2>
      <div className="grid">
        {content.wishes.map((w, i) => (
          <div className="card wish" key={i} style={{ animationDelay: `${i * 80}ms` }}>
            <h3>{w.title}</h3><p>{w.text}</p>
          </div>
        ))}
      </div>
      <footer className="foot">Made with ❤️ by Santa's helper · Ho ho ho! 🎅</footer>
    </div>
  );
}

function Gifts({ onBack }) {
  return (
    <div className="page">
      <header className="top"><button className="link" onClick={onBack}>← Back</button><span>🎁 Gifts</span></header>
      <h1 className="title small">Santa's Gift Picks</h1>
      <p className="muted center-text">Something special, just for you.</p>
      <div className="grid gifts">
        {GIFTS.map((g, i) => (
          <div className="card gift" key={i}>
            <div className="img">
              <img src={g.image} alt={g.name} onError={(e) => { e.currentTarget.style.display = "none"; e.currentTarget.nextSibling.style.display = "flex"; }} />
              <div className="ph">{g.emoji}</div>
            </div>
            <h3>{g.name}</h3>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem("santa_token"));
  const [content, setContent] = useState(null);
  const [view, setView] = useState("home");

  const logout = () => { localStorage.removeItem("santa_token"); setToken(null); setContent(null); setView("home"); };
  const [showNotice, setShowNotice] = useState(false);
  useEffect(() => { applySavedBackground(); }, []);
  const login = (t) => { localStorage.setItem("santa_token", t); setToken(t); setShowNotice(true); };

  useEffect(() => {
    if (!token) return;
    api("/api/content", null, token).then(setContent).catch((e) => { if (e.status === 401) logout(); });
  }, [token]);

  return (
    <>
      <Snow />
      {showNotice && token && <Notice onClose={() => setShowNotice(false)} />}
      {!token ? <Login onLogin={login} />
        : !content ? <div className="center"><p className="muted">Loading the magic…</p></div>
        : view === "gifts" ? <Gifts onBack={() => setView("home")} />
        : view === "letter" ? <Letter token={token} onBack={() => setView("home")} />
        : view === "sleigh" ? <SleighPacking onBack={() => setView("home")} />
        : view === "playlist" ? <Playlist onBack={() => setView("home")} />
        : <Home content={content} onNavigate={setView} onLogout={logout} />}
    </>
  );
}
