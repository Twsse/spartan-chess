// Dedicated Worker that boots the pthread-based fairy-stockfish-nnue.wasm
// module and bridges its custom postMessage/addMessageListener protocol to
// plain UCI text lines over the standard Worker message channel.
//
// Main thread <-> this worker: plain UCI command/response strings.
importScripts("/engine/stockfish.js");

// engine-client.ts only ever reads the handshake ("uciok"/"readyok") and "bestmove" lines —
// everything else (mainly the very high-frequency "info depth ... nodes ... nps ..." search
// progress spam) is dropped here rather than relayed, so a search in progress doesn't pile a
// stream of postMessage traffic onto the main thread on top of whatever else it's doing (e.g.
// a route navigation), which was making the page far more likely to lock up mid-search.
const RELEVANT_LINE = /^(bestmove|uciok|readyok)\b/;

Stockfish({
  locateFile: (file) => `/engine/${file}`,
  mainScriptUrlOrBlob: "/engine/stockfish.js",
}).then((sf) => {
  sf.addMessageListener((line) => {
    if (RELEVANT_LINE.test(line)) postMessage(line);
  });
  self.onmessage = (e) => sf.postMessage(e.data);
  postMessage("__ready__");
});
