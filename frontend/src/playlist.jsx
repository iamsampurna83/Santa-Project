import { useState } from "react";
import "./playlist.css";

// Each song needs a YouTube video ID: the part after "v=" in the link (e.g. "dQw4w9WgXcQ").
// Put the ID in `vid`. Songs without an ID show a YouTube search link instead.
const CAROLS = [
  { title: "Carol of the Bells", artist: "Traditional", vid: "FSCo5dZ42v8" },
  { title: "Jingle Bells", artist: "Classic", vid: "" },
  { title: "Silent Night", artist: "Classic", vid: "" },
  { title: "All I Want for Christmas Is You", artist: "Mariah Carey", vid: "" },
  { title: "Last Christmas", artist: "Wham!", vid: "" },
  { title: "White Christmas", artist: "Bing Crosby", vid: "" },
  { title: "Rudolph the Red-Nosed Reindeer", artist: "Classic", vid: "" },
  { title: "Deck the Halls", artist: "Classic", vid: "" },
  { title: "We Wish You a Merry Christmas", artist: "Classic", vid: "" },
  { title: "O Holy Night", artist: "Classic", vid: "" },
  { title: "Feliz Navidad", artist: "José Feliciano", vid: "" },
];

const searchUrl = (c) =>
  "https://www.youtube.com/results?search_query=" + encodeURIComponent(`${c.title} ${c.artist}`);

export default function Playlist({ onBack }) {
  const [current, setCurrent] = useState(null);
  const song = current === null ? null : CAROLS[current];

  return (
    <div className="page">
      <header className="top"><button className="link" onClick={onBack}>← Back</button><span>🎶 Playlist</span></header>
      <h1 className="title small">Christmas Playlist</h1>

      {song && (
        <div className="player card">
          <button className="player-close" aria-label="Close player" title="Close" onClick={() => setCurrent(null)}>✕</button>
          <p className="now"><strong>{song.title}</strong> · {song.artist}</p>
          {song.vid ? (
            <iframe
              key={song.vid}
              className="player-frame"
              src={`https://www.youtube.com/embed/${song.vid}?autoplay=1&rel=0`}
              title={song.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <p className="muted">Video link not added yet. <a href={searchUrl(song)} target="_blank" rel="noopener noreferrer">Search on YouTube</a></p>
          )}
          <div className="player-controls">
            <button className="btn" onClick={() => setCurrent(current - 1)} disabled={current === 0}>⏮ Previous</button>
            <button className="btn" onClick={() => setCurrent(current + 1)} disabled={current === CAROLS.length - 1}>Next ⏭</button>
          </div>
        </div>
      )}

      <p className="muted center-text">{song ? "Tap another song to change." : "Tap a song to play it."}</p>
      <ol className="playlist">
        {CAROLS.map((c, i) => (
          <li key={c.title}>
            <button className={`song ${current === i ? "active" : ""}`} onClick={() => setCurrent(i)}>
              <span className="num">{i + 1}</span>
              <span className="info"><strong>{c.title}</strong><small>{c.artist}</small></span>
              <span className="play">{current === i ? "🔊" : "▶"}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
