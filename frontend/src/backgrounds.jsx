const BG_KEY = "santa_background";

// Background choices shown in the header dropdown (first one is the default)
export const BACKGROUNDS = [
  { id: "classic", name: "Classic Red", value: "radial-gradient(circle at 20% 0%, #b3122a 0%, #6d0c1e 45%, #0f3b2a 100%)" },
  { id: "forest", name: "Forest Green", value: "radial-gradient(circle at 20% 0%, #1f7a3a 0%, #0f4d26 50%, #06230f 100%)" },
  { id: "midnight", name: "Midnight Blue", value: "radial-gradient(circle at 20% 0%, #1d3b7a 0%, #0f1f45 50%, #050b1e 100%)" },
  { id: "royal", name: "Royal Purple", value: "radial-gradient(circle at 20% 0%, #6b2fa3 0%, #3a1763 50%, #160a2e 100%)" },
  { id: "gold", name: "Golden Night", value: "radial-gradient(circle at 20% 0%, #c98b1a 0%, #5a3a0a 50%, #1a1005 100%)" },
  { id: "stripes", name: "Candy Stripes", value: "repeating-linear-gradient(45deg, #7a0c1e 0 22px, #5a0917 22px 44px)" },
  { id: "stars", name: "Starry Night", value: "radial-gradient(2px 2px at 20% 30%, #fff, transparent), radial-gradient(1.5px 1.5px at 70% 60%, #fff, transparent), radial-gradient(1px 1px at 40% 80%, #ffd76a, transparent), linear-gradient(180deg, #0b1030, #1b1f4a)" },
  { id: "fireplace", name: "Fireplace Glow", value: "radial-gradient(ellipse at bottom, #ff7a00 0%, #7a1d00 40%, #1a0500 100%)" },
];

function setBackground(id) {
  const bg = BACKGROUNDS.find((b) => b.id === id) || BACKGROUNDS[0];
  document.body.style.setProperty("--santa-bg", bg.value);
}

// Apply the saved choice when the app starts
export function applySavedBackground() {
  setBackground(localStorage.getItem(BG_KEY));
}

// Dropdown in the header, placed beside the Log out button
export function BackgroundPicker() {
  const current = localStorage.getItem(BG_KEY) || BACKGROUNDS[0].id;

  const choose = (e) => {
    localStorage.setItem(BG_KEY, e.target.value);
    setBackground(e.target.value);
  };

  return (
    <select className="bg-picker" aria-label="Choose background" defaultValue={current} onChange={choose}>
      {BACKGROUNDS.map((b) => (
        <option key={b.id} value={b.id}>{b.name}</option>
      ))}
    </select>
  );
}
