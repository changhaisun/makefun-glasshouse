import { createState, act } from './state.js';
import { draw, HOTSPOTS, W, H } from './render.js';

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
let state = createState();
let hover = null;
let audio = null;

function beep(freq, dur = 0.12, type = 'sine') {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.12, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is optional */ }
}

function render() { draw(ctx, state, hover); }
function doAct(action) {
  const before = JSON.stringify(state.locks);
  state = act(state, action);
  if (JSON.stringify(state.locks) !== before) { beep(880, 0.18); setTimeout(() => beep(1320, 0.22), 120); }
  else beep(520, 0.07, 'triangle');
  render();
}

function pos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
function hit(p) {
  // smallest hotspot first so locks win over the door behind them
  return [...HOTSPOTS].sort((a, b) => a.w * a.h - b.w * b.h)
    .find((h) => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h);
}

canvas.addEventListener('mousemove', (e) => { const h = hit(pos(e)); hover = h ? h.id : null; canvas.style.cursor = h ? 'pointer' : 'default'; render(); });
canvas.addEventListener('click', (e) => {
  const p = pos(e);
  // inventory bar
  if (p.y >= 662 && p.y <= 696) {
    const i = Math.floor((p.x - 900) / 110);
    if (state.inventory[i]) return doAct({ type: 'select', item: state.inventory[i] });
  }
  const h = hit(p);
  if (!h) return;
  if (h.id === 'keypad') {
    const col = Math.floor((p.x - 891) / 35), row = Math.floor((p.y - 309) / 32);
    const digit = row * 3 + col + 1;
    if (digit >= 1 && digit <= 9) return doAct({ type: 'keypadDigit', digit: String(digit) });
    return;
  }
  if (h.id === 'dial') {
    const i = Math.min(2, Math.max(0, Math.floor((p.x - 1028) / 47)));
    return doAct({ type: 'dial', index: i });
  }
  doAct({ type: h.id });
});

let tabIndex = -1;
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k >= '1' && k <= '9') return doAct({ type: 'keypadDigit', digit: k });
  if (k === 'h') return doAct({ type: 'hint' });
  if (k === 'r') return doAct({ type: 'restart' });
  if (k === 'tab') {
    e.preventDefault();
    tabIndex = (tabIndex + 1) % HOTSPOTS.length;
    hover = HOTSPOTS[tabIndex].id; render();
  }
  if ((k === 'enter' || k === ' ') && hover) {
    e.preventDefault();
    if (hover === 'dial') return doAct({ type: 'dial', index: 0 });
    if (hover !== 'keypad') doAct({ type: hover });
  }
  if (k === 'q') return doAct({ type: 'dial', index: 0 });
  if (k === 'w') return doAct({ type: 'dial', index: 1 });
  if (k === 'e') return doAct({ type: 'dial', index: 2 });
});

// Screenshot scenes: ?shot=1..4 renders a fixed state for cover images.
const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  const seq = {
    1: [],
    2: [{ type: 'toolbox' }, { type: 'planter' }, { type: 'sign' }],
    3: [{ type: 'keypadDigit', digit: '4' }, { type: 'keypadDigit', digit: '1' }],
    4: [
      { type: 'toolbox' }, { type: 'planter' },
      { type: 'keypadDigit', digit: '4' }, { type: 'keypadDigit', digit: '1' }, { type: 'keypadDigit', digit: '7' },
      { type: 'dial', index: 0 }, { type: 'dial', index: 1 }, { type: 'dial', index: 1 },
      { type: 'dial', index: 2 }, { type: 'dial', index: 2 }, { type: 'dial', index: 2 },
      { type: 'padlock' },
    ],
  }[shot] || [];
  for (const a of seq) state = act(state, a);
}
render();
