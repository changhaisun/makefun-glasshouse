# The Glasshouse at Dusk

An original single-room escape game. You are locked in a glasshouse at dusk;
the door is held by three locks — a keypad, a symbol dial, and a brass padlock.
Every clue is hidden in plain sight: a watering board, a row of prize pots,
and something buried in the big planter.

## How to play

- **Mouse:** click objects to search them, click keypad digits, click dial wheels,
  click inventory items to hold them.
- **Keyboard:** `1`–`9` type the keypad, `Q`/`W`/`E` turn the three dial wheels,
  `H` for a hint, `R` to restart, `Tab` + `Enter` to play without a mouse.

Find the trowel, dig up the brass key, read the watering board for the code,
match the dial to the prize pots, and open all three locks to escape.
Your time, clicks, and hints are scored at the end.

## Run locally

```sh
node serve.ts
# open http://localhost:8080
```

The game is plain static files under `game/` and plays fully offline in a
desktop browser. No libraries, no network requests, all art and sound are
generated in code.

## License

MIT — see `LICENSE`.
