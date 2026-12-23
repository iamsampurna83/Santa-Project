import { useState } from "react";
import "./notice.css";

// Your own animated GIF goes here: frontend/public/notice/sorry.gif
// If the file is missing, the built-in animated cartoon is shown instead.
const GIF_URL = "/notice/sorry.gif";

function SorryCartoon() {
  return (
    <div className="sorry-cartoon" aria-hidden="true">
      <div className="bubble">Sorry, sorry!</div>
      <svg viewBox="0 0 120 120" className="toon">
        <g className="head">
          <circle cx="60" cy="62" r="42" fill="#ffd9b0" stroke="#5a2a10" strokeWidth="3" />
          <path d="M22 44 Q60 4 98 44 L92 36 Q60 14 28 36 Z" fill="#c8102e" />
          <circle cx="60" cy="18" r="8" fill="#fff" />
          <g className="eyes">
            <ellipse cx="45" cy="58" rx="5" ry="6" fill="#2b1608" />
            <ellipse cx="75" cy="58" rx="5" ry="6" fill="#2b1608" />
          </g>
          <path d="M40 80 Q60 66 80 80" fill="none" stroke="#5a2a10" strokeWidth="3" strokeLinecap="round" />
          <path d="M38 48 L48 52" stroke="#5a2a10" strokeWidth="3" strokeLinecap="round" className="brow-l" />
          <path d="M82 48 L72 52" stroke="#5a2a10" strokeWidth="3" strokeLinecap="round" className="brow-r" />
          <ellipse cx="34" cy="70" rx="6" ry="4" fill="#ff8a8a" opacity=".7" />
          <ellipse cx="86" cy="70" rx="6" ry="4" fill="#ff8a8a" opacity=".7" />
        </g>
      </svg>
    </div>
  );
}

export default function Notice({ onClose }) {
  const [useGif, setUseGif] = useState(true);

  return (
    <div className="notice-backdrop" role="dialog" aria-modal="true">
      <div className="notice-card">
        {useGif ? (
          <img className="notice-gif" src={GIF_URL} alt="Sorry sorry" onError={() => setUseGif(false)} />
        ) : (
          <SorryCartoon />
        )}
        <p className="notice-text">Please don't reveal the names otherwise we will not enjoy the game.</p>
        <p className="notice-text">Password is on your table, write it on a paper.</p>
        <p className="notice-sign">— vvdn Technologies</p>
        <button className="btn" onClick={onClose}>see inside if u know more</button>
      </div>
    </div>
  );
}
