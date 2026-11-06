// ─────────────────────────────────────────────────────────────────────────────
// Exposé-Quelle — Erkennung und Feldabbildung (reine Logik, kein React, kein Netz).
//
// AUFTRAG (Martin, 18.08.2026): „im immobilienreiter easybaufi soll direkt eine
// scoutid oder immowelt id oder ebaykleinanzeigen id oder website eingegeben
// werden, sodass das expose direkt mit der Immobilieneingabe gematcht wird.
// dabei soll direkt automatisch ein eigenes Immobilienprojekt in EasyImmo
// daraus erzeugt werden."
//
// Diese Datei macht drei Dinge und sonst nichts:
//   1. erkenneQuelle()      Eingabe (ID oder Link) → Portal + Id + Abruf-URL
//   2. exposeNachEp2()      Exposé-Datensatz → Pfade des Immobilien-Reiters
//   3. exposeNachEasyImmo() Exposé-Datensatz → Feldnamen des EasyImmo-Objekts
//
// Der eigentliche Abruf steht serverseitig in
// src/pages/api/easyimmo/expose-import.js — hier bleibt alles ohne Seiteneffekt,
// damit es per `npm run test:exposeimport` prüfbar ist.
//
// FELDÜBERNAHME: exposeNachEp2() liefert nur VORSCHLÄGE. Welche davon gesetzt
// werden, entscheidet nurLeereFelder() — erfasste Werte bleiben unangetastet
// (Martins Entscheidung 18.08.2026, gleiche Regel wie die KI-Auslese in
// Verträgen und EasyDocs).
// ─────────────────────────────────────────────────────────────────────────────

/** Unterstützte Exposé-Quellen. */
export const PORTAL = {
  SCOUT: 'immoscout24',
  IMMOWELT: 'immowelt',
  KLEINANZEIGEN: 'kleinanzeigen',
  WEBSITE: 'website'
};

export const PORTAL_LABEL = {
  [PORTAL.SCOUT]: 'ImmobilienScout24',
  [PORTAL.IMMOWELT]: 'Immowelt',
  [PORTAL.KLEINANZEIGEN]: 'Kleinanzeigen',
  [PORTAL.WEBSITE]: 'Website / Makler-Exposé'
};

/**
 * Portale, deren Betreiber automatisierte Abrufe technisch sperren und in den
 * Nutzungsbedingungen untersagen. Der Import versucht es trotzdem einmal, weist
 * den Nutzer bei Blockade aber sofort auf den Einwurfweg (Exposé-PDF/Text) hin,
 * statt es stillschweigend erneut zu probieren.
 */
export const ABRUF_HEIKEL = [PORTAL.SCOUT, PORTAL.IMMOWELT];

const ABRUF_URL = {
  [PORTAL.SCOUT]: (id) => `https://www.immobilienscout24.de/expose/${id}`,
  [PORTAL.IMMOWELT]: (id) => `https://www.immowelt.de/expose/${id}`,
  [PORTAL.KLEINANZEIGEN]: (id) => `https://www.kleinanzeigen.de/s-anzeige/-/${id}`
};

/**
 * Erkennt aus einer freien Eingabe die Exposé-Quelle.
 *
 * Erkannt werden vollständige Links (auch ohne Protokoll) und blanke Ids. Bei
 * einer blanken Zahl ist die Zuordnung nicht eindeutig — ImmobilienScout24
 * vergibt 8–9-stellige, Kleinanzeigen 10–11-stellige Nummern. Das Ergebnis
 * trägt dann `geraten: true`; die Oberfläche bietet die Portalwahl an.
 *
 * @param {string} eingabe        Id oder Link
 * @param {string} [portalWahl]   Portal aus dem Auswahlfeld — schlägt die Erkennung
 * @returns {{portal: string, id: string, url: string, geraten: boolean, fehler: string}}
 */
