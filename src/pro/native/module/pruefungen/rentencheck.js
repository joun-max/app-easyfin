// ─────────────────────────────────────────────────────────────────────────────
// Rentencheck — REINER PRÜFKERN (importfrei, kein React, kein Netz).
//
// MARTINS AUFTRAG (wörtlich): „bei gesetzlicher Rente gehört auch ein
// Rentencheck mit dazu. erstelle hier eine Lösung für die erstellung eines
// rentengutachtens mit dokumenten upload und automatischer gutachtenerzeugung
// mit Rentenkontoprüfungsautomatisation. Rentenprüfung (Kontenklärung und
// Bescheidprüfung): Versicherungskonto prüfen: Abgleich des
// Versicherungsverlaufs auf Lücken oder fehlende Beitragszeiten (z. B.
// Ausbildung, Kindererziehung). Rentenbescheid prüfen: Kontrollieren, ob
// Rentenart, Beginndatum, Entgeltpunkte und Abzüge für die Kranken- und
// Pflegeversicherung stimmen. Hilfe: Unterstützung bieten hierbei
// Sozialverbände wie der VdK oder professionelle Rentenberater."
// Und: „das ist auch ein Button im reiter Prüfen."
//
// ⚖ RECHTLICHER RAHMEN — jur. Freigabe OFFEN
// Das Ergebnis ist eine INTERNE PLAUSIBILITÄTSPRÜFUNG mit Hinweisen, KEINE
// Rechts- oder Rentenberatung (RDG). Jeder erzeugte Text trägt
// RENTENCHECK_DISCLAIMER. Verbindliche Kontenklärung kann ausschließlich die
// Deutsche Rentenversicherung vornehmen (§ 149 SGB VI).
//
// FACT-FORCING: Geprüft wird ausschließlich, was in den hochgeladenen
// Dokumenten belegt ist. Nicht belegbare Angaben bleiben null/unbekannt und
// senken die Datenbasis — es wird NICHTS geschätzt oder hochgerechnet.
//
// Diese Datei hat bewusst KEINE Importe: sie wird sowohl von der UI
// (RentencheckPanel.jsx), von der API-Route
// (src/pages/api/pro/pruefungen/rentencheck.js) als auch direkt von
// scripts/rentencheckAssertions.mjs als blankes ESM geladen.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Aktueller Rentenwert (West) — QUELLE: Rentenwertbestimmungsverordnung,
 * Wert ab 01.07.2025 = 40,79 € je Entgeltpunkt.
 *
 * ⚠ Stand 07/2025, JÄHRLICH PRÜFEN (Anpassung regelmäßig zum 1. Juli).
 * Wird der Wert nicht nachgezogen, kippt die Entgeltpunkte-Plausibilität in
 * Falschbefunde — der Prozentsatz RENTE_TOLERANZ_PROZENT federt nur ~10 % ab.
 */
export const RENTENWERT_2026 = 40.79;

/** Toleranz der Entgeltpunkte-Plausibilität in Prozent (darüber: prüfen). */
export const RENTE_TOLERANZ_PROZENT = 10;

/** Ab dieser Abweichung ist die Rechnung nicht mehr erklärbar → kritisch. */
export const RENTE_TOLERANZ_KRITISCH_PROZENT = 30;

/** KV-/PV-Abzüge der gesetzlichen Rente liegen zusammen in diesem Korridor. */
export const KV_PV_MIN_PROZENT = 10;
export const KV_PV_MAX_PROZENT = 13;

/** Eine Lücke ab dieser Dauer (Monate, exklusiv) ist prüfungswürdig. */
export const LUECKE_MONATE_SCHWELLE = 3;

/**
 * Versicherungspflicht beginnt praktisch mit dem Eintritt in Ausbildung/Schule
 * ab 17; davor liegende „Lücken" sind normal und werden abgeschnitten.
 */
export const LUECKE_AB_LEBENSJAHR = 17;

/** Pflicht-Disclaimer — steht wörtlich in JEDEM erzeugten Text. */
export const RENTENCHECK_DISCLAIMER =
  'ENTWURF — keine Rechts- oder Rentenberatung. Verbindliche Kontenklärung nur durch die ' +
  'Deutsche Rentenversicherung (§ 149 SGB VI); Unterstützung bieten registrierte ' +
  'Rentenberater und Sozialverbände (z. B. VdK).';

/**
 * Kurzform des Disclaimers für die Fußzeile des PDF-Briefbogens (eine Zeile,
 * steht auf JEDER Seite). Inhaltlich derselbe Rahmen: Entwurf, keine Rechts-
 * oder Rentenberatung, Kontenklärung nur DRV (§ 149 SGB VI).
 */
export const RENTENCHECK_DISCLAIMER_KURZ =
  'ENTWURF — keine Rechts- oder Rentenberatung; verbindliche Kontenklärung nur durch die ' +
  'Deutsche Rentenversicherung (§ 149 SGB VI)';

/** Letzte Empfehlung jeder Prüfung — nie weglassen. */
export const RENTENCHECK_EMPFEHLUNG_DRV =
  'Verbindliche Kontenklärung bei der Deutschen Rentenversicherung beantragen ' +
  '(§ 149 SGB VI). Zur Begleitung registrierte Rentenberater oder Sozialverbände ' +
  'wie den VdK einschalten — dieser Check ersetzt sie nicht.';

/** Hinweistext bei fehlender Belegbasis (Ampel wird dadurch gelb). */
export const RENTENCHECK_HINWEIS_DATENBASIS =
  'Datenbasis unvollständig — es liegen keine auswertbaren Angaben aus ' +
  'Renteninformation, Versicherungsverlauf oder Rentenbescheid vor. Ohne Belege ist ' +
  'keine Aussage möglich.';

/**
 * Anker-Id der Rentencheck-Karte im Prüfungen-Reiter.
 * Steht hier (nicht in der Karte), damit ein Absprung-Button von außen
 * — z. B. aus dem Block „Situation nach Renteneintritt" — dieselbe Konstante
 * benutzen kann, ohne PruefungenTab.jsx zu importieren.
 * Muster: GT_ANKER in guetertrennung/guetertrennungTexte.js.
 */
export const RENTENCHECK_ANKER = 'pruefung-rentencheck';

