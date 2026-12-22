// Canvas rendering for The Glasshouse at Dusk. Draws the whole room in one frame.
export const W = 1280, H = 720;

export const HOTSPOTS = [
  { id: 'toolbox', x: 120, y: 500, w: 170, h: 110, label: 'Toolbox' },
  { id: 'planter', x: 350, y: 480, w: 240, h: 140, label: 'Big planter' },
  { id: 'sign', x: 90, y: 170, w: 260, h: 120, label: 'Watering board' },
  { id: 'pots', x: 420, y: 300, w: 300, h: 130, label: 'Prize pots' },
  { id: 'keypad', x: 880, y: 250, w: 120, h: 170, label: 'Keypad lock' },
  { id: 'dial', x: 1020, y: 250, w: 170, h: 170, label: 'Symbol dial' },
  { id: 'padlock', x: 930, y: 460, w: 90, h: 110, label: 'Brass padlock' },
  { id: 'door', x: 840, y: 110, w: 360, h: 500, label: 'Glasshouse door' },
];

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function text(c, t, x, y, size, color, align = 'center', bold = false) {
  c.fillStyle = color; c.font = `${bold ? 'bold ' : ''}${size}px Georgia, serif`;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(t, x, y);
}
function plant(c, x, y, scale, flower) {
  c.strokeStyle = '#2e6b34'; c.lineWidth = 5 * scale;
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 8 * scale, y - 50 * scale, x, y - 95 * scale); c.stroke();
  c.fillStyle = '#3f9142';
  for (const [dx, dy, a] of [[-26, -45, -0.7], [26, -65, 0.7], [-20, -80, -0.5]]) {
    c.save(); c.translate(x + dx * scale, y + dy * scale); c.rotate(a);
    c.beginPath(); c.ellipse(0, 0, 26 * scale, 11 * scale, 0, 0, Math.PI * 2); c.fill(); c.restore();
  }
  if (flower) {
    c.fillStyle = flower;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      c.beginPath(); c.ellipse(x + Math.cos(a) * 17 * scale, y - 105 * scale + Math.sin(a) * 17 * scale, 15 * scale, 10 * scale, a, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = '#f7c948'; c.beginPath(); c.arc(x, y - 105 * scale, 11 * scale, 0, Math.PI * 2); c.fill();
  }
}
function pot(c, x, y, flower) {
  plant(c, x, y - 30, 0.85, flower);
  c.fillStyle = '#b5651d'; c.beginPath();
  c.moveTo(x - 42, y - 30); c.lineTo(x + 42, y - 30); c.lineTo(x + 32, y + 38); c.lineTo(x - 32, y + 38); c.closePath(); c.fill();
  c.fillStyle = '#8f4e14'; c.fillRect(x - 46, y - 42, 92, 16);
}
const SYMBOL_DRAW = {
  rose(c, x, y) { c.fillStyle = '#d64550'; c.beginPath(); c.arc(x, y, 17, 0, Math.PI * 2); c.fill(); c.fillStyle = '#a62b36'; c.beginPath(); c.arc(x, y, 8, 0, Math.PI * 2); c.fill(); },
  sun(c, x, y) { c.strokeStyle = '#e8a13a'; c.lineWidth = 4; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); c.lineTo(x + Math.cos(a) * 23, y + Math.sin(a) * 23); c.stroke(); } c.fillStyle = '#f7c948'; c.beginPath(); c.arc(x, y, 13, 0, Math.PI * 2); c.fill(); },
  violet(c, x, y) { c.fillStyle = '#8b6cc9'; for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; c.beginPath(); c.ellipse(x + Math.cos(a) * 12, y + Math.sin(a) * 12, 11, 8, a, 0, Math.PI * 2); c.fill(); } c.fillStyle = '#fff3b0'; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill(); },
  leaf(c, x, y) { c.fillStyle = '#3f9142'; c.save(); c.translate(x, y); c.rotate(-0.6); c.beginPath(); c.ellipse(0, 0, 22, 11, 0, 0, Math.PI * 2); c.fill(); c.restore(); },
};

