import { useEffect, useState } from "react";
import "./sleigh.css";

const COLS = 6;
const ROWS = 8;
const TIP_LIMIT = 4; // max allowed weight difference between left and right
const BEST_KEY = "santa_sleigh_best";

const KINDS = [
  { name: "Small", w: 1, h: 1, weight: 1, emoji: "🎁" },
  { name: "Long", w: 2, h: 1, weight: 2, emoji: "🧸" },
  { name: "Tall", w: 1, h: 2, weight: 2, emoji: "🍪" },
  { name: "Big", w: 2, h: 2, weight: 3, emoji: "🎄" },
];

const randomKind = () => KINDS[Math.floor(Math.random() * KINDS.length)];
const emptyGrid = () => Array.from({ length: ROWS }, () => Array(COLS).fill(null));

// Can piece p sit with its top-left corner at (x, y) without overlapping or leaving the sleigh?
function fits(grid, p, x, y) {
  for (let dy = 0; dy < p.h; dy++) {
    for (let dx = 0; dx < p.w; dx++) {
      const r = y + dy;
      const c = x + dx;
      if (r < 0 || r >= ROWS || c < 0 || c >= COLS || grid[r][c]) return false;
    }
  }
  return true;
}

// Row where the piece comes to rest when dropped in column x (-1 = no room)
function landingY(grid, p, x) {
  if (!fits(grid, p, x, 0)) return -1;
  let y = 0;
  while (fits(grid, p, x, y + 1)) y++;
  return y;
}

function place(grid, p, x, y, id) {
  const g = grid.map((row) => row.slice());
  const cellWeight = p.weight / (p.w * p.h);
  for (let dy = 0; dy < p.h; dy++) {
    for (let dx = 0; dx < p.w; dx++) {
      g[y + dy][x + dx] = { id, emoji: p.emoji, weight: cellWeight };
    }
  }
  return g;
}

// Remove full rows and push the rest down
function clearRows(grid) {
  const kept = grid.filter((row) => row.some((cell) => !cell));
  const cleared = ROWS - kept.length;
  const empty = Array.from({ length: cleared }, () => Array(COLS).fill(null));
  return { grid: [...empty, ...kept], cleared };
}

function balance(grid) {
  let left = 0;
  let right = 0;
  grid.forEach((row) =>
    row.forEach((cell, c) => {
      if (!cell) return;
      if (c < COLS / 2) left += cell.weight;
      else right += cell.weight;
    })
  );
  return { left, right, diff: right - left };
}

function spawn(kind, grid, id) {
  const x = Math.floor((COLS - kind.w) / 2);
  return fits(grid, kind, x, 0) ? { ...kind, x, id } : null;
}

export default function SleighPacking({ onBack }) {
  const [grid, setGrid] = useState(emptyGrid);
  const [piece, setPiece] = useState(null);
  const [next, setNext] = useState(randomKind);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem(BEST_KEY) || 0));
  const [over, setOver] = useState(true);
  const [reason, setReason] = useState("");
  const [pid, setPid] = useState(0);

  const endGame = (msg, finalScore) => {
    setOver(true);
    setReason(msg);
    setPiece(null);
    if (finalScore > best) {
      setBest(finalScore);
      localStorage.setItem(BEST_KEY, String(finalScore));
    }
  };

  const start = () => {
    const first = randomKind();
    const id = pid + 1;
    setPid(id);
    setGrid(emptyGrid());
    setScore(0);
    setReason("");
    setOver(false);
    setPiece(spawn(first, emptyGrid(), id));
    setNext(randomKind());
  };

  const move = (dx) => {
    if (over || !piece) return;
    const x = piece.x + dx;
    if (x < 0 || x + piece.w > COLS) return;
    if (fits(grid, piece, x, 0)) setPiece({ ...piece, x });
  };

  const drop = () => {
    if (over || !piece) return;
    const y = landingY(grid, piece, piece.x);
    if (y < 0) return endGame("Sleigh is full!", score);

    const placed = place(grid, piece, piece.x, y, piece.id);
    const { diff } = balance(placed);
    const { grid: cleanGrid, cleared } = clearRows(placed);
    const newScore = score + 1 + cleared * 10;
    setGrid(cleanGrid);
    setScore(newScore);

    if (Math.abs(diff) > TIP_LIMIT) return endGame("The sleigh tipped over!", newScore);

    const id = pid + 1;
    setPid(id);
    const p = spawn(next, cleanGrid, id);
    if (!p) return endGame("No room for the next gift!", newScore);
    setPiece(p);
    setNext(randomKind());
  };

  // Keyboard: ← → move, ↓ or Space drop
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); move(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); move(1); }
      else if (e.key === "ArrowDown" || e.key === " ") { e.preventDefault(); drop(); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  const landing = piece ? landingY(grid, piece, piece.x) : -1;
  const { left, right, diff } = balance(grid);
  const needle = Math.max(0, Math.min(100, 50 + (diff / TIP_LIMIT) * 50));

  const cells = grid.map((row, r) =>
    row.map((cell, c) => {
      let cls = "sl-cell";
      let content = "";
      if (cell) {
        cls += " filled";
        content = cell.emoji;
      } else if (piece && r < piece.h && c >= piece.x && c < piece.x + piece.w) {
        cls += " falling";
        content = piece.emoji;
      } else if (piece && landing >= 0 && r >= landing && r < landing + piece.h && c >= piece.x && c < piece.x + piece.w) {
        cls += " ghost";
      }
      return <div key={`${r}-${c}`} className={cls}>{content}</div>;
    })
  );

  return (
    <div className="page">
      <header className="top"><button className="link" onClick={onBack}>← Back</button><span>🛷 Sleigh</span></header>
      <h1 className="title small">Santa's Sleigh Packing</h1>
      <p className="muted center-text">Fit the gifts in. Keep the sleigh balanced, or it tips over!</p>

      <div className="sl-stats">
        <span>❄️ Score {score}</span>
        <span>🏆 Best {best}</span>
        <span>Next: {next.emoji} {next.name} ({next.w}×{next.h}, ⚖️{next.weight})</span>
      </div>

      <div className="sl-balance"><div className="sl-needle" style={{ left: `${needle}%` }} /></div>
      <div className="sl-labels"><span>⬅ {left.toFixed(1)}</span><span>{right.toFixed(1)} ➡</span></div>

      <div className="sl-wrap">
        <div className="sl-board">{cells}</div>
        {over && (
          <div className="sl-over">
            <p>{reason || "Ready to pack?"}</p>
            {reason && <p>Final score: {score}</p>}
            <button className="btn big-btn" onClick={start}>{reason ? "Pack again" : "Start"}</button>
          </div>
        )}
      </div>

      <div className="sl-controls">
        <button onClick={() => move(-1)} disabled={over}>←</button>
        <button className="btn" onClick={drop} disabled={over}>Drop ⬇</button>
        <button onClick={() => move(1)} disabled={over}>→</button>
      </div>
      {piece && <p className="muted center-text">Falling: {piece.name} ⚖️{piece.weight}</p>}
    </div>
  );
}
