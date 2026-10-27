// ─────────────────────────────────────────────────────────────────────────────
// Gütertrennung — REINER RECHENKERN (keine React-, DOM- oder Netz-Abhängigkeit)
//
// 1:1-Port der Rechenfunktionen des easyhypo-Originals
// (C:/dev/easyhypo-cowork/public/easybaufi-workflow.html, Zeilen 27060–27687:
// gtGnotkg10, gtGeschaeftswert, gtCalc, gtEignungUpdate, gtSumField,
// gtUebernehmeVermoegen, gtEur/gtEur0/gtNum).
//
// RECHTSBASIS (aus dem Modulkopf des Originals übernommen):
//   GNotKG Tabelle B (Anlage 2 zu § 34 GNotKG), § 100 Abs. 1 GNotKG,
//   KV Nr. 21100 / Nr. 32014 GNotKG, § 125 GNotKG.
//   Stand 2026. Informations-/Vorbereitungshilfe, KEINE Rechtsberatung (RDG).
//
// Die Formeln sind VERBATIM übernommen — nichts geraten, nichts gerundet
// anders als im Original. Prüfbar über  npm run test:guetertrennung
// (scripts/guetertrennungAssertions.mjs).
// ─────────────────────────────────────────────────────────────────────────────

/** Mindestgeschäftswert für den güterstandsregelnden Ehevertrag (§ 100 Abs. 1 GNotKG). */
export const MINDEST_GESCHAEFTSWERT = 30000;

/** Pauschale Auslagen (Dokumenten-/Postpauschale) der Original-Schätzung. */
export const AUSLAGEN_PAUSCHAL = 20;

/** Umsatzsteuersatz (KV Nr. 32014 GNotKG). */
export const UST_SATZ = 0.19;

/** Gebührensatz der Beurkundung eines Ehevertrags (KV Nr. 21100 GNotKG). */
export const GEBUEHRENSATZ = 2.0;

/** Geschäftswerte der hart einprogrammierten Beispieltabelle (Schritt „Ablauf & Kosten"). */
export const BEISPIEL_GESCHAEFTSWERTE = [30000, 50000, 100000, 250000, 500000, 1000000];

/**
 * GNotKG Tabelle B (Anlage 2 zu § 34 GNotKG) — volle (1,0-)Gebühr.
 * VERBATIM aus dem Original (gtGnotkg10). Stützwerte in den Kommentaren.
 */
export function gnotkg10(w) {
  const wert = Math.max(0, Math.round(w || 0));
  if (wert <= 500) return 15;
  if (wert <= 2000) return 15 + Math.ceil((wert - 500) / 500) * 4; // 2.000 -> 27
  if (wert <= 10000) return 27 + Math.ceil((wert - 2000) / 1000) * 6; // 10.000 -> 75
  if (wert <= 25000) return 75 + Math.ceil((wert - 10000) / 3000) * 8; // 25.000 -> 115
  if (wert <= 50000) return 115 + Math.ceil((wert - 25000) / 5000) * 10; // 50.000 -> 165
  if (wert <= 200000) return 165 + Math.ceil((wert - 50000) / 15000) * 27; // 200.000 -> 435
  if (wert <= 500000) return 435 + Math.ceil((wert - 200000) / 30000) * 50; // 500.000 -> 935
  return 935 + Math.ceil((wert - 500000) / 50000) * 80; // +80 je 50.000 (Tab. B bis 5 Mio.)
}

/**
 * Geschäftswert nach § 100 Abs. 1 GNotKG (VERBATIM aus gtGeschaeftswert):
 * Reinvermögen je Partner, Schuldenabzug je Partner gekappt auf die HÄLFTE des
 * eigenen Vermögens, Summe beider, Boden 30.000 €.
 */
export function geschaeftswert(v1, s1, v2, s2) {
  const p1 = Math.max(0, v1 || 0) - Math.min(Math.max(0, s1 || 0), Math.max(0, v1 || 0) / 2);
  const p2 = Math.max(0, v2 || 0) - Math.min(Math.max(0, s2 || 0), Math.max(0, v2 || 0) / 2);
  return Math.max(MINDEST_GESCHAEFTSWERT, p1 + p2);
}

/**
 * Kostenschätzung wie gtCalc(): 2,0-Gebühr (KV 21100) netto, plus Auslagen und
 * 19 % USt. `bodenGegriffen` spiegelt die Original-Bedingung `floored`.
 * @returns {{geschaeftswert:number, gebuehr10:number, gebuehr20:number,
 *            auslagen:number, brutto:number, bodenGegriffen:boolean}}
 */
