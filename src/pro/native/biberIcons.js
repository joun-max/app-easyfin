// ─────────────────────────────────────────────────────────────────────────────
// Biber-Icon-Set — Zuordnung Emoji → einheitliches Piktogramm der Markenwelt
// (flach, einfarbig #0177b3, AI-Studio-generiert; Dateien in
// public/biber-icons/<slug>.png, 512×512 mit Alpha).
// Varianten mit/ohne Variation Selector (U+FE0F) sind beide gelistet;
// biberIconPfad() normalisiert zusätzlich. Nicht gemappte Zeichen liefern
// null — <BiberIcon> fällt dann auf das Emoji selbst zurück.
// ─────────────────────────────────────────────────────────────────────────────

const P = (slug) => `/biber-icons/${slug}.png`;

export const BIBER_ICONS = {
  '💼': P('aktentasche'),
  '🏢': P('buerogebaeude'),
  '🛠': P('werkzeug'),
  '🛠️': P('werkzeug'),
  '📝': P('notizblatt'),
  '🏃': P('laeufer'),
  '🤝': P('handschlag'),
  '🏠': P('haus'),
  '☀': P('sonne'),
  '☀️': P('sonne'),
  '📚': P('buecher'),
  '📱': P('smartphone'),
  '🚗': P('auto'),
  '⚡': P('blitz'),
  '🔄': P('kreispfeile'),
  '🚫': P('verboten'),
  '👴': P('senior'),
  '👤': P('person'),
  '🌾': P('aehre'),
  '🏛': P('amtsgebaeude'),
  '🏛️': P('amtsgebaeude'),
  '💶': P('geldschein'),
  '📋': P('klemmbrett'),
  '🔢': P('rangfolge'),
  '⚖': P('waage'),
  '⚖️': P('waage'),
  '📜': P('urkunde'),
  '🚨': P('alarm'),
  '🔨': P('hammer'),
  '🏚': P('haus-verfallen'),
  '🏚️': P('haus-verfallen'),
  '🏗': P('kran'),
  '🏗️': P('kran'),
  '🏘': P('haeuser'),
  '🏘️': P('haeuser'),
  '📐': P('winkel'),
  '🌳': P('baum'),
  '⛔': P('stopp'),
  '⚠': P('warnung'),
  '⚠️': P('warnung'),
  '🔍': P('lupe'),
  '🔎': P('lupe'),
  '🛡': P('schild'),
  '🛡️': P('schild'),
  '🏦': P('bank'),
  '✅': P('haken'),
  '📊': P('diagramm'),
  '🔗': P('kette'),
  '📗': P('buch'),
  '📘': P('buch'),
  '📈': P('kurve-steigend'),
  '✨': P('funkeln'),
  '📄': P('dokument'),
  '👥': P('personen'),
  '🤖': P('roboter'),
  '🔒': P('schloss'),
  '📎': P('bueroklammer'),
  '⏱': P('stoppuhr'),
  '⏱️': P('stoppuhr'),
  '📍': P('pin'),
  '💰': P('geldsack'),
  '📅': P('kalender'),
  '🗓': P('kalender'),
  '🗓️': P('kalender'),
  '🔑': P('haus-schluessel'),
  '🔧': P('haus-werkzeug'),
  '📉': P('kurve-fallend'),
  '💳': P('karte'),
  '✉': P('brief'),
  '✉️': P('brief'),
  '📧': P('brief'),
  '⏳': P('sanduhr'),
  '⌛': P('sanduhr'),
  '💡': P('gluehbirne'),
  '🎯': P('ziel'),
  '📤': P('upload'),
  '📞': P('telefon'),
  '☎': P('telefon'),
  '☎️': P('telefon'),
  '⚙': P('zahnrad'),
  '⚙️': P('zahnrad'),
  '🔥': P('flamme'),
  '❌': P('kreuz'),
  '🎂': P('torte'),
  '🏰': P('biberburg')
};

/** Icon-Pfad für ein Emoji — tolerant gegenüber Variation Selector U+FE0F. */
export function biberIconPfad(zeichen) {
  if (!zeichen) return null;
  const z = String(zeichen).trim();
  return BIBER_ICONS[z] ?? BIBER_ICONS[z.replace(/️/g, '')] ?? null;
}