/**
 * Dokumenttypen des Uploads.
 * `mehrere`: die Ablagefläche nimmt mehrere Dateien (private Altersvorsorge —
 * Riester, Rürup, bAV, private RV — kommt je Vertrag als eigene Information).
 * `presetId`: Katalogfach der EasyDocs-Akte, in das ein Upload parallel gelegt
 * wird (Martin 01.10.2026: „dokumente auch für die rente direkt hinterlegen").
 * Der Versicherungsverlauf hat kein eigenes Katalog-Preset und liegt unter
 * „Renteninformation" — der Dateiname behält „Versicherungsverlauf".
 */
export const RENTENCHECK_DOKTYPEN = [
  { key: 'renteninformation', label: 'Renteninformation', presetId: 'Renteninformation' },
  {
    key: 'versicherungsverlauf',
    label: 'Versicherungsverlauf (Kontenklärung)',
    presetId: 'Renteninformation'
  },
  { key: 'rentenbescheid', label: 'Rentenbescheid / Rentenauskunft', presetId: 'Rentenbescheid' },
  {
    key: 'privateRente',
    label: 'Private / betriebliche Altersvorsorge — Renteninformation',
    presetId: 'Altersvorsorge',
    mehrere: true
  }
];

/** Katalog-Presets, die die Akte-Leiste des Rentenchecks anbietet. */
export const RENTENCHECK_AKTE_PRESETS = ['Renteninformation', 'Rentenbescheid', 'Altersvorsorge'];

/**
 * Akte-Fach (presetId) → Doktyp des Rentenchecks. Umkehrung von
 * RENTENCHECK_DOKTYPEN[].presetId; „Renteninformation" landet bewusst beim
 * Doktyp renteninformation (der Versicherungsverlauf teilt sich das Fach).
 */
export function doktypFuerPreset(presetId) {
  const p = String(presetId ?? '').trim();
  if (p === 'Altersvorsorge') return 'privateRente';
  if (p === 'Rentenbescheid') return 'rentenbescheid';
  if (p === 'Renteninformation') return 'renteninformation';

  return null;
}

/** Erlaubte Werte für privateRenten[].art. */
export const PRIVATE_RENTE_ARTEN = ['riester', 'ruerup', 'bav', 'privat', 'unbekannt'];
export const PRIVATE_RENTE_ART_LABEL = {
  riester: 'Riester-Rente',
  ruerup: 'Rürup-/Basisrente',
  bav: 'Betriebliche Altersvorsorge',
  privat: 'Private Rentenversicherung',
  unbekannt: 'Altersvorsorge (Art unbekannt)'
};

/** Upload-Grenzen (identisch in UI und API geprüft). */
export const RENTENCHECK_MAX_DOKUMENTE = 8;
export const RENTENCHECK_MAX_BYTES = 8 * 1024 * 1024;
export const RENTENCHECK_ERLAUBTE_TYPEN = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/jpg'
];

// ─────────────────────────────────────────────────────────────────────────────
// KI-Extraktionsschema — FEST. Alles nullable, additionalProperties false.
// ─────────────────────────────────────────────────────────────────────────────
export const RENTENCHECK_KI_SCHEMA = {
  type: 'object',
  properties: {
    dokumentTyp: {
      type: ['string', 'null'],
      enum: [
        'renteninformation',
        'versicherungsverlauf',
        'rentenbescheid',
        'privateRente',
        'unklar',
        null
      ],
      description:
        'Art des ausgewerteten Dokuments; „privateRente" für Standmitteilungen/Renten-' +
        'informationen privater, betrieblicher, Riester- oder Rürup-Verträge; „unklar", ' +
        'wenn nicht zuordenbar'
    },
    versicherungsverlauf: {
      type: ['object', 'null'],
      properties: {
        von: { type: ['string', 'null'], description: 'Beginn des Verlaufs als MM/JJJJ' },
        bis: { type: ['string', 'null'], description: 'Ende des Verlaufs als MM/JJJJ' },
        lueckenErkannt: {
          type: ['array', 'null'],
          description: 'Zeiträume OHNE erfasste Zeiten — nur wörtlich belegte Lücken',
          items: {
            type: 'object',
            properties: {
              von: { type: ['string', 'null'], description: 'MM/JJJJ' },
              bis: { type: ['string', 'null'], description: 'MM/JJJJ' }
            },
            additionalProperties: false
          }
        },
        kindererziehungszeitenErkannt: {
          type: ['boolean', 'null'],
          description: 'true/false nur bei Belegstelle, sonst null'
        },
        ausbildungszeitenErkannt: {
          type: ['boolean', 'null'],
          description: 'Schul-/Fachschul-/Hochschulzeiten belegt? sonst null'
        }
      },
      additionalProperties: false
    },
    bescheid: {
      type: ['object', 'null'],
      properties: {
        rentenart: { type: ['string', 'null'] },
        beginn: {
          type: ['string', 'null'],
          description: 'Rentenbeginn als JJJJ-MM-TT oder MM/JJJJ'
        },
        entgeltpunkte: {
          type: ['number', 'null'],
          description: 'Summe persönlicher Entgeltpunkte'
        },
        zugangsfaktor: { type: ['number', 'null'], description: 'z. B. 1.0 oder 0.892' },
        monatsrenteBrutto: { type: ['number', 'null'], description: 'EUR pro Monat, brutto' },
        kvAbzug: { type: ['number', 'null'], description: 'EUR pro Monat Krankenversicherung' },
        pvAbzug: { type: ['number', 'null'], description: 'EUR pro Monat Pflegeversicherung' }
      },
      additionalProperties: false
    },
    privateRenten: {
      type: ['array', 'null'],
      description:
        'Private, betriebliche, Riester- oder Rürup-Verträge laut Standmitteilung/' +
        'Renteninformation — ein Eintrag je Vertrag, nur wörtlich belegte Werte',
      items: {
        type: 'object',
        properties: {
          anbieter: { type: ['string', 'null'], description: 'Versicherer/Anbieter' },
          art: {
            type: ['string', 'null'],
            enum: ['riester', 'ruerup', 'bav', 'privat', 'unbekannt', null],
            description: 'Vertragsart; „unbekannt", wenn nicht sicher ablesbar'
          },
          garantierteRenteMtl: {
            type: ['number', 'null'],
            description: 'garantierte Monatsrente in EUR laut Dokument'
          },
          prognoseRenteMtl: {
            type: ['number', 'null'],
            description: 'prognostizierte/unverbindliche Monatsrente in EUR laut Dokument'
          },
          rentenbeginn: {
            type: ['string', 'null'],
            description: 'vereinbarter Rentenbeginn als JJJJ-MM-TT oder MM/JJJJ'
          },
          vertragsnummer: { type: ['string', 'null'] }
        },
        additionalProperties: false
      }
    },
    unklar: {
      type: ['array', 'null'],
      description: 'Felder/Passagen, die nicht sicher lesbar waren',
      items: { type: 'string' }
    }
  },
  additionalProperties: false
};