export function kostenSchaetzung(v1, s1, v2, s2) {
  const a1 = Number(v1) || 0;
  const b1 = Number(s1) || 0;
  const a2 = Number(v2) || 0;
  const b2 = Number(s2) || 0;
  const gw = geschaeftswert(a1, b1, a2, b2);
  const g10 = gnotkg10(gw);
  const g20 = g10 * GEBUEHRENSATZ;
  const brutto = (g20 + AUSLAGEN_PAUSCHAL) * (1 + UST_SATZ);
  // Original: floored = (v1+v2-min(s1,v1/2)-min(s2,v2/2)) < 30000
  const bodenGegriffen =
    a1 + a2 - Math.min(b1, a1 / 2) - Math.min(b2, a2 / 2) < MINDEST_GESCHAEFTSWERT;

  return {
    geschaeftswert: gw,
    gebuehr10: g10,
    gebuehr20: g20,
    auslagen: AUSLAGEN_PAUSCHAL,
    brutto,
    bodenGegriffen
  };
}

/** Beispieltabelle des Originals: je Geschäftswert 2,0-Gebühr netto + ca. brutto. */
export function beispielTabelle(werte = BEISPIEL_GESCHAEFTSWERTE) {
  return werte.map((w) => {
    const g20 = gnotkg10(w) * GEBUEHRENSATZ;
    return {
      geschaeftswert: w,
      gebuehr20: g20,
      brutto: (g20 + AUSLAGEN_PAUSCHAL) * (1 + UST_SATZ)
    };
  });
}

// ── Formatierung (gtEur / gtEur0 / gtNum) ────────────────────────────────────