export function draw(c, s, hover) {
  // dusk sky through glass
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#2b3a67'); sky.addColorStop(0.55, '#7a5c7e'); sky.addColorStop(1, '#e8a87c');
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  c.fillStyle = '#f7e8b0'; c.beginPath(); c.arc(180, 110, 34, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [x, y] of [[420, 70], [620, 50], [760, 95], [300, 150], [540, 130]]) { c.beginPath(); c.arc(x, y, 2.5, 0, Math.PI * 2); c.fill(); }
  // glass panes
  c.strokeStyle = 'rgba(220,240,235,0.35)'; c.lineWidth = 3;
  for (let x = 0; x <= W; x += 160) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 620); c.stroke(); }
  for (let y = 0; y <= 620; y += 155) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  // floor
  c.fillStyle = '#4a3b31'; c.fillRect(0, 620, W, 100);
  c.fillStyle = '#5d4a3c'; for (let x = 0; x < W; x += 128) c.fillRect(x, 620, 62, 100);
  // bench
  c.fillStyle = '#6b4a2f'; c.fillRect(60, 430, 700, 22); c.fillRect(90, 452, 24, 168); c.fillRect(700, 452, 24, 168);
  // hanging plants
  for (const x of [240, 520, 700]) {
    c.strokeStyle = '#2e6b34'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 70); c.stroke();
    plant(c, x, 150, 0.7, null);
  }
  // watering board (plain-sight clue)
  c.fillStyle = '#f3e9d2'; rr(c, 90, 170, 260, 120, 8); c.fill();
  c.strokeStyle = '#6b4a2f'; c.lineWidth = 5; rr(c, 90, 170, 260, 120, 8); c.stroke();
  text(c, 'WATERING BOARD', 220, 198, 20, '#4a3b31', 'center', true);
  text(c, 'MIST 4 · FEED 1 · PRUNE 7', 220, 238, 18, '#7a3b2e', 'center', true);
  text(c, 'every dusk, no excuses', 220, 268, 16, '#6b5a4a');
  // prize pots (dial clue)
  pot(c, 470, 400, '#d64550'); pot(c, 570, 400, '#f7c948'); pot(c, 670, 400, '#8b6cc9');
  text(c, 'prize row', 570, 462, 16, '#f3e9d2');
  // toolbox
  c.fillStyle = '#9c3d34'; rr(c, 120, 520, 170, 90, 10); c.fill();
  c.fillStyle = '#7c2d26'; c.fillRect(120, 552, 170, 10);
  c.strokeStyle = '#5e201a'; c.lineWidth = 7; c.beginPath(); c.arc(205, 522, 42, Math.PI, 0); c.stroke();
  text(c, 'TOOLBOX', 205, 585, 18, '#f3e9d2', 'center', true);
  // big planter
  c.fillStyle = '#7a4a2b'; rr(c, 350, 520, 240, 100, 12); c.fill();
  c.fillStyle = '#3a2a1e'; c.beginPath(); c.ellipse(470, 522, 112, 20, 0, 0, Math.PI * 2); c.fill();
  plant(c, 410, 530, 0.9, null); plant(c, 530, 530, 1.05, '#e88ca0');
  // door
  const open = s.escaped;
  c.fillStyle = open ? '#ffe9b8' : '#31572c'; rr(c, 840, 110, 360, 500, 14); c.fill();
  c.strokeStyle = '#1d3520'; c.lineWidth = 8; rr(c, 840, 110, 360, 500, 14); c.stroke();
  if (open) {
    const glow = c.createLinearGradient(840, 110, 1200, 610);
    glow.addColorStop(0, '#fff6d8'); glow.addColorStop(1, '#f2b879');
    c.fillStyle = glow; rr(c, 856, 126, 328, 468, 10); c.fill();
    text(c, 'OUT INTO THE', 1020, 300, 34, '#7a4a2b', 'center', true);
    text(c, 'EVENING AIR', 1020, 345, 34, '#7a4a2b', 'center', true);
  } else {
    c.fillStyle = 'rgba(200,230,220,0.25)'; c.fillRect(876, 146, 288, 180);
    c.strokeStyle = 'rgba(220,240,235,0.5)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(1020, 146); c.lineTo(1020, 326); c.moveTo(876, 236); c.lineTo(1164, 236); c.stroke();
  }
  // keypad lock
  c.fillStyle = s.locks.keypad ? '#3f9142' : '#263238'; rr(c, 880, 250, 120, 170, 12); c.fill();
  text(c, s.locks.keypad ? 'OPEN' : (s.keypadInput.padEnd(3, '·')), 940, 282, 26, '#b7f0c0', 'center', true);
  for (let i = 0; i < 9; i++) {
    const x = 905 + (i % 3) * 35, y = 322 + Math.floor(i / 3) * 32;
    c.fillStyle = '#eceff1'; rr(c, x - 14, y - 13, 28, 26, 5); c.fill();
    text(c, String(i + 1), x, y + 1, 17, '#263238', 'center', true);
  }
  // symbol dial lock
  c.fillStyle = s.locks.dial ? '#3f9142' : '#4a3b31'; rr(c, 1020, 250, 170, 170, 12); c.fill();
  text(c, 'SYMBOL DIAL', 1105, 276, 16, '#f3e9d2', 'center', true);
  s.dials.forEach((sym, i) => {
    const x = 1058 + i * 47, y = 345;
    c.fillStyle = '#f3e9d2'; c.beginPath(); c.arc(x, y, 30, 0, Math.PI * 2); c.fill();
    SYMBOL_DRAW[sym](c, x, y);
    text(c, '▲', x, y - 44, 14, '#f7c948');
  });
  text(c, s.locks.dial ? 'OPEN' : 'click a wheel', 1105, 398, 15, '#f3e9d2');
  // padlock
  c.strokeStyle = '#c9a227'; c.lineWidth = 10;
  c.beginPath(); c.arc(975, 492, 26, Math.PI, s.locks.padlock ? Math.PI * 0.35 : 0); c.stroke();
  c.fillStyle = s.locks.padlock ? '#3f9142' : '#c9a227'; rr(c, 935, 492, 80, 72, 10); c.fill();
  c.fillStyle = '#4a3b31'; c.beginPath(); c.arc(975, 520, 9, 0, Math.PI * 2); c.fill(); c.fillRect(971, 520, 8, 18);
  text(c, s.locks.padlock ? 'OPEN' : 'PADLOCK', 975, 588, 15, '#f3e9d2', 'center', true);
  // lock status pips
  [['keypad', 900], ['dial', 1020], ['padlock', 1140]].forEach(([k, x]) => {
    c.fillStyle = s.locks[k] ? '#7be495' : '#e05a4e';
    c.beginPath(); c.arc(x, 84, 13, 0, Math.PI * 2); c.fill();
    text(c, k, x, 58, 15, '#f3e9d2', 'center', true);
  });
  // title + message + inventory bar
  text(c, 'THE GLASSHOUSE AT DUSK', 400, 42, 30, '#fff6d8', 'center', true);
  c.fillStyle = 'rgba(20,26,22,0.88)'; rr(c, 40, 632, 820, 72, 12); c.fill();
  text(c, s.message, 64, 668, 20, '#f3e9d2', 'left');
  c.fillStyle = 'rgba(20,26,22,0.88)'; rr(c, 880, 632, 360, 72, 12); c.fill();
  text(c, 'INVENTORY', 1060, 648, 14, '#b7f0c0', 'center', true);
  if (!s.inventory.length) text(c, '(empty — click things to search)', 1060, 680, 16, '#cfd8dc');
  s.inventory.forEach((item, i) => {
    const x = 950 + i * 110;
    c.fillStyle = s.selected === item ? '#f7c948' : '#37474f'; rr(c, x - 50, 662, 100, 34, 8); c.fill();
    text(c, item, x, 680, 16, s.selected === item ? '#263238' : '#eceff1', 'center', true);
  });
  if (hover) {
    const h = HOTSPOTS.find((v) => v.id === hover);
    if (h) { c.strokeStyle = 'rgba(247,201,72,0.9)'; c.lineWidth = 3; c.setLineDash([8, 6]); rr(c, h.x, h.y, h.w, h.h, 10); c.stroke(); c.setLineDash([]); }
  }
  if (s.escaped) {
    c.fillStyle = 'rgba(20,26,22,0.82)'; rr(c, 340, 240, 600, 220, 18); c.fill();
    text(c, 'YOU ESCAPED!', 640, 300, 46, '#7be495', 'center', true);
    text(c, `Time ${s.escapeSeconds}s · Clicks ${s.clicks} · Hints ${s.hints}`, 640, 355, 24, '#f3e9d2');
    text(c, 'Press R to play again', 640, 405, 20, '#cfd8dc');
  }
}
