import "./playlist.css";

// Edit this list to change the songs. Each item opens a YouTube search for that song.
const CAROLS = [
  { title: "Jingle Bells", artist: "Classic" },
  { title: "Silent Night", artist: "Classic" },
  { title: "All I Want for Christmas Is You", artist: "Mariah Carey" },
  { title: "Last Christmas", artist: "Wham!" },
  { title: "White Christmas", artist: "Bing Crosby" },
  { title: "Rudolph the Red-Nosed Reindeer", artist: "Classic" },
  { title: "Deck the Halls", artist: "Classic" },
  { title: "We Wish You a Merry Christmas", artist: "Classic" },
  { title: "O Holy Night", artist: "Classic" },
  { title: "Feliz Navidad", artist: "José Feliciano" },
];

const searchUrl = (c) =>
  "https://www.youtube.com/results?search_query=" + encodeURIComponent(`${c.title} ${c.artist}`);

export default function Playlist({ onBack }) {
  return (
    <div className="page">
      <header className="top"><button className="link" onClick={onBack}>← Back</button><span>🎶 Playlist</span></header>
      <h1 className="title small">Christmas Playlist</h1>
      <p className="muted center-text">Tap a song to listen on YouTube.</p>
      <ol className="playlist">
        {CAROLS.map((c, i) => (
          <li key={c.title}>
            <a href={searchUrl(c)} target="_blank" rel="noopener noreferrer">
              <span className="num">{i + 1}</span>
              <span className="info"><strong>{c.title}</strong><small>{c.artist}</small></span>
              <span className="play">▶</span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