/** Euro mit zwei Dezimalen, de-DE. */
export function eur(n) {
  const wert = Math.round((Number(n) || 0) * 100) / 100;
  return `${wert.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
}

/** Euro gerundet, de-DE. */
export function eur0(n) {
  return `${Math.round(Number(n) || 0).toLocaleString('de-DE')} €`;
}

/** Parst deutsche Zahlformate (Tausenderpunkt weg, Komma → Punkt). */
export function num(text) {
  const s = String(text ?? '')
    .trim()
    .replace(/\./g, '')
    .replace(',', '.')
    .replace(/[^0-9.]/g, '');
  const n = parseFloat(s);
  return Number.isNaN(n) ? 0 : n;
}

// ── Eignungs-Check (gtEignungUpdate) ────────────────────────────────────────

/** Farben der Tendenz-Auswertung, 1:1 aus dem Original. */
export const TENDENZ_FARBEN = {
  modifiziert: '#7C3AED',
  guetertrennung: '#6D28D9',
  zugewinn: '#16A34A',
  keine: '#4b5563'
};

/**
 * Auswertungslogik der 9 Ja/Nein-Fragen — VERBATIM aus gtEignungUpdate().
 * @param {Array<{t:string}>} fragen Katalog mit Tendenz-Tag `t`
 * @param {Record<number, 0|1>} antworten Index → 1 (ja) / 0 (nein)
 */
export function eignungsTendenz(fragen, antworten) {
  const cnt = { guetertrennung: 0, modifiziert: 0, zugewinn: 0, mythos: 0 };
  (fragen || []).forEach((q, i) => {
    if (antworten?.[i] === 1 && cnt[q.t] !== undefined) cnt[q.t] += 1;
  });
  const beantwortet = Object.keys(antworten || {}).length;
  if (beantwortet === 0) {
    return { leer: true, zaehler: cnt, mythos: false };
  }

  let tendenz;
  let farbe;
  let text;
  if (cnt.modifiziert > 0 && cnt.modifiziert >= cnt.guetertrennung) {
    tendenz = 'Modifizierte Zugewinngemeinschaft';
    farbe = TENDENZ_FARBEN.modifiziert;
    text =
      'Ihre Angaben sprechen für einen gezielten Schutz (z.B. des Unternehmens), ohne den ' +
      'Erbschaftsteuervorteil aufzugeben. Die modifizierte Zugewinngemeinschaft ist hier oft ' +
      'der ausgewogenere Weg.';
  } else if (cnt.guetertrennung > 0 && cnt.guetertrennung >= cnt.zugewinn) {
    tendenz = 'Gütertrennung näher prüfen';
    farbe = TENDENZ_FARBEN.guetertrennung;
    text =
      'Ihre Angaben deuten auf einen Bedarf an klarer Vermögenstrennung. Wägen Sie den ' +
      'erbschaftsteuerlichen Nachteil ab und prüfen Sie mit dem Notar, ob reine Gütertrennung ' +
      'oder eine modifizierte Lösung besser passt.';
  } else if (cnt.zugewinn > 0) {
    tendenz = '(Modifizierte) Zugewinngemeinschaft';
    farbe = TENDENZ_FARBEN.zugewinn;
    text =
      'Ihre Angaben sprechen eher dafür, den gesetzlichen Güterstand beizubehalten – ggf. mit ' +
      'einzelnen Anpassungen. Eine reine Gütertrennung wäre für Sie tendenziell nachteilig.';
  } else {
    tendenz = 'Kein klarer Bedarf erkennbar';
    farbe = TENDENZ_FARBEN.keine;
    text =
      'Aus Ihren Angaben ergibt sich kein zwingender Anlass für eine Abweichung vom ' +
      'gesetzlichen Güterstand. Häufig genügt die Zugewinngemeinschaft.';
  }

  return { leer: false, tendenz, farbe, text, mythos: cnt.mythos > 0, zaehler: cnt };
}

// ── Autofill aus der Selbstauskunft (gtSumField / gtUebernehmeVermoegen) ─────

/** Summiert das ERSTE gefüllte, numerische Feld je Eintrag (VERBATIM gtSumField). */
export function summeFelder(arr, felder) {
  if (!Array.isArray(arr)) return 0;
  return arr.reduce((s, x) => {
    if (!x) return s;
    for (let i = 0; i < felder.length; i += 1) {
      const v = x[felder[i]];
      if (v !== null && v !== undefined && v !== '' && !Number.isNaN(Number(v))) {
        return s + Number(v);
      }
    }
    return s;
  }, 0);
}

/**
 * Vermögens-/Schuldensumme aus den Selbstauskunfts-Arrays — 1:1 die Feldliste
 * aus gtUebernehmeVermoegen(). Erwartet ein Objekt mit denselben Array-Namen,
 * die auch bilanzDatenquelle.leseBilanzDaten() liefert.
 * @returns {{vermoegen:number, schulden:number}}
 */
export function vermoegenAusSelbstauskunft(d = {}) {
  let vermoegen =
    summeFelder(d.bankKonten, ['saldo']) +
    summeFelder(d.bausparVertraege, ['stand']) +
    summeFelder(d.lvVertraege, ['rkw']) +
    summeFelder(d.depotVermoegen, ['marktwert']) +
    summeFelder(d.sachwertVermoegen, ['marktwert']) +
    summeFelder((d.fahrzeuge || []).filter((f) => f?.alsVermoegen !== false), ['marktwert']) + /* Fahrzeuge mit alsVermoegen:false (Betriebsvermögen einer Firma, Wert steckt in der Beteiligung) zählen nicht (Martin 01.10.2026) */
    summeFelder(d.beteiligungen, ['anteilswert']);

  if (Array.isArray(d.immobilien)) {
    vermoegen += d.immobilien
      .filter((i) => i && i.typ === 'bestand')
      .reduce((s, i) => s + (Number(i.marktwert) || 0), 0);
  }

  const schulden =
    summeFelder(d.immoDarlehen, ['restschuldAktuell', 'restschuld']) +
    summeFelder(d.verbindlichkeiten, [
      'restschuld',
      'restschuldAktuell',
      'betrag',
      'summe',
      'hoehe'
    ]);

  return { vermoegen, schulden };
}

// ── Anschreiben-Generator (gtBuildAnschreiben) ───────────────────────────────

/**
 * Beteiligtenzeile „1) Name, geb. …, Straße Nr., PLZ Ort, Tel. …, mail"
 * (Port von gtAtZeile — hier ohne DOM, mit einem reinen Datenobjekt).
 */
export function beteiligtenZeile(at, nr) {
  const name = [at?.vorname, at?.nachname].filter(Boolean).join(' ').trim();
  if (!name) return '';
  const adr = [at?.strasse, at?.hausnummer].filter(Boolean).join(' ');
  const ort = [at?.plz, at?.ort].filter(Boolean).join(' ');
  const kontakt = [at?.telefon ? `Tel. ${at.telefon}` : '', at?.email].filter(Boolean).join(', ');
  return (
    `${nr}) ${name}` +
    (at?.geburtsdatum ? `, geb. ${at.geburtsdatum}` : '') +
    (adr || ort ? `, ${[adr, ort].filter(Boolean).join(', ')}` : '') +
    (kontakt ? `, ${kontakt}` : '')
  );
}

/** Anzeigename eines Antragstellers (Port von gtAtName). */
export function atName(at) {
  return [at?.vorname, at?.nachname].filter(Boolean).join(' ').trim();
}
