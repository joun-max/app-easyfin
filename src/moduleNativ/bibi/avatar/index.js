// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „avatar" — Sammelexport.
//
// Verdrahtung (Integrations-Agent): AvatarBereich als Tab „Bibi fragen" in die
// Bibi-ContextBar hängen (Vorschlag: ganz vorn, vor „Wissen").
//
// API-Routen des Bereichs:
//   POST /api/bibi/chat   (src/pages/api/bibi/chat.js)
//   POST /api/bibi/speak  (src/pages/api/bibi/speak.js)
//
// ⚑ NICHT hier re-exportieren: *.server.js (suiteAuth, persona, wissenskontext)
//   — die laufen nur serverseitig (mongoose, Betriebswissen) und dürfen nicht
//   ins Client-Bundle geraten. Direkt aus den Routen importieren.
// ─────────────────────────────────────────────────────────────────────────────
export { default } from './AvatarBereich';
export { default as AvatarBereich } from './AvatarBereich';
export { default as BibiAvatar } from './BibiAvatar';
export { default as GespraechsPanel } from './GespraechsPanel';
export { default as KalibrierPanel } from './KalibrierPanel';
export * from './konstanten';
export { frageStellen, textVertonen } from './datenquelle';
export { AUSSPRACHE, MAX_TEXT, aussprache, viseme, toVisemes } from './visemeSpur';