export const erkenneQuelle = (eingabe, portalWahl = '') => {
  const roh = String(eingabe ?? '').trim();
  const leer = { portal: '', id: '', url: '', geraten: false, fehler: '' };
  if (!roh) return { ...leer, fehler: 'Bitte eine Objekt-Id oder einen Link eingeben.' };

  // ── Link ──────────────────────────────────────────────────────────────────
  if (/^(https?:\/\/|www\.)|\.[a-z]{2,}\//i.test(roh)) {
    let url;
    try {
      url = new URL(/^https?:\/\//i.test(roh) ? roh : `https://${roh}`);
    } catch {
      return { ...leer, fehler: 'Der Link ist unvollständig oder enthält Tippfehler.' };
    }

    const host = url.hostname.replace(/^www\./i, '').toLowerCase();
    const pfad = url.pathname;

    if (/(^|\.)(immobilienscout24|immoscout24)\.de$/.test(host)) {
      const id = (pfad.match(/\/expose\/(\d+)/) || [])[1] || '';

      return { portal: PORTAL.SCOUT, id, url: url.href, geraten: false, fehler: '' };
    }
    if (/(^|\.)(immowelt|immonet)\.de$/.test(host)) {
      const id = (pfad.match(/\/(?:expose|classified)\/([\w-]+)/i) || [])[1] || '';

      return { portal: PORTAL.IMMOWELT, id, url: url.href, geraten: false, fehler: '' };
    }
    if (/(^|\.)(kleinanzeigen|ebay-kleinanzeigen)\.de$/.test(host)) {
      const id = (pfad.match(/(\d{8,})/) || [])[1] || '';

      return { portal: PORTAL.KLEINANZEIGEN, id, url: url.href, geraten: false, fehler: '' };
    }

    return { portal: PORTAL.WEBSITE, id: '', url: url.href, geraten: false, fehler: '' };
  }

  // ── Blanke Id ─────────────────────────────────────────────────────────────
  const gewaehlt = portalWahl && ABRUF_URL[portalWahl] ? portalWahl : '';
  if (/^\d{6,12}$/.test(roh)) {
    const portal = gewaehlt || (roh.length >= 10 ? PORTAL.KLEINANZEIGEN : PORTAL.SCOUT);

    return {
      portal,
      id: roh,
      url: ABRUF_URL[portal](roh),
      geraten: !gewaehlt,
      fehler: ''
    };
  }
  // Immowelt-Kennungen sind alphanumerisch (z. B. „2ab3c4d").
  if (/^[a-z0-9]{5,12}$/i.test(roh)) {
    const portal = gewaehlt || PORTAL.IMMOWELT;

    return { portal, id: roh, url: ABRUF_URL[portal](roh), geraten: !gewaehlt, fehler: '' };
  }

  return {
    ...leer,
    fehler: 'Weder Objekt-Id noch Link erkannt — bitte den vollständigen Exposé-Link einfügen.'
  };
};

// ── Feldabbildung ────────────────────────────────────────────────────────────

/** Zahl aus dem Exposé („349.000 €", "94,5 m²") in eine Zahl überführen. */
export const zahlAusText = (roh) => {
  if (typeof roh === 'number') return Number.isFinite(roh) ? roh : null;
  const text = String(roh ?? '').replace(/[^\d,.-]/g, '');
  if (!text) return null;
  const bereinigt = text.includes(',')
    ? text.replace(/\./g, '').replace(',', '.')
    : text.replace(/\.(?=\d{3}\b)/g, '');
  const zahl = Number(bereinigt);

  return Number.isFinite(zahl) ? zahl : null;
};

/**
 * Objektart des Exposés auf den EP2-Gebäudetyp abbilden. Unbekanntes bleibt
 * leer — lieber ein leeres Feld als eine falsche Objektart im Bankantrag.
 */
export const ep2Objektart = (roh) => {
  const t = String(roh ?? '').toLowerCase();
  if (!t) return '';
  if (/(doppelhaus)/.test(t)) return 'DOPPELHAUSHAELFTE';
  if (/(reihen(end|mittel)?haus)/.test(t)) return 'REIHENHAUS';
  if (/(mehrfamilien|wohn- und gesch|wohnhaus mit)/.test(t)) return 'MEHRFAMILIENHAUS';
  if (/(wohnung|etagenwohnung|apartment|appartement|penthouse|maisonette)/.test(t))
    return 'EIGENTUMSWOHNUNG';
  if (/(einfamilien|haus|villa|bungalow)/.test(t)) return 'EINFAMILIENHAUS';

  return '';
};

/**
 * Exposé → Pfade des Immobilien-Reiters (EP2, financeObject.immobilie.*).
 * Liefert eine Vorschlagsliste; gesetzt wird nur, was nurLeereFelder() durchlässt.
 */
export const exposeNachEp2 = (expose = {}) => {
  const v = [];
  const nimm = (pfad, wert, herkunft) => {
    if (wert === null || wert === undefined || wert === '') return;
    v.push({ pfad, wert, herkunft });
  };

  nimm('financeObject.immobilie.address.street', expose.strasse, 'Adresse');
  nimm('financeObject.immobilie.address.houseNo', expose.hausnummer, 'Adresse');
  nimm('financeObject.immobilie.address.plz', expose.plz, 'Adresse');
  nimm('financeObject.immobilie.address.ort', expose.ort, 'Adresse');

  const art = ep2Objektart(expose.objektart);
  nimm('financeObject.immobilie.typ.@type', art, 'Objektart');

  nimm(
    'financeObject.immobilie.typ.building.constructionYear',
    zahlAusText(expose.baujahr),
    'Baujahr'
  );
  nimm(
    'financeObject.immobilie.typ.building.use.reside.totalArea',
    zahlAusText(expose.wohnflaeche),
    'Wohnfläche'
  );
  nimm('financeObject.immobilie.plotArea', zahlAusText(expose.grundstueck), 'Grundstück');
  nimm('financeRequirement.purchasePrice', zahlAusText(expose.kaufpreis), 'Kaufpreis');

  return v;
};

/**
 * Exposé → EasyImmo-Objekt (Feldnamen des Tools: str, hausnr, plz, stt, …).
 * Wird an objektAnlegen() übergeben; die orgId setzt der Server aus dem Token.
 */
export const exposeNachEasyImmo = (expose = {}, quelle = {}) => ({
  objekttitel:
    expose.titel ||
    [expose.objektart, expose.ort].filter(Boolean).join(' in ') ||
    'Objekt aus Exposé-Import',
  str: expose.strasse || '',
  hausnr: expose.hausnummer || '',
  plz: expose.plz || '',
  stt: expose.ort || '',
  objektart: expose.objektart || '',
  bj: expose.baujahr ? String(expose.baujahr) : '',
  fl: zahlAusText(expose.wohnflaeche) ?? 0,
  anzZi: zahlAusText(expose.zimmer) ?? 0,
  kpW: zahlAusText(expose.kaufpreis) ?? 0,
  zustand: expose.zustand || '',
  mlsDesc: expose.beschreibung || '',
  mlsAus: expose.ausstattung || '',
  mlsInn: expose.lage || '',
  bilder: Array.isArray(expose.bilder) ? expose.bilder.slice(0, 12) : [],
  // Herkunft bleibt am Objekt, damit ein zweiter Import dasselbe Objekt findet
  // statt eine Dublette anzulegen.
  exposeQuelle: {
    portal: quelle.portal || '',
    id: quelle.id || '',
    url: quelle.url || '',
    abgerufenAm: quelle.abgerufenAm || ''
  }
});

/**
 * Filtert die Vorschläge auf die Felder, die im Fall noch LEER sind.
 * `lies` ist die Pfadleseform der Akte (liesPfad aus pro/nativ/feldWerkzeuge).
 *
 * @returns {{setzen: Array, abweichend: Array}} setzen = leere Felder,
 *          abweichend = belegte Felder mit anderem Wert (nur Anzeige)
 */
export const nurLeereFelder = (vorschlaege, daten, lies) => {
  const setzen = [];
  const abweichend = [];

  (vorschlaege || []).forEach((v) => {
    const bestand = lies(daten, v.pfad);
    const leer = bestand === undefined || bestand === null || bestand === '' || bestand === 0;
    if (leer) {
      setzen.push(v);
    } else if (String(bestand) !== String(v.wert)) {
      abweichend.push({ ...v, bestand });
    }
  });

  return { setzen, abweichend };
};
