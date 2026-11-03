/**
 * ── Geteilte Vertrags-Metadaten (1:1-Port) ───────────────────────────────────
 *
 * PORT von C:\dev\easyhypo-cowork\lib\vertragMeta.ts (78 Z.) — nur die
 * TypeScript-Typen sind entfernt. Anzeigetexte WÖRTLICH wie im Original
 * (Martins Auftrag: „die Vertragsansicht aus easyhypo vollständig
 * übernommen"), weil sie identisch in easyhypo erscheinen.
 *
 * Eine Quelle für Formular, Liste und Auswertung, damit UI und Jahresbeitrag
 * konsistent sind. Die enum-Werte entsprechen den Enums in
 * src/server/modelle/Vertrag.js (Collection `vertrags`).
 */

/** Die drei Anlage-Wege aus dem „Typ wählen"-Flow. */
export const VERTRAGSTYPEN = [
  {
    value: 'serviciert',
    label: 'Servicierter Antrag',
    beschreibung:
      'Gerne reichen wir Deinen Antrag ein und übernehmen die Antragsverfolgung sowie Vertragsdatenpflege.',
    cta: 'Ich mag Service'
  },
  {
    value: 'eigen',
    label: 'Eigener Antrag',
    beschreibung:
      'Der Antrag wird nur als Datensatz erfasst. Um den Antragsprozess sowie alle Folgeprozesse kümmerst Du Dich selbst.',
    cta: 'Ich mag Arbeit'
  },
  {
    value: 'fremd',
    label: 'Fremdvertrag',
    beschreibung:
      'Der Vertrag wird als Datensatz erfasst. Anschließend ist bspw. eine Bestandsübertragung möglich.',
    cta: 'Fremdvertrag anlegen'
  }
];

export function getVertragstyp(value) {
  return VERTRAGSTYPEN.find((t) => t.value === value);
}

/** `proJahr` = Zahlungen pro Jahr (für die Jahresbeitrag-Hochrechnung; einmalig = 0). */
export const ZAHLWEISEN = [
  { value: 'jaehrlich', label: 'jährlich', proJahr: 1 },
  { value: 'halbjaehrlich', label: 'halbjährlich', proJahr: 2 },
  { value: 'vierteljaehrlich', label: 'vierteljährlich', proJahr: 4 },
  { value: 'monatlich', label: 'monatlich', proJahr: 12 },
  { value: 'einmalig', label: 'einmalig', proJahr: 0 }
];

export function zahlweiseLabel(value) {
  return ZAHLWEISEN.find((z) => z.value === value)?.label ?? value ?? 'jährlich';
}

export const VERTRAGSSTATUS = [
  { value: 'aktiv', label: 'Aktiv' },
  { value: 'beantragt', label: 'Beantragt' },
  { value: 'mitversichert', label: 'Mitversichert' },
  { value: 'ruhend', label: 'Ruhend' },
  { value: 'storniert', label: 'Storniert' }
];

export function statusLabel(value) {
  return VERTRAGSSTATUS.find((s) => s.value === value)?.label ?? value ?? 'Aktiv';
}

/**
 * FEINER Vertragsstatus für die Übersicht (Martins Auftrag, verbatim,
 * 06.08.2026: „Bitte auch die Stati der Verträge darstellen … Aktiv
 * beitragsfrei Fremd akviv u Bestandsübertragung x aktiv ohne betreuung …
 * in beantragung").
 *
 * Der Bestandssync speichert das originale AMEISE-Status-Label in
 * details.ameiseStatusLabel (vollständige Liste, verifiziert 13.07.2026:
 * B beantragt · A aktiv · N beitragsfrei · H aktiv Honorar · S storniert ·
 * P abgelegt · E beantragt (DV) · F aktiv (DV) · R beitragsfrei (DV) ·
 * U in Bestandsübertragung · X aktiv ohne Betreuung · Y storniert (DV) ·
 * Z abgelegt (DV) · K aktiv Korrespondenz · V in Komplettübertragung).
 * Angezeigt wird dieses Label ohne Code-Präfix („F - aktiv (DV)" → „Aktiv (DV)");
 * manuelle Verträge fallen auf den lokalen Status zurück. Die Farbe kommt
 * IMMER aus dem lokalen Status (STATUS_FARBEN) — so bleibt die Ampel stabil.
 *
 * @returns {{ label: string, farbe: string }}
 */
export function statusFeinLabel(v) {
  const roh = String(v?.details?.ameiseStatusLabel ?? '').trim();
  const ohnePraefix = roh.replace(/^[A-Z]\s*-\s*/, '').trim();
  const label = ohnePraefix
    ? ohnePraefix.charAt(0).toUpperCase() + ohnePraefix.slice(1)
    : statusLabel(v?.status);

  return { label, farbe: STATUS_FARBEN[v?.status] ?? '#616161' };
}

