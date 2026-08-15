// Dedicated Worker that boots the pthread-based fairy-stockfish-nnue.wasm
// module and bridges its custom postMessage/addMessageListener protocol to
// plain UCI text lines over the standard Worker message channel.
//
// Main thread <-> this worker: plain UCI command/response strings.
importScripts("/engine/stockfish.js");

Stockfish({
  locateFile: (file) => `/engine/${file}`,
  mainScriptUrlOrBlob: "/engine/stockfish.js",
}).then((sf) => {
  sf.addMessageListener((line) => postMessage(line));
  self.onmessage = (e) => sf.postMessage(e.data);
  postMessage("__ready__");
});