// ─────────────────────────────────────────────────────────────────────────────
// Hilfen (rein)
// ─────────────────────────────────────────────────────────────────────────────

/** Zahl oder null — niemals NaN, niemals 0 aus ''. */
export function zahlOderNull(wert) {
  if (wert === null || wert === undefined || wert === '') return null;
  const n =
    typeof wert === 'number' ? wert : Number(String(wert).replace(/\s|€/g, '').replace(',', '.'));

  return Number.isFinite(n) ? n : null;
}

/** true/false nur bei echtem Boolean, sonst null (kein „truthy"-Raten). */
function boolOderNull(wert) {
  if (wert === true || wert === false) return wert;
  if (wert === 'true') return true;
  if (wert === 'false') return false;

  return null;
}

function textOderNull(wert, maxLaenge = 300) {
  if (typeof wert !== 'string') return null;
  const s = wert.trim();

  return s ? s.slice(0, maxLaenge) : null;
}

/**
 * Monatsindex (Jahr · 12 + Monat) aus den Formaten, die in Renten­dokumenten
 * vorkommen: JJJJ-MM(-TT), MM/JJJJ, MM.JJJJ, TT.MM.JJJJ, JJJJ.
 * @returns {number|null}
 */
export function monatIndex(wert) {
  const s = String(wert ?? '').trim();
  if (!s) return null;

  let m = /^(\d{4})-(\d{1,2})/.exec(s);
  if (m) return Number(m[1]) * 12 + (Number(m[2]) - 1);

  m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s);
  if (m) return Number(m[3]) * 12 + (Number(m[2]) - 1);

  m = /^(\d{1,2})[./](\d{4})$/.exec(s);
  if (m) return Number(m[2]) * 12 + (Number(m[1]) - 1);

  m = /^(\d{4})$/.exec(s);
  if (m) return Number(m[1]) * 12;

  return null;
}

/** Monatsindex → „MM/JJJJ". */
export function monatLabel(index) {
  if (!Number.isFinite(index)) return '–';
  const jahr = Math.floor(index / 12);
  const monat = (index % 12) + 1;

  return `${String(monat).padStart(2, '0')}/${jahr}`;
}

const runde = (n, stellen = 1) => {
  const f = 10 ** stellen;

  return Math.round(n * f) / f;
};

