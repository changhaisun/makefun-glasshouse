// Pure game state for The Glasshouse at Dusk. No DOM, no network.
export const SYMBOLS = ['rose', 'sun', 'violet', 'leaf'];
export const DIAL_TARGET = ['rose', 'sun', 'violet'];
export const CODE = '417';

export function createState() {
  return {
    locks: { keypad: false, dial: false, padlock: false },
    inventory: [],
    selected: null,
    keypadInput: '',
    dials: ['leaf', 'leaf', 'leaf'],
    message: 'The glasshouse door is held by three locks. Dusk is coming on.',
    hints: 0,
    clicks: 0,
    startedAt: Date.now(),
    escaped: false,
    escapeSeconds: null,
    focus: null,
  };
}

function say(s, text) { s.message = text; return s; }
function has(s, item) { return s.inventory.includes(item); }
function give(s, item) { if (!has(s, item)) s.inventory.push(item); }

export function allOpen(s) { return s.locks.keypad && s.locks.dial && s.locks.padlock; }

function maybeEscape(s) {
  if (allOpen(s) && !s.escaped) {
    s.escaped = true;
    s.escapeSeconds = Math.max(1, Math.round((Date.now() - s.startedAt) / 1000));
    say(s, 'All three locks spring open. Cool evening air, and you are out.');
  }
  return s;
}

export function act(s, action) {
  if (s.escaped && action.type !== 'restart') return s;
  s.clicks += action.type === 'restart' ? 0 : 1;
  switch (action.type) {
    case 'restart': return createState();
    case 'select':
      s.selected = s.selected === action.item ? null : action.item;
      return say(s, s.selected ? `Holding the ${action.item}.` : 'Hands empty.');
    case 'toolbox':
      if (!has(s, 'trowel')) { give(s, 'trowel'); s.selected = 'trowel'; return say(s, 'Inside the toolbox: a sturdy trowel. Taken.'); }
      return say(s, 'The toolbox holds twine, labels, and no more tools.');
    case 'planter':
      if (has(s, 'brass key')) return say(s, 'The soil is turned over. Nothing else buried here.');
      if (s.selected === 'trowel' || has(s, 'trowel')) {
        give(s, 'brass key'); s.selected = 'brass key';
        return say(s, 'The trowel strikes metal. A brass key, buried for safekeeping.');
      }
      return say(s, 'Loose dark soil. Digging by hand would take all evening.');
    case 'sign':
      return say(s, 'Watering board, in plain sight: MIST 4 · FEED 1 · PRUNE 7.');
    case 'pots':
      return say(s, 'Three prize pots in a row: a red rose, a yellow sunflower, a violet.');
    case 'keypadDigit': {
      if (s.locks.keypad) return say(s, 'The keypad lock is already open.');
      s.keypadInput = (s.keypadInput + action.digit).slice(-3);
      if (s.keypadInput.length === 3) {
        if (s.keypadInput === CODE) { s.locks.keypad = true; say(s, 'Click. The keypad lock releases.'); return maybeEscape(s); }
        s.keypadInput = '';
        return say(s, 'A flat buzz. Wrong code. The watering board might help.');
      }
      return say(s, `Keypad: ${s.keypadInput.padEnd(3, '·')}`);
    }
    case 'dial': {
      if (s.locks.dial) return say(s, 'The symbol dial is already set and open.');
      const i = action.index;
      s.dials[i] = SYMBOLS[(SYMBOLS.indexOf(s.dials[i]) + 1) % SYMBOLS.length];
      if (s.dials.join() === DIAL_TARGET.join()) {
        s.locks.dial = true; say(s, 'Rose, sun, violet. The dial lock turns with a soft thunk.');
        return maybeEscape(s);
      }
      return say(s, `Dial ${i + 1} now shows ${s.dials[i]}.`);
    }
    case 'padlock':
      if (s.locks.padlock) return say(s, 'The brass padlock hangs open.');
      if (has(s, 'brass key')) {
        s.locks.padlock = true; say(s, 'The brass key fits. The padlock drops open.');
        return maybeEscape(s);
      }
      return say(s, 'A heavy brass padlock. It wants its key.');
    case 'door':
      if (allOpen(s)) return maybeEscape(s);
      const left = [!s.locks.keypad && 'keypad', !s.locks.dial && 'symbol dial', !s.locks.padlock && 'padlock'].filter(Boolean);
      return say(s, `Still locked: ${left.join(', ')}.`);
    case 'hint': {
      s.hints += 1;
      if (!has(s, 'trowel')) return say(s, 'Hint: gardeners keep tools in the toolbox, left of the bench.');
      if (!has(s, 'brass key')) return say(s, 'Hint: loose soil in the big planter hides things well.');
      if (!s.locks.keypad) return say(s, 'Hint: read the watering board, then type its three numbers.');
      if (!s.locks.dial) return say(s, 'Hint: match the dial to the three prize pots, left to right.');
      if (!s.locks.padlock) return say(s, 'Hint: the brass key opens the brass padlock.');
      return say(s, 'Hint: the door is open. Walk out.');
    }
    default: return s;
  }
}
