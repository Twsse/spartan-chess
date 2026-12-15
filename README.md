# Spartan Chess

A browser-based implementation of Spartan chess — a chess variant with different starting armies (Persians vs. Spartans) and unique pieces like the Hoplite, Warlord, and General — playable against a bot, entirely client-side.

**Play it here:** https://spartan-chess.vercel.app

## What's going on under the hood

There's no backend — everything runs as WASM/JS in your browser:

- **[Fairy-Stockfish](https://github.com/ianfab/Fairy-Stockfish)**, compiled to WASM, handles all the rules and game state (`ffish-es6`). Spartan chess is natively supported by Fairy-Stockfish, so no custom rules engine was needed.
- The same Fairy-Stockfish build also provides the bot, running in a Web Worker so it doesn't block the UI, talked to over plain UCI commands.
- **[react-chessboard](https://github.com/Clariity/react-chessboard)** renders the board. It's MIT-licensed, which mattered here: the engines above are GPL-3.0, and keeping them at arm's length (communicating over a message protocol instead of linking them into the app) meant the UI code didn't have to be GPL too.
- The six Spartan pieces don't have standard chess art, so they're custom SVGs (used with permission — see below).

Because everything runs in the browser, hosting this costs nothing — no server, no database, no API bills. Vercel's free tier serves the static files.

## Features

- Play against the bot at three difficulty levels
- An interactive tutorial that teaches each Spartan piece's movement one at a time
- A piece guide and rules page
- Some history/background on Spartan chess and Sparta itself
- Full mobile support

## Running it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Note: the chess engine needs a secure context (HTTPS or localhost) to run at all, since it depends on `SharedArrayBuffer`.

## License

The app code here is MIT-licensed. The chess engines it talks to (`ffish-es6`, Fairy-Stockfish) are GPL-3.0 and run as separate processes, not linked into this code, communicating only over the UCI text protocol (the same pattern lichess uses). The Spartan piece artwork is used with permission from the artist.