const euro = (n) =>
  `${Number(n).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

// ─────────────────────────────────────────────────────────────────────────────
// Schema-Validierer — verwirft alles, was nicht im Schema steht
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Härtet eine KI-Antwort auf RENTENCHECK_KI_SCHEMA: unbekannte Keys werden
 * VERWORFEN, Zahlen zu Number gezwungen (sonst null), Booleans nur bei echtem
 * Boolean. Nie throw — im Zweifel ein leeres, gültiges Objekt.
 *
 * @param {unknown} rohdaten Antwort der KI (bereits JSON-geparst)
 * @returns {{dokumentTyp:string|null, versicherungsverlauf:object, bescheid:object, unklar:string[]}}
 */
export function validiereExtraktion(rohdaten) {
  const q = rohdaten && typeof rohdaten === 'object' && !Array.isArray(rohdaten) ? rohdaten : {};
  const vvQ =
    q.versicherungsverlauf && typeof q.versicherungsverlauf === 'object'
      ? q.versicherungsverlauf
      : {};
  const bQ = q.bescheid && typeof q.bescheid === 'object' ? q.bescheid : {};

  const erlaubteTypen = [
    'renteninformation',
    'versicherungsverlauf',
    'rentenbescheid',
    'privateRente',
    'unklar'
  ];
  const dokumentTyp = erlaubteTypen.includes(q.dokumentTyp) ? q.dokumentTyp : null;

  // Private Renten: nur Objekte, nur Schema-Felder, Art nur aus dem Katalog;
  // leere Einträge (nichts belegt) fliegen raus — nichts wird geraten.
  const privateRenten = Array.isArray(q.privateRenten)
    ? q.privateRenten
        .filter((p) => p && typeof p === 'object' && !Array.isArray(p))
        .map((p) => ({
          anbieter: textOderNull(p.anbieter, 120),
          art: PRIVATE_RENTE_ARTEN.includes(p.art) ? p.art : 'unbekannt',
          garantierteRenteMtl: zahlOderNull(p.garantierteRenteMtl),
          prognoseRenteMtl: zahlOderNull(p.prognoseRenteMtl),
          rentenbeginn: textOderNull(p.rentenbeginn, 20),
          vertragsnummer: textOderNull(p.vertragsnummer, 60)
        }))
        .filter(
          (p) =>
            p.anbieter ||
            p.garantierteRenteMtl !== null ||
            p.prognoseRenteMtl !== null ||
            p.rentenbeginn ||
            p.vertragsnummer
        )
        .slice(0, 20)
    : [];

  const luecken = Array.isArray(vvQ.lueckenErkannt)
    ? vvQ.lueckenErkannt
        .filter((l) => l && typeof l === 'object')
        .map((l) => ({ von: textOderNull(l.von, 20), bis: textOderNull(l.bis, 20) }))
        .filter((l) => l.von || l.bis)
        .slice(0, 60)
    : [];

  return {
    dokumentTyp,
    versicherungsverlauf: {
      von: textOderNull(vvQ.von, 20),
      bis: textOderNull(vvQ.bis, 20),
      lueckenErkannt: luecken,
      kindererziehungszeitenErkannt: boolOderNull(vvQ.kindererziehungszeitenErkannt),
      ausbildungszeitenErkannt: boolOderNull(vvQ.ausbildungszeitenErkannt)
    },
    bescheid: {
      rentenart: textOderNull(bQ.rentenart, 120),
      beginn: textOderNull(bQ.beginn, 20),
      entgeltpunkte: zahlOderNull(bQ.entgeltpunkte),
      zugangsfaktor: zahlOderNull(bQ.zugangsfaktor),
      monatsrenteBrutto: zahlOderNull(bQ.monatsrenteBrutto),
      kvAbzug: zahlOderNull(bQ.kvAbzug),
      pvAbzug: zahlOderNull(bQ.pvAbzug)
    },
    privateRenten,
    unklar: Array.isArray(q.unklar)
      ? q.unklar
          .map((u) => textOderNull(u, 200))
          .filter(Boolean)
          .slice(0, 40)
      : []
  };
}

/** Mehrere Dokument-Extraktionen zu einer zusammenführen (erste Belegstelle gewinnt). */
export function vereinigeExtraktionen(liste) {
  const alle = (Array.isArray(liste) ? liste : []).map(validiereExtraktion);
  const zusammen = validiereExtraktion({});
  if (!alle.length) return zusammen;

  for (const e of alle) {
    if (!zusammen.dokumentTyp && e.dokumentTyp && e.dokumentTyp !== 'unklar') {
      zusammen.dokumentTyp = e.dokumentTyp;
    }
    for (const key of ['von', 'bis']) {
      if (zusammen.versicherungsverlauf[key] === null) {
        zusammen.versicherungsverlauf[key] = e.versicherungsverlauf[key];
      }
    }
    for (const key of ['kindererziehungszeitenErkannt', 'ausbildungszeitenErkannt']) {
      if (zusammen.versicherungsverlauf[key] === null) {
        zusammen.versicherungsverlauf[key] = e.versicherungsverlauf[key];
      }
    }
    zusammen.versicherungsverlauf.lueckenErkannt.push(...e.versicherungsverlauf.lueckenErkannt);
    for (const key of Object.keys(zusammen.bescheid)) {
      if (zusammen.bescheid[key] === null) zusammen.bescheid[key] = e.bescheid[key];
    }
    zusammen.privateRenten.push(...e.privateRenten);
    zusammen.unklar.push(...e.unklar);
  }
  // Doppelte private Verträge (dieselbe Standmitteilung zweimal geladen) entfernen.
  const gesehenePrivate = new Set();
  zusammen.privateRenten = zusammen.privateRenten.filter((p) => {
    const s = [p.anbieter, p.art, p.vertragsnummer, p.garantierteRenteMtl, p.prognoseRenteMtl]
      .map((w) => (w === null ? '' : String(w)))
      .join('|');
    if (gesehenePrivate.has(s)) return false;
    gesehenePrivate.add(s);

    return true;
  });
  // Doppelte Lücken (dasselbe Dokument zweimal geladen) entfernen.
  const gesehen = new Set();
  zusammen.versicherungsverlauf.lueckenErkannt =
    zusammen.versicherungsverlauf.lueckenErkannt.filter((l) => {
      const s = `${l.von}|${l.bis}`;
      if (gesehen.has(s)) return false;
      gesehen.add(s);

      return true;
    });
  zusammen.unklar = [...new Set(zusammen.unklar)];

  return zusammen;
}

// ─────────────────────────────────────────────────────────────────────────────
// Prüfkern
// ─────────────────────────────────────────────────────────────────────────────

const befund = (art, schwere, text, beleg) => ({
  art,
  schwere,
  text,
  ...(beleg ? { beleg } : {})
});

/**
 * Deterministische Plausibilitätsprüfung von Versicherungsverlauf und
 * Rentenbescheid. KEINE Rechtsberatung — Befunde sind Prüfhinweise.
 *
 * @param {object} extraktion  Ergebnis von validiereExtraktion/vereinigeExtraktionen
 * @param {object} kontext     { geburtsdatum, rentenbeginn, renteGesetzlichMtl,
 *                               kinderAnzahl, atLabel, heute }
 * @returns {{ampel:'gruen'|'gelb'|'rot', befunde:Array, empfehlungen:string[]}}
 */
export function pruefeRentencheck(extraktion, kontext = {}) {
  const e = validiereExtraktion(extraktion);
  const vv = e.versicherungsverlauf;
  const b = e.bescheid;

  const befunde = [];
  const empfehlungen = [];

  const heuteIdx =
    monatIndex(kontext.heute) ??
    (() => {
      const d = new Date();

      return d.getFullYear() * 12 + d.getMonth();
    })();
  const gebIdx = monatIndex(kontext.geburtsdatum);
  const fensterStart = gebIdx === null ? null : gebIdx + LUECKE_AB_LEBENSJAHR * 12;

  // ── 1. Lücken im Versicherungsverlauf ────────────────────────────────────
  let lueckenGefunden = 0;
  for (const l of vv.lueckenErkannt) {
    const vonIdx = monatIndex(l.von);
    const bisIdx = monatIndex(l.bis);
    if (vonIdx === null || bisIdx === null || bisIdx < vonIdx) continue;

    // Auf das prüfbare Fenster (17. Lebensjahr … heute) beschneiden.
    const vonEff = fensterStart === null ? vonIdx : Math.max(vonIdx, fensterStart);
    const bisEff = Math.min(bisIdx, heuteIdx);
    if (bisEff - vonEff <= LUECKE_MONATE_SCHWELLE) continue;

    lueckenGefunden += 1;
    befunde.push(
      befund(
        'luecke',
        'pruefen',
        `Lücke ${monatLabel(vonEff)}–${monatLabel(bisEff)} (${bisEff - vonEff} Monate) — mögliche ` +
          'Anrechnungszeit: Ausbildung/Kindererziehung/Krankheit/Arbeitslosigkeit ' +
          '(§§ 56, 58 SGB VI). Belege nachreichen und Kontenklärung beantragen.',
        'Versicherungsverlauf'
      )
    );
  }
  if (lueckenGefunden > 0) {
    empfehlungen.push(
      `${lueckenGefunden} beitragsfreie Zeitraum/Zeiträume mit Nachweisen belegen ` +
        '(Schul-/Ausbildungsbescheinigungen, Geburtsurkunden, Bescheide der Arbeitsagentur).'
    );
  }

  // ── 2. Kindererziehungszeiten fehlen, obwohl Kinder erfasst sind ─────────
  const kinderAnzahl = Number(kontext.kinderAnzahl) || 0;
  if (kinderAnzahl > 0 && vv.kindererziehungszeitenErkannt === false) {
    befunde.push(
      befund(
        'luecke',
        'pruefen',
        `${kinderAnzahl} Kind(er) in der Akte erfasst, im Versicherungsverlauf sind aber KEINE ` +
          'Kindererziehungszeiten ausgewiesen (§ 56 SGB VI: bis zu 36 Monate je Kind, ' +
          'Berücksichtigungszeit bis zum 10. Lebensjahr § 57 SGB VI).',
        'Versicherungsverlauf ./. Haushaltsdaten'
      )
    );
    empfehlungen.push(
      'Kindererziehungszeiten mit Geburtsurkunden bei der Deutschen Rentenversicherung ' +
        'nachmelden — Zuordnung zwischen den Elternteilen ist gestaltbar.'
    );
  } else if (kinderAnzahl > 0 && vv.kindererziehungszeitenErkannt === null) {
    befunde.push(
      befund(
        'hinweis',
        'info',
        `${kinderAnzahl} Kind(er) erfasst — ob Kindererziehungszeiten im Versicherungsverlauf ` +
          'stehen, war aus den Dokumenten nicht ablesbar (kein Beleg gefunden).',
        'unbelegt'
      )
    );
  }

  // ── 3. Rentenbeginn im Bescheid ./. erfasster Rentenbeginn ───────────────
  const beginnBescheid = monatIndex(b.beginn);
  const beginnErfasst = monatIndex(kontext.rentenbeginn);
  if (beginnBescheid !== null && beginnErfasst !== null && beginnBescheid !== beginnErfasst) {
    const deltaMonate = Math.abs(beginnBescheid - beginnErfasst);
    befunde.push(
      befund(
        'bescheid',
        deltaMonate > 12 ? 'kritisch' : 'pruefen',
        `Rentenbeginn abweichend: Dokument ${monatLabel(beginnBescheid)}, in der Akte erfasst ` +
          `${monatLabel(beginnErfasst)} (${deltaMonate} Monate Differenz). Die Lebensphasen- und ` +
          'Tragfähigkeitsrechnung hängt an diesem Datum.',
        'Rentenbescheid'
      )
    );
    empfehlungen.push(
      'Rentenbeginn in der Akte auf das belegte Datum korrigieren oder die Abweichung ' +
        '(z. B. vorzeitiger Rentenbeginn mit Abschlag) dokumentieren.'
    );
  }

  // ── 4. Rentenart ─────────────────────────────────────────────────────────
  if (b.rentenart) {
    befunde.push(
      befund('bescheid', 'info', `Rentenart laut Dokument: ${b.rentenart}.`, 'Rentenbescheid')
    );
  }

  // ── 5. Entgeltpunkte ./. Monatsrente ─────────────────────────────────────
  const ep = b.entgeltpunkte;
  const brutto = b.monatsrenteBrutto;
  // Zugangsfaktor nur übernehmen, wenn plausibel (0,5–1,5); sonst 1,0.
  const zf =
    b.zugangsfaktor !== null && b.zugangsfaktor >= 0.5 && b.zugangsfaktor <= 1.5
      ? b.zugangsfaktor
      : 1;
  if (ep !== null && ep > 0 && brutto !== null && brutto > 0) {
    const erwartet = ep * zf * RENTENWERT_2026;
    const abweichung = runde((Math.abs(brutto - erwartet) / erwartet) * 100, 1);
    if (abweichung > RENTE_TOLERANZ_PROZENT) {
      befunde.push(
        befund(
          'plausibilitaet',
          abweichung > RENTE_TOLERANZ_KRITISCH_PROZENT ? 'kritisch' : 'pruefen',
          `Entgeltpunkte ./. Monatsrente: ${String(runde(ep, 4)).replace('.', ',')} EP × ` +
            `Zugangsfaktor ${String(zf).replace('.', ',')} × Rentenwert ` +
            `${String(RENTENWERT_2026).replace('.', ',')} € = ${euro(runde(erwartet, 2))} erwartet, ` +
            `im Dokument ${euro(brutto)} (${String(abweichung).replace('.', ',')} % Abweichung). ` +
            'Rentenartfaktor, Ost/West-Zuordnung, Zu-/Abschläge oder Rentenwert-Stand prüfen.',
          'Rentenbescheid'
        )
      );
      empfehlungen.push(
        'Berechnungsanlage des Bescheids (Entgeltpunkte, Zugangs- und Rentenartfaktor) ' +
          'gegen die Rentenhöhe nachrechnen lassen.'
      );
    } else {
      befunde.push(
        befund(
          'plausibilitaet',
          'info',
          `Rentenhöhe plausibel: ${String(runde(ep, 4)).replace('.', ',')} EP ergeben rechnerisch ` +
            `${euro(runde(erwartet, 2))}, im Dokument ${euro(brutto)} ` +
            `(${String(abweichung).replace('.', ',')} % Abweichung, Rentenwert Stand 07/2025).`,
          'Rentenbescheid'
        )
      );
    }
  } else if (ep !== null && ep > 0 && (brutto === null || brutto <= 0)) {
    befunde.push(
      befund(
        'plausibilitaet',
        'info',
        `${String(runde(ep, 4)).replace('.', ',')} Entgeltpunkte belegt, aber keine Monatsrente ` +
          `im Dokument — rechnerisch ${euro(runde(ep * zf * RENTENWERT_2026, 2))} ` +
          '(Rentenwert Stand 07/2025, ohne Rentenartfaktor).',
        'Rentenbescheid'
      )
    );
  }

  // ── 6. KV-/PV-Abzüge ─────────────────────────────────────────────────────
  const kv = b.kvAbzug;
  const pv = b.pvAbzug;
  if (brutto !== null && brutto > 0 && (kv !== null || pv !== null)) {
    const abzug = (kv ?? 0) + (pv ?? 0);
    const quote = runde((abzug / brutto) * 100, 2);
    if (quote < KV_PV_MIN_PROZENT || quote > KV_PV_MAX_PROZENT) {
      befunde.push(
        befund(
          'bescheid',
          'pruefen',
          `KV-/PV-Abzug ${euro(abzug)} = ${String(quote).replace('.', ',')} % der Bruttorente ` +
            `${euro(brutto)} — außerhalb des üblichen Korridors ` +
            `${KV_PV_MIN_PROZENT}–${KV_PV_MAX_PROZENT} %. Beitragssatz, Zusatzbeitrag der Kasse, ` +
            'Kinderlosenzuschlag und Versicherungsstatus (pflicht-/freiwillig/privat) prüfen.',
          'Rentenbescheid'
        )
      );
      empfehlungen.push(
        'Abzüge für Kranken- und Pflegeversicherung mit der Krankenkasse abgleichen — ' +
          'privat Versicherte zahlen abweichend (Beitragszuschuss).'
      );
    } else {
      befunde.push(
        befund(
          'bescheid',
          'info',
          `KV-/PV-Abzug ${euro(abzug)} = ${String(quote).replace('.', ',')} % der Bruttorente — ` +
            'im üblichen Korridor.',
          'Rentenbescheid'
        )
      );
    }
  } else if (brutto !== null && brutto > 0) {
    befunde.push(
      befund(
        'bescheid',
        'pruefen',
        `Bruttorente ${euro(brutto)} belegt, aber keine Abzüge für Kranken- und ` +
          'Pflegeversicherung ausgewiesen — Nettorente ist damit nicht belegt.',
        'Rentenbescheid'
      )
    );
  }

  // ── 7. Erfasste Rente ./. Dokument ───────────────────────────────────────
  const erfassteRente = zahlOderNull(kontext.renteGesetzlichMtl);
  if (erfassteRente !== null && erfassteRente > 0 && brutto !== null && brutto > 0) {
    const abw = runde((Math.abs(erfassteRente - brutto) / brutto) * 100, 1);
    if (abw > RENTE_TOLERANZ_PROZENT) {
      befunde.push(
        befund(
          'plausibilitaet',
          'pruefen',
          `In der Akte erfasste gesetzliche Rente ${euro(erfassteRente)} weicht um ` +
            `${String(abw).replace('.', ',')} % von der belegten Bruttorente ${euro(brutto)} ab. ` +
            'Prüfen, ob brutto/netto verwechselt wurde.',
          'Akte ./. Rentenbescheid'
        )
      );
    }
  }

  // ── 8. Unklare Passagen der KI ───────────────────────────────────────────
  for (const u of e.unklar.slice(0, 10)) {
    befunde.push(befund('hinweis', 'info', `Nicht sicher lesbar: ${u}`, 'unbelegt'));
  }

  // ── 9. Gesamtversorgung: gesetzlich + private Garantierenten ─────────────
  // Nur Summen belegter Werte und Beleg-Hinweise — KEINE Bewertung, keine
  // Bedarfs- oder Lückenrechnung (das wäre Rentenberatung).
  const gv = gesamtversorgung(e, kontext);
  if (gv.privatAnzahl > 0) {
    const teile = [
      `Gesetzliche Rente ${gv.gesetzlichMtl === null ? 'unbekannt' : euro(gv.gesetzlichMtl)}` +
        (gv.gesetzlichQuelle ? ` (${gv.gesetzlichQuelle})` : ''),
      `private Altersvorsorge ${gv.privatAnzahl} Vertrag/Verträge, garantiert ` +
        `${gv.privatGarantiertMtl === null ? 'unbekannt' : euro(gv.privatGarantiertMtl)}` +
        (gv.privatOhneGarantie > 0 ? ` (${gv.privatOhneGarantie} ohne belegte Garantie)` : ''),
      gv.privatPrognoseMtl === null
        ? null
        : `Prognose (unverbindlich) ${euro(gv.privatPrognoseMtl)}`,
      `Summe garantiert ${gv.gesamtGarantiertMtl === null ? 'unbekannt' : euro(gv.gesamtGarantiertMtl)}`,
      `Rentenbeginn ${gv.rentenbeginn ?? 'unbekannt'}` +
        (gv.rentenbeginnQuelle ? ` (${gv.rentenbeginnQuelle})` : '')
    ].filter(Boolean);
    befunde.push(
      befund(
        'gesamtversorgung',
        'info',
        `Gesamtversorgung (nur belegte Summen, brutto/netto nicht vereinheitlicht): ${teile.join(' · ')}.`,
        'Rentenbescheid/Akte ./. private Renteninformationen'
      )
    );
    if (gv.beginnAbweichend.length) {
      befunde.push(
        befund(
          'gesamtversorgung',
          'info',
          `Abweichende Rentenbeginne der privaten Verträge: ${gv.beginnAbweichend.join(', ')} — ` +
            'Auszahlungsbeginn je Vertrag belegen.',
          'private Renteninformationen'
        )
      );
    }
  }

  // ── Datenbasis ───────────────────────────────────────────────────────────
  const belege = [
    vv.von,
    vv.bis,
    vv.lueckenErkannt.length ? 'luecken' : null,
    vv.kindererziehungszeitenErkannt,
    vv.ausbildungszeitenErkannt,
    b.rentenart,
    b.beginn,
    b.entgeltpunkte,
    b.monatsrenteBrutto,
    b.kvAbzug,
    b.pvAbzug
  ].filter((w) => w !== null && w !== undefined);
  const datenbasisVollstaendig = belege.length > 0;
  if (!datenbasisVollstaendig) {
    befunde.push(befund('hinweis', 'info', RENTENCHECK_HINWEIS_DATENBASIS, 'unbelegt'));
    empfehlungen.push(
      'Renteninformation, Versicherungsverlauf und ggf. Rentenbescheid hochladen — ' +
        'ohne Dokumente ist der Check nicht aussagefähig.'
    );
  }

  // ── Ampel ────────────────────────────────────────────────────────────────
  const ampel = befunde.some((x) => x.schwere === 'kritisch')
    ? 'rot'
    : befunde.some((x) => x.schwere === 'pruefen') || !datenbasisVollstaendig
      ? 'gelb'
      : 'gruen';

  if (ampel === 'gruen') {
    empfehlungen.push(
      'Keine Auffälligkeiten in den belegten Angaben — Versicherungsverlauf turnusmäßig ' +
        '(mindestens alle sechs Jahre) erneut abgleichen.'
    );
  }

  // Pflicht-Schlussempfehlung — steht IMMER zuletzt.
  empfehlungen.push(RENTENCHECK_EMPFEHLUNG_DRV);

  return { ampel, befunde, empfehlungen, gesamtversorgung: gv };
}

/**
 * Gesamtversorgung aus belegten Werten: gesetzliche Rente (Bescheid vor
 * Akte), Summe der privaten Garantierenten, Summe der Prognosen, Rentenbeginn
 * (Bescheid vor Akte). Reine Summen — keine Bewertung, nichts geschätzt.
 *
 * @returns {{ gesetzlichMtl:number|null, gesetzlichQuelle:string|null,
 *   privatAnzahl:number, privatGarantiertMtl:number|null, privatPrognoseMtl:number|null,
 *   privatOhneGarantie:number, gesamtGarantiertMtl:number|null,
 *   rentenbeginn:string|null, rentenbeginnQuelle:string|null, beginnAbweichend:string[] }}
 */
export function gesamtversorgung(extraktion, kontext = {}) {
  const e = validiereExtraktion(extraktion);
  const brutto = e.bescheid.monatsrenteBrutto;
  const akteRente = zahlOderNull(kontext.renteGesetzlichMtl);

  let gesetzlichMtl = null;
  let gesetzlichQuelle = null;
  if (brutto !== null && brutto > 0) {
    gesetzlichMtl = brutto;
    gesetzlichQuelle = 'Rentenbescheid, brutto';
  } else if (akteRente !== null && akteRente > 0) {
    gesetzlichMtl = akteRente;
    gesetzlichQuelle = 'Akte';
  }

  const garantiert = e.privateRenten.map((p) => p.garantierteRenteMtl).filter((n) => n !== null);
  const prognosen = e.privateRenten.map((p) => p.prognoseRenteMtl).filter((n) => n !== null);
  const summe = (liste) =>
    runde(
      liste.reduce((a, b) => a + b, 0),
      2
    );
  const privatGarantiertMtl = garantiert.length ? summe(garantiert) : null;
  const privatPrognoseMtl = prognosen.length ? summe(prognosen) : null;

  let gesamtGarantiertMtl = null;
  if (gesetzlichMtl !== null || privatGarantiertMtl !== null) {
    gesamtGarantiertMtl = runde((gesetzlichMtl ?? 0) + (privatGarantiertMtl ?? 0), 2);
  }

  let rentenbeginn = null;
  let rentenbeginnQuelle = null;
  const beginnBescheid = monatIndex(e.bescheid.beginn);
  const beginnAkte = monatIndex(kontext.rentenbeginn);
  if (beginnBescheid !== null) {
    rentenbeginn = monatLabel(beginnBescheid);
    rentenbeginnQuelle = 'Rentenbescheid';
  } else if (beginnAkte !== null) {
    rentenbeginn = monatLabel(beginnAkte);
    rentenbeginnQuelle = 'Akte';
  }
  const referenz = beginnBescheid ?? beginnAkte;
  const beginnAbweichend = e.privateRenten
    .map((p) => ({ p, idx: monatIndex(p.rentenbeginn) }))
    .filter(({ idx }) => idx !== null && referenz !== null && idx !== referenz)
    .map(({ p, idx }) => `${p.anbieter ?? PRIVATE_RENTE_ART_LABEL[p.art]} ${monatLabel(idx)}`);

  return {
    gesetzlichMtl,
    gesetzlichQuelle,
    privatAnzahl: e.privateRenten.length,
    privatGarantiertMtl,
    privatPrognoseMtl,
    privatOhneGarantie: e.privateRenten.filter((p) => p.garantierteRenteMtl === null).length,
    gesamtGarantiertMtl,
    rentenbeginn,
    rentenbeginnQuelle,
    beginnAbweichend
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Gutachten-Entwurf (Text)
// ─────────────────────────────────────────────────────────────────────────────

/** Kurzfassung der Extraktion für die Ablage in der Akte (klein halten). */
export function extraktionKurz(extraktion) {
  const e = validiereExtraktion(extraktion);

  return {
    dokumentTyp: e.dokumentTyp,
    verlaufVon: e.versicherungsverlauf.von,
    verlaufBis: e.versicherungsverlauf.bis,
    luecken: e.versicherungsverlauf.lueckenErkannt.length,
    kindererziehungszeitenErkannt: e.versicherungsverlauf.kindererziehungszeitenErkannt,
    ausbildungszeitenErkannt: e.versicherungsverlauf.ausbildungszeitenErkannt,
    rentenart: e.bescheid.rentenart,
    beginn: e.bescheid.beginn,
    entgeltpunkte: e.bescheid.entgeltpunkte,
    monatsrenteBrutto: e.bescheid.monatsrenteBrutto,
    privateRentenAnzahl: e.privateRenten.length,
    privatGarantiertMtl: gesamtversorgung(e).privatGarantiertMtl,
    unklarAnzahl: e.unklar.length
  };
}

const SCHWERE_MARKE = { kritisch: '[!]', pruefen: '[?]', info: '[i]' };
const AMPEL_TEXT = {
  gruen: 'GRÜN — keine Auffälligkeiten in den belegten Angaben',
  gelb: 'GELB — Prüfpunkte offen',
  rot: 'ROT — erhebliche Abweichung festgestellt'
};

/**
 * Baut den strukturierten Gutachten-ENTWURF als reinen Text.
 * Der Pflicht-Disclaimer (RENTENCHECK_DISCLAIMER) steht im Kopf UND im Fuß —
 * damit er auch beim Kopieren von Teilstücken mitgeht.
 *
 * Textfassung für die Zwischenablage. Das PDF im Briefbogen baut
 * src/server/gutachten/rentenGutachtenModell.js aus denselben Daten (Martin
 * 01.10.2026 hebt die frühere „kein PDF"-Entscheidung ausdrücklich auf; der
 * Disclaimer bleibt auf jeder Seite, Titel trägt „Entwurf").
 */
export function baueGutachtenText({ ergebnis, extraktion, kontext = {}, dokumente = [] } = {}) {
  const e = validiereExtraktion(extraktion);
  const erg = ergebnis ?? pruefeRentencheck(e, kontext);
  const heute = new Date().toLocaleDateString('de-DE');
  const wert = (v) => (v === null || v === undefined || v === '' ? 'unbekannt' : String(v));
  const boolText = (v) => (v === true ? 'ja' : v === false ? 'nein' : 'unbekannt');

  const zeilen = [];
  zeilen.push('RENTENCHECK (ENTWURF) — Kontenklärung & Bescheidprüfung');
  zeilen.push('='.repeat(72));
  zeilen.push(RENTENCHECK_DISCLAIMER);
  zeilen.push('');
  zeilen.push(`Erstellt am: ${heute}`);
  zeilen.push(`Antragsteller: ${wert(kontext.atLabel)}`);
  zeilen.push(`Geburtsdatum: ${wert(kontext.geburtsdatum)}`);
  zeilen.push(`Rentenbeginn (Akte, §§ 35, 235 SGB VI): ${wert(kontext.rentenbeginn)}`);
  zeilen.push(
    `Gesetzliche Rente (Akte, mtl.): ${
      zahlOderNull(kontext.renteGesetzlichMtl) === null
        ? 'unbekannt'
        : euro(zahlOderNull(kontext.renteGesetzlichMtl))
    }`
  );
  zeilen.push(`Kinder im Haushalt: ${Number(kontext.kinderAnzahl) || 0}`);
  zeilen.push('');

  zeilen.push('1. DATENBASIS');
  zeilen.push('-'.repeat(72));
  if (dokumente.length) {
    for (const d of dokumente) {
      const label = RENTENCHECK_DOKTYPEN.find((t) => t.key === d?.typ)?.label ?? wert(d?.typ);
      zeilen.push(`· ${label}: ${wert(d?.name)}`);
    }
  } else {
    zeilen.push('· keine Dokumente übergeben');
  }
  zeilen.push(`· Dokumenttyp laut Auslese: ${wert(e.dokumentTyp)}`);
  zeilen.push(
    `· Versicherungsverlauf: ${wert(e.versicherungsverlauf.von)} bis ${wert(e.versicherungsverlauf.bis)}`
  );
  zeilen.push(`· erkannte Lücken: ${e.versicherungsverlauf.lueckenErkannt.length}`);
  zeilen.push(
    `· Kindererziehungszeiten erkannt: ${boolText(e.versicherungsverlauf.kindererziehungszeitenErkannt)}`
  );
  zeilen.push(
    `· Ausbildungszeiten erkannt: ${boolText(e.versicherungsverlauf.ausbildungszeitenErkannt)}`
  );
  zeilen.push(`· Rentenart: ${wert(e.bescheid.rentenart)}`);
  zeilen.push(`· Rentenbeginn laut Dokument: ${wert(e.bescheid.beginn)}`);
  zeilen.push(`· Entgeltpunkte: ${wert(e.bescheid.entgeltpunkte)}`);
  zeilen.push(`· Zugangsfaktor: ${wert(e.bescheid.zugangsfaktor)}`);
  zeilen.push(
    `· Monatsrente brutto: ${
      e.bescheid.monatsrenteBrutto === null ? 'unbekannt' : euro(e.bescheid.monatsrenteBrutto)
    }`
  );
  zeilen.push(
    `· Abzug KV: ${e.bescheid.kvAbzug === null ? 'unbekannt' : euro(e.bescheid.kvAbzug)} · ` +
      `Abzug PV: ${e.bescheid.pvAbzug === null ? 'unbekannt' : euro(e.bescheid.pvAbzug)}`
  );
  zeilen.push(
    `· Rechengrundlage: aktueller Rentenwert ${String(RENTENWERT_2026).replace('.', ',')} € ` +
      'je Entgeltpunkt (Stand 07/2025, jährlich zu prüfen)'
  );
  if (e.privateRenten.length) {
    zeilen.push(`· Private Altersvorsorge (${e.privateRenten.length} Vertrag/Verträge):`);
    for (const p of e.privateRenten) {
      zeilen.push(
        `  – ${wert(p.anbieter)} · ${PRIVATE_RENTE_ART_LABEL[p.art] ?? p.art} · garantiert ` +
          `${p.garantierteRenteMtl === null ? 'unbekannt' : euro(p.garantierteRenteMtl)} · ` +
          `Prognose ${p.prognoseRenteMtl === null ? 'unbekannt' : euro(p.prognoseRenteMtl)} · ` +
          `Beginn ${wert(p.rentenbeginn)}` +
          (p.vertragsnummer ? ` · Vertrag ${p.vertragsnummer}` : '')
      );
    }
  } else {
    zeilen.push('· Private Altersvorsorge: keine Renteninformation übergeben');
  }
  zeilen.push('');

  zeilen.push('2. BEFUNDE');
  zeilen.push('-'.repeat(72));
  zeilen.push(`Gesamteinschätzung: ${AMPEL_TEXT[erg.ampel] ?? erg.ampel}`);
  zeilen.push('');
  if (erg.befunde.length) {
    erg.befunde.forEach((bf, i) => {
      zeilen.push(
        `${i + 1}. ${SCHWERE_MARKE[bf.schwere] ?? ''} (${bf.art}) ${bf.text}` +
          (bf.beleg ? ` [Beleg: ${bf.beleg}]` : '')
      );
    });
  } else {
    zeilen.push('Keine Befunde.');
  }
  zeilen.push('');

  zeilen.push('3. EMPFEHLUNGEN');
  zeilen.push('-'.repeat(72));
  erg.empfehlungen.forEach((emp, i) => zeilen.push(`${i + 1}. ${emp}`));
  zeilen.push('');

  zeilen.push('4. GESAMTVERSORGUNG');
  zeilen.push('-'.repeat(72));
  const gv = erg.gesamtversorgung ?? gesamtversorgung(e, kontext);
  const euroOderUnbekannt = (n) => (n === null || n === undefined ? 'unbekannt' : euro(n));
  zeilen.push(
    `Gesetzliche Rente (mtl.): ${euroOderUnbekannt(gv.gesetzlichMtl)}` +
      (gv.gesetzlichQuelle ? ` [${gv.gesetzlichQuelle}]` : '')
  );
  zeilen.push(
    `Private Altersvorsorge garantiert (mtl., ${gv.privatAnzahl} Vertrag/Verträge): ` +
      euroOderUnbekannt(gv.privatGarantiertMtl)
  );
  zeilen.push(
    `Private Altersvorsorge Prognose (mtl., unverbindlich): ${euroOderUnbekannt(gv.privatPrognoseMtl)}`
  );
  zeilen.push(`Summe garantiert (mtl.): ${euroOderUnbekannt(gv.gesamtGarantiertMtl)}`);
  zeilen.push(
    `Rentenbeginn: ${gv.rentenbeginn ?? 'unbekannt'}` +
      (gv.rentenbeginnQuelle ? ` [${gv.rentenbeginnQuelle}]` : '')
  );
  zeilen.push(
    'Nur Summen belegter Werte; brutto/netto und Besteuerung sind nicht vereinheitlicht. ' +
      'Keine Bedarfs- oder Versorgungslückenrechnung — das wäre Rentenberatung.'
  );
  zeilen.push('');

  zeilen.push('5. HINWEIS');
  zeilen.push('-'.repeat(72));
  zeilen.push(RENTENCHECK_DISCLAIMER);
  zeilen.push(
    'Die Auswertung beruht ausschließlich auf den hochgeladenen Dokumenten. Nicht belegte ' +
      'Angaben sind als „unbekannt" ausgewiesen und wurden nicht geschätzt.'
  );

  return zeilen.join('\n');
}