/**
 * Fremdbetreuung (Martins Auftrag 12.08.2026, verbatim: „aktive verträge
 * müssen in betreut vom makler und fremdbetreuung unterteilt werden"):
 * AMEISE-Code X „aktiv ohne Betreuung" — der Vertrag liegt im Bestand, die
 * Betreuung/Courtage aber nicht beim Makler. Erkannt am Label statt am
 * Code-Präfix, weil manuell erfasste Verträge kein Präfix tragen; alle
 * übrigen Aktiv-Formen (aktiv, (DV), Honorar, Korrespondenz) gelten als
 * „Betreut vom Makler".
 */
export function istFremdbetreut(v) {
  return /ohne\s+betreuung/i.test(String(v?.details?.ameiseStatusLabel ?? ''));
}

/** Statusfarben der Vertragsansicht (wörtlich aus components/VertragDetail.jsx). */
export const STATUS_FARBEN = {
  aktiv: '#1f7a33',
  beantragt: '#b26a00',
  mitversichert: '#1976d2',
  ruhend: '#616161',
  storniert: '#C62828'
};

/** Auf das Jahr hochgerechneter Bruttobeitrag (einmalig zählt nicht laufend). */
export function jahresbeitrag(v) {
  const z = ZAHLWEISEN.find((x) => x.value === v?.zahlweise);

  return (Number(v?.beitrag) || 0) * (z ? z.proJahr : 1);
}

/**
 * Auf den Monat normalisierter Bruttobeitrag = jahresbeitrag(v) / 12.
 *
 * WARUM HIER: `beitrag` steht in der Collection `vertrags` IMMER je Zahlweise
 * (jährlich 1 200 € und monatlich 100 € sind derselbe Aufwand). Alle
 * Monatsbetrachtungen — insbesondere die Ausgabenseite der Pro-Bilanz — müssen
 * deshalb über dieselbe Zahlweisen-Tabelle rechnen wie jahresbeitrag(), sonst
 * driften Jahres- und Monatssicht auseinander. ZAHLWEISEN ist die einzige
 * Quelle dafür; die Provisionstabelle (vermittler/provision/konstanten.js) hat
 * eine ABWEICHENDE Faktorenlogik und darf hier nicht verwendet werden.
 *
 * „einmalig" hat proJahr 0 → 0 €/Monat (kein laufender Aufwand).
 * ROHWERT ohne Rundung — gerundet wird erst dort, wo angezeigt/gespeichert wird.
 */
export function monatsbeitrag(v) {
  return jahresbeitrag(v) / 12;
}

/**
 * Herkunft eines Vertrags für den Herkunfts-Chip der Liste/Vertiefung.
 * `legacyId` ist der Idempotenz-Anker der Bestandsimporte
 * ("blaudirekt:<AMEISE-Id>"), `details.ameiseSparte` setzt der
 * easyhypo-Sync (lib/blaudirekt/sync.ts).
 */
export function herkunftVon(v) {
  const legacy = String(v?.legacyId ?? '');
  if (legacy.startsWith('blaudirekt:')) {
    return { key: 'blaudirekt', label: 'blau direkt', farbe: '#0277bd' };
  }
  // Kreditverträge aus den EasyBaufi-Vorgängen des Kunden (GET /api/vertraege
  // mischt sie schreibgeschützt bei — Quelle bleiben die Falldaten).
  if (legacy.startsWith('easybaufi:')) {
    return { key: 'easybaufi', label: 'EasyBaufi', farbe: '#2e7d32' };
  }
  if (v?.details && typeof v.details === 'object') {
    const hatAmeise = Object.values(v.details).some(
      (d) => d && typeof d === 'object' && (d.ameiseSparte || d.ameiseStatusLabel)
    );
    if (hatAmeise) return { key: 'ameise', label: 'AMEISE', farbe: '#455a64' };
  }
  if (legacy) return { key: 'import', label: `Import (${legacy.split(':')[0]})`, farbe: '#616161' };

  return { key: 'manuell', label: 'manuell', farbe: '#0177b3' };
}

/** Quellen-Metadaten des Ereignisverlaufs (wörtlich aus VertragDetail.jsx). */
export const QUELLEN_META = {
  vermittler: { icon: '🧑‍💼', label: 'Vermittler', farbe: '#1976d2' },
  kunde: { icon: '👤', label: 'Kunde', farbe: '#7b1fa2' },
  gesellschaft: { icon: '🏢', label: 'Gesellschaft', farbe: '#455a64' },
  blaudirekt: { icon: '🔄', label: 'blau direkt', farbe: '#0277bd' },
  europace2: { icon: '🏦', label: 'Europace2', farbe: '#2e7d32' },
  upload: { icon: '⬆️', label: 'Upload', farbe: '#f57c00' },
  system: { icon: '⚙️', label: 'System', farbe: '#616161' }
};
