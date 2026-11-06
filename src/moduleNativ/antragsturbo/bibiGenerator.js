// ─────────────────────────────────────────────────────────────────────────────
// Bibi-Dokumentgenerator — Port von easyhypo-cowork/lib/dokumente/bibiGenerator.ts.
//
// Erzeugt fehlende Akten-Dokumente als gekennzeichnete ENTWÜRFE:
// Baubeschreibung, Baukostenaufstellung, Wohnflächenberechnung (WoFlV/DIN 277),
// Mieteinnahmen- und Eigenkapitalaufstellung.
//
// COMPLIANCE-KERN (unverändert aus easyhypo übernommen):
//  - ALLE Zahlen werden DETERMINISTISCH aus Falldaten/Parametern gerechnet
//    (Wohnfläche: wohnflaeche.js) — die KI erfindet nie Werte.
//  - Fehlende Pflicht-Inputs erzeugen RÜCKFRAGEN statt Halluzination; die
//    betroffenen Abschnitte tragen „[Angabe fehlt]".
//  - Optionale KI-Prosa (nur beschreibender Fließtext, z. B. Gewerke der
//    Baubeschreibung) wird als FUNKTION hereingegeben (`opts.kiProsa`) und fällt
//    bei jedem Fehler still auf neutralen Vorlagentext zurück (nie-brechend).
//  - Jedes Dokument trägt ein sichtbares ENTWURF-Wasserzeichen, einen
//    Prüf-/Haftungs-Disclaimer und – wo nötig – einen Gegenzeichnungsblock.
//
// UNTERSCHIED ZUM ORIGINAL — bewusst:
//  1. KEIN eigener Anthropic-fetch. In der Suite läuft jeder KI-Aufruf über
//     src/server/bibiKi.js (Stufenmodell + BibiKiLog-Kostenprotokoll); diese
//     Datei bleibt deshalb rein und I/O-frei und ist damit ohne Netz testbar
//     (scripts/dokgenAssertions.mjs).
//  2. Der Status-Block (Wasserzeichen + Vermerk) steht als ersetzbarer Block
//     `<div id="bibi-status">` im HTML. Die Ansichts-Route setzt ihn bei jedem
//     Abruf serverseitig neu (statusBlockErsetzen) — ein Entwurf kann dadurch
//     nie ohne aktuellen Vermerk angezeigt werden, auch nicht nach dem
//     Bearbeiten des Textes.
// ─────────────────────────────────────────────────────────────────────────────
// Dateiendungen ausgeschrieben: dieses Modul wird auch direkt von Node geladen
// (scripts/dokgenAssertions.mjs, ESM ohne Bundler-Auflösung).
import {
  ANGABE_FEHLT,
  ENTWURF_VERMERK,
  FUSSNOTE,
  GEGENZEICHNUNG,
  KI_AUFTRAG_BAUBESCHREIBUNG,
  RUECKFRAGEN_TITEL,
  STATUS_VERMERK,
  haftungsFooter
} from './dokumentVorlagen.js';
import { berechneWohnflaeche } from './wohnflaeche.js';

/** Generator-Schlüssel (identisch zu easyhypo, damit Entwürfe zuordenbar bleiben). */
export const GENERATOR_KEYS = [
  'baubeschreibung',
  'baukostenaufstellung',
  'wohnflaechenberechnung',
  'mieteinnahmenaufstellung',
  'eigenkapitalaufstellung',
  // Martin 06.09.2026: „alle Dokumente, die von unserer Seite aus erstellbar sind,
  // von unserer Seite aus erstellen" — Registerauszug aus dem Firmen-Check,
  // Businessplan-Gerüst mit Kundenrückfragen, Energiesparplan aus dem Energieausweis.
  'handelsregisterauszug',
  'businessplan',
  'energiesparplan'
];

/**
 * Generator-Katalog. `kiProsaMoeglich` ist NUR bei der Baubeschreibung true —
 * alle anderen Dokumente sind rein rechnerisch und dürfen keine KI sehen.
 */
export const GENERATOR_KATALOG = [
  {
    key: 'baubeschreibung',
    label: 'Baubeschreibung',
    beschreibung: 'Gewerke-Beschreibung aus Objekt-/Vorhabensdaten; Prosa optional KI-gestützt.',
    gegenzeichnungRolle: 'architekt',
    kiProsaMoeglich: true
  },
  {
    key: 'baukostenaufstellung',
    label: 'Baukostenaufstellung',
    beschreibung: 'Kostenpositionen deterministisch aus Falldaten/Parametern summiert.',
    gegenzeichnungRolle: 'architekt',
    kiProsaMoeglich: false
  },
  {
    key: 'wohnflaechenberechnung',
    label: 'Wohnflächenberechnung (WoFlV/DIN 277)',
    beschreibung: 'Raumweise Anrechnung deterministisch nach WoFlV §§ 2–4 oder DIN 277.',
    gegenzeichnungRolle: 'architekt',
    kiProsaMoeglich: false
  },
  {
    key: 'mieteinnahmenaufstellung',
    label: 'Mieteinnahmen-Aufstellung',
    beschreibung: 'Vermietete Objekte mit Kaltmieten aus der Akte, deterministisch summiert.',
    kiProsaMoeglich: false
  },
  {
    key: 'eigenkapitalaufstellung',
    label: 'Eigenkapital-/Vermögensaufstellung',
    beschreibung: 'Konten, Bauspar-, Depotwerte aus der Akte, deterministisch summiert.',
    kiProsaMoeglich: false
  },
  {
    key: 'handelsregisterauszug',
    label: 'Handelsregisterauszug (Registerauskunft)',
    beschreibung:
      'Bestätigter OpenRegister-Datensatz der Firma (Firmen-Check) als Registerauszug-Entwurf; ohne Firmenzuordnung nur Rückfrage.',
    kiProsaMoeglich: false
  },
  {
    key: 'businessplan',
    label: 'Business Plan',
    beschreibung:
      'Gerüst aus Akte + Registerdaten; alle Planungsangaben kommen als Rückfragen an den Kunden (Chat) und werden nie erfunden.',
    kiProsaMoeglich: false
  },
  {
    key: 'energiesparplan',
    label: 'Energiesparplan (§ 85 GEG, BEG-Förderung)',
    beschreibung:
      'Modernisierungsempfehlungen mit Kosten, Einsparung, Amortisation und Förderung aus dem Energieausweis-Vorgang des Objekts.',
    kiProsaMoeglich: false
  }
];

/** Katalog-Eintrag je Generator-Schlüssel. */
export function generatorMeta(key) {
  return GENERATOR_KATALOG.find((g) => g.key === key) ?? null;
}

/* ── Hilfen ────────────────────────────────────────────────────────────────── */

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const eur = (n) =>
  n.toLocaleString('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 });

const m2 = (n) => `${n.toLocaleString('de-DE', { maximumFractionDigits: 2 })} m²`;

/** Deutsche Zahl („1.234,50 €") oder Zahl → Number; sonst 0. */
function zahl(v) {
  const n = typeof v === 'string' ? Number(v.replace(/[.\s€]/g, '').replace(',', '.')) : Number(v);

  return Number.isFinite(n) ? n : 0;
}

function objektVon(full) {
  const immobilien = full?.immobilien ?? [];

  return immobilien.find((im) => im.typ === 'wunsch') ?? immobilien[0];
}

function adresseVon(objekt) {
  if (!objekt) return '';

  return [
    `${objekt.strasse ?? ''} ${objekt.hausnr ?? ''}`.trim(),
    `${objekt.plz ?? ''} ${objekt.ort ?? ''}`.trim()
  ]
    .filter(Boolean)
    .join(', ');
}

function kundenname(full) {
  const at = (full?.antragsteller ?? [])[0];

  return at ? `${at.vorname ?? ''} ${at.nachname ?? ''}`.trim() : '';
}

/* ── Status-Block (Wasserzeichen + Vermerk) ────────────────────────────────── */

/** Freigabe-Stände, die ein Dokument als Nachweis taugen lassen. */
export const FREIGEGEBEN = 'freigegeben';

/**
 * Der ersetzbare Status-Block. Enthält Wasserzeichen UND Vermerk, damit beide
 * nur gemeinsam gesetzt werden können.
 *
 * @param {'entwurf'|'geprueft'|'freigegeben'|'abgelehnt'} status
 * @param {{am?:string, durch?:string}} [info]
 */
export function statusBlock(status, info = {}) {
  const stand = STATUS_VERMERK[status] ?? ENTWURF_VERMERK;
  const zusatz = [info.am ? `am ${info.am}` : '', info.durch ? `durch ${info.durch}` : '']
    .filter(Boolean)
    .join(' ');
  const wasser = status === FREIGEGEBEN ? '' : status === 'abgelehnt' ? 'ABGELEHNT' : 'ENTWURF';
  const farbe = status === FREIGEGEBEN ? '#1B7F3B' : '#c81e1e';

  return (
    '<div id="bibi-status">' +
    (wasser ? `<div class="wasserzeichen">${wasser}</div>` : '') +
    `<span class="badge" style="background:${farbe}">${esc(stand)}${zusatz ? ` (${esc(zusatz)})` : ''}</span>` +
    '</div>'
  );
}

/**
 * Ersetzt den Status-Block in einem gespeicherten Dokument.
 *
 * Wird bei JEDEM Abruf und bei jedem Speichern eines bearbeiteten Entwurfs
 * angewandt: fehlt der Block (z. B. weil jemand ihn beim Bearbeiten gelöscht
 * hat), wird er direkt nach `<body …>` wieder eingesetzt. Ein Dokument ohne
 * gültigen Vermerk kann so nicht entstehen.
 */
export function statusBlockErsetzen(html, status, info = {}) {
  const text = String(html ?? '');
  const neu = statusBlock(status, info);
  // Der Block endet immer auf `</span></div>` (Badge zuletzt) — lazy bis dahin.
  const blockRx = /<div id="bibi-status">[\s\S]*?<\/span><\/div>/;
  if (blockRx.test(text)) return text.replace(blockRx, neu);
  if (/<body[^>]*>/i.test(text)) {
    return text.replace(/<body([^>]*)>/i, (_t, attr) => `<body${attr}>${neu}`);
  }

  return neu + text;
}

/* ── HTML-Gerüst ──────────────────────────────────────────────────────────── */

function dokumentHtml(input) {
  const rueckfragenHtml = input.rueckfragen.length
    ? `<section class="rueckfragen"><h2>${esc(RUECKFRAGEN_TITEL)}</h2><ul>${input.rueckfragen
        .map((r) => `<li>${esc(r)}</li>`)
        .join('')}</ul></section>`
    : '';
  const gegenzeichnung = input.gegenzeichnungRolle
    ? `<section class="gegenzeichnung">
        <h2>${esc(GEGENZEICHNUNG.titel)}</h2>
        <p>${esc(GEGENZEICHNUNG.text(input.gegenzeichnungRolle))}</p>
        <div class="sig-zeile"><span>${esc(GEGENZEICHNUNG.ortDatum)}</span><span>${esc(
          GEGENZEICHNUNG.unterschrift(input.gegenzeichnungRolle)
        )}</span></div>
      </section>`
    : '';

  return `<!doctype html>
<html lang="de"><head><meta charset="utf-8">
<title>${esc(input.titel)} — ENTWURF</title>
<style>
  @page { size: A4; margin: 22mm 18mm; }
  body { font: 11pt/1.5 "Segoe UI", Arial, sans-serif; color: #1a2333; margin: 0; padding: 24px; position: relative; }
  .wasserzeichen { position: fixed; top: 40%; left: 8%; right: 8%; text-align: center;
    font-size: 72pt; font-weight: 800; color: rgba(200, 30, 30, .12); transform: rotate(-24deg);
    pointer-events: none; z-index: 0; }
  header, main, footer { position: relative; z-index: 1; }
  #bibi-status { position: relative; z-index: 1; }
  h1 { font-size: 17pt; margin: 0 0 2px; } h2 { font-size: 12.5pt; margin: 18px 0 6px; }
  .meta { color: #4a5568; font-size: 9.5pt; margin-bottom: 14px; }
  .badge { display: inline-block; background: #c81e1e; color: #fff; font-weight: 700;
    padding: 2px 10px; border-radius: 4px; font-size: 9.5pt; letter-spacing: .05em; }
  table { border-collapse: collapse; width: 100%; margin: 8px 0 4px; font-size: 10pt; }
  th, td { border: 1px solid var(--ef-rahmen-stark); padding: 5px 8px; text-align: left; }
  th { background: #f1f5f9; } td.num, th.num { text-align: right; white-space: nowrap; }
  tr.summe td { font-weight: 700; background: #f8fafc; }
  .hinweis { font-size: 9pt; color: #4a5568; }
  .rueckfragen { border: 1px solid #f59e0b; background: #fffbeb; padding: 10px 14px; border-radius: 6px; margin-top: 16px; }
  .rueckfragen h2 { margin-top: 0; color: #92400e; }
  .gegenzeichnung { margin-top: 28px; }
  .sig-zeile { display: flex; justify-content: space-between; gap: 40px; margin-top: 48px; }
  .sig-zeile span { border-top: 1px solid #1a2333; padding-top: 4px; flex: 1; font-size: 9.5pt; }
  footer { margin-top: 24px; border-top: 1px solid var(--ef-rahmen-stark); padding-top: 8px; font-size: 8.5pt; color: #64748b; }
</style></head>
<body>
  ${statusBlock('entwurf')}
  <header>
    <h1>${esc(input.titel)}</h1>
    ${input.untertitel ? `<div>${esc(input.untertitel)}</div>` : ''}
    <div class="meta">
      ${input.kunde ? `Kunde: ${esc(input.kunde)} · ` : ''}${input.adresse ? `Objekt: ${esc(input.adresse)} · ` : ''}Erstellt am ${esc(input.erstelltAm)}
    </div>
  </header>
  <main>${input.inhalt}${rueckfragenHtml}${gegenzeichnung}</main>
  <footer>${esc(haftungsFooter(input.gegenzeichnungRolle))}</footer>
</body></html>`;
}

/* ── Generatoren ──────────────────────────────────────────────────────────── */

function genWohnflaeche(full, params) {
  const objekt = objektVon(full);
  const norm = params.norm === 'din277' ? 'din277' : 'woflv';
  const rueckfragen = [];
  let raeume = params.raeume ?? [];

  if (raeume.length === 0) {
    const gesamt = zahl(objekt?.flaeche);
    if (gesamt > 0) {
      raeume = [
        {
          name: 'Wohnfläche gesamt (laut Akte, ohne Raumaufteilung)',
          typ: 'wohnraum',
          flaeche: gesamt
        }
      ];
      rueckfragen.push(
        'Raumweise Aufmaße (Raum, Fläche bzw. Länge×Breite, Dachschrägen, Balkone) fehlen — Berechnung basiert vorerst auf der Gesamtfläche laut Akte.'
      );
    } else {
      rueckfragen.push('Keine Flächenangaben vorhanden — bitte Raumliste mit Maßen erfassen.');
    }
  }

  const erg = berechneWohnflaeche(raeume, norm);
  rueckfragen.push(...erg.unvollstaendig);

  const zeilen = erg.positionen
    .map(
      (p) =>
        `<tr><td>${esc(p.name)}</td><td>${esc(p.typ)}</td><td class="num">${m2(p.rohflaeche)}</td>` +
        `<td class="num">${p.faktor.toLocaleString('de-DE')}</td><td class="num">${m2(p.anrechenbar)}</td><td>${esc(p.kategorie)}</td></tr>`
    )
    .join('');
  const inhalt = `
    <h2>Flächenberechnung nach ${norm === 'woflv' ? 'Wohnflächenverordnung (WoFlV)' : 'DIN 277'}</h2>
    <table>
      <tr><th>Raum</th><th>Typ</th><th class="num">Grundfläche</th><th class="num">Faktor</th><th class="num">anrechenbar</th><th>Kategorie</th></tr>
      ${zeilen}
      <tr class="summe"><td colspan="4">Wohnfläche gesamt</td><td class="num">${m2(erg.summeWohnflaeche)}</td><td></td></tr>
      ${erg.summeNutzflaeche > 0 ? `<tr class="summe"><td colspan="4">Nutzfläche gesamt</td><td class="num">${m2(erg.summeNutzflaeche)}</td><td></td></tr>` : ''}
      ${erg.summeNichtAngerechnet > 0 ? `<tr><td colspan="4" class="hinweis">nicht angerechnete Flächen</td><td class="num hinweis">${m2(erg.summeNichtAngerechnet)}</td><td></td></tr>` : ''}
    </table>
    ${erg.hinweise.map((h) => `<p class="hinweis">${esc(h)}</p>`).join('')}`;

  return {
    inhalt,
    rueckfragen,
    werte: {
      norm,
      summeWohnflaeche: erg.summeWohnflaeche,
      summeNutzflaeche: erg.summeNutzflaeche,
      positionen: erg.positionen
    }
  };
}

function genBaukosten(full, params) {
  const objekt = objektVon(full);
  const rueckfragen = [];
  const positionen = (params.kostenPositionen ?? []).filter(
    (p) => p && p.position && Number.isFinite(p.betrag)
  );

  if (positionen.length === 0) {
    // Ableitung aus der Akte: Herstellungskosten/Kaufpreis + typische Blöcke.
    const herstellung = zahl(objekt?.herstellungskosten ?? objekt?.kaufpreis);
    const grundstueck = zahl(objekt?.grundstueckspreis ?? objekt?.grundstueckKosten);
    const aussen = zahl(objekt?.aussenanlagenKosten);
    const nebenkosten = zahl(objekt?.baunebenkosten);

    if (herstellung > 0) {
      positionen.push({ position: 'Herstellungskosten Gebäude (laut Akte)', betrag: herstellung });
    }
    if (grundstueck > 0)
      positionen.push({ position: 'Grundstück (laut Akte)', betrag: grundstueck });
    if (aussen > 0) positionen.push({ position: 'Außenanlagen (laut Akte)', betrag: aussen });
    if (nebenkosten > 0) {
      positionen.push({ position: 'Baunebenkosten (laut Akte)', betrag: nebenkosten });
    }
    if (positionen.length === 0) {
      rueckfragen.push(
        'Keine Kostenangaben in der Akte — bitte Kostenpositionen (Gewerke/Beträge) erfassen.'
      );
    } else {
      rueckfragen.push(
        'Kostenpositionen wurden aus Summenwerten der Akte abgeleitet — Aufgliederung nach Gewerken (DIN 276) ergänzen.'
      );
    }
  }

  const summe = Math.round(positionen.reduce((s, p) => s + p.betrag, 0) * 100) / 100;
  const inhalt = `
    <h2>Kostenaufstellung</h2>
    <table>
      <tr><th>Position</th><th class="num">Betrag</th></tr>
      ${positionen.map((p) => `<tr><td>${esc(p.position)}</td><td class="num">${eur(p.betrag)}</td></tr>`).join('')}
      <tr class="summe"><td>Gesamtkosten</td><td class="num">${eur(summe)}</td></tr>
    </table>
    <p class="hinweis">${esc(FUSSNOTE.baukosten)}</p>`;

  return { inhalt, rueckfragen, werte: { positionen, summe } };
}

const BAUBESCHREIBUNG_GEWERKE = [
  ['bauweise', 'Bauweise / Konstruktion'],
  ['dach', 'Dach'],
  ['fenster', 'Fenster / Außentüren'],
  ['heizung', 'Heizung / Energie'],
  ['sanitaer', 'Sanitär'],
  ['elektro', 'Elektro'],
  ['innenausbau', 'Innenausbau / Böden'],
  ['aussenanlagen', 'Außenanlagen']
];

/**
 * Baubeschreibung — EINZIGER Generator mit optionaler KI-Prosa.
 *
 * @param {(auftrag:string, fakten:object)=>Promise<{inhalt?:string, hinweise?:string[]}|null>} [kiProsa]
 */
async function genBaubeschreibung(full, params, kiProsa) {
  const objekt = objektVon(full);
  const angaben = params.angaben ?? {};
  const rueckfragen = [];
  const fakten = {
    objektart: objekt?.objektart ?? '',
    baujahr: objekt?.baujahr ?? '',
    wohnflaeche: objekt?.flaeche ?? '',
    zweck: full?.zweck ?? '',
    ...angaben
  };

  for (const [key, label] of BAUBESCHREIBUNG_GEWERKE) {
    if (!String(angaben[key] ?? '').trim()) {
      rueckfragen.push(`${label}: Angabe fehlt (Gewerk bitte beschreiben).`);
    }
  }

  let prosa = null;
  if (typeof kiProsa === 'function') {
    try {
      const antwort = await kiProsa(KI_AUFTRAG_BAUBESCHREIBUNG, fakten);
      const text = String(antwort?.inhalt ?? '').trim();
      if (text) prosa = text;
      if (Array.isArray(antwort?.hinweise)) {
        rueckfragen.push(...antwort.hinweise.map((h) => String(h)).filter(Boolean));
      }
    } catch {
      // Nie-brechend: KI-Ausfall führt zum neutralen Vorlagentext, nicht zum Fehler.
      prosa = null;
    }
  }

  const abschnitte = prosa
    ? `<div>${prosa
        .split(/\n{2,}/)
        .map((a) => `<p>${esc(a.trim())}</p>`)
        .join('')}</div>`
    : BAUBESCHREIBUNG_GEWERKE.map(([key, label]) => {
        const wert = String(angaben[key] ?? '').trim();

        return `<h2>${esc(label)}</h2><p>${wert ? esc(wert) : `<em>${esc(ANGABE_FEHLT)}</em>`}</p>`;
      }).join('');

  const inhalt = `
    <h2>Objekt</h2>
    <p>Objektart: ${esc(fakten.objektart || '[fehlt]')} · Baujahr/Fertigstellung: ${esc(fakten.baujahr || '[fehlt]')} ·
    Wohnfläche (laut Akte): ${fakten.wohnflaeche ? `${esc(fakten.wohnflaeche)} m²` : '[fehlt]'}</p>
    ${abschnitte}`;

  return { inhalt, rueckfragen, werte: fakten, kiGenutzt: Boolean(prosa) };
}

/**
 * Einheiten (Wohnungen) eines Objekts — wie in EasyBaufi Pro „Vermietungsstände"
 * je Wohnung (im.einheiten, Bridge-Snapshot zusatz.__state) oder aus der
 * Hausverwaltung (params.hvEinheiten[immobilieId], Liegenschaft.einheiten).
 * Martin 06.09.2026: „bei den Mieteinnahmen muss wie in EasyBaufi Pro jede
 * Wohnung abgefragt werden wie in der Hausverwaltungssoftware, oder sogar auch
 * aus ihr übernommen werden".
 */
export function einheitenVon(im, hvEinheiten) {
  const roh = Array.isArray(im?.einheiten)
    ? im.einheiten
    : Array.isArray(im?.zusatz?.__state?.einheiten)
      ? im.zusatz.__state.einheiten
      : [];
  const akte = roh.map((e, i) => ({
    nr: String(e?.nr ?? e?.einheitNr ?? `WE ${i + 1}`),
    lage: String(e?.lage ?? ''),
    flaeche: zahl(e?.flaeche ?? e?.wohnflaeche) || null,
    mieter: String(e?.mieter ?? e?.mieterName ?? ''),
    status:
      e?.status === 'leer' || e?.leerstand ? 'leer' : e?.status === 'eigen' ? 'eigen' : 'vermietet',
    kaltmiete: zahl(e?.miete ?? e?.sollMieteMonat),
    nk: zahl(e?.nk ?? e?.sollNkVorauszahlungMonat),
    quelle: 'akte'
  }));
  if (akte.length) return akte;
  const hv = hvEinheiten?.[String(im?._id ?? im?.id ?? '')];

  return Array.isArray(hv)
    ? hv.map((e, i) => ({
        nr: String(e?.nr ?? e?.einheitNr ?? `WE ${i + 1}`),
        lage: String(e?.lage ?? ''),
        flaeche: zahl(e?.flaeche ?? e?.wohnflaeche) || null,
        mieter: String(e?.mieter ?? e?.mieterName ?? ''),
        status:
          e?.leerstand || e?.status === 'leer'
            ? 'leer'
            : e?.status === 'eigen'
              ? 'eigen'
              : 'vermietet',
        kaltmiete: zahl(e?.miete ?? e?.sollMieteMonat),
        nk: zahl(e?.nk ?? e?.sollNkVorauszahlungMonat),
        quelle: 'hausverwaltung',
        liegenschaft: String(e?.liegenschaft ?? '')
      }))
    : [];
}

function genMieteinnahmen(full, params = {}) {
  const immobilien = (full?.immobilien ?? []).filter(
    (im) => im.nutzung === 'vermietet' || im.nutzung === 'beides'
  );
  const rueckfragen = [];
  const zeilen = [];
  const objekte = [];

  for (const im of immobilien) {
    const objekt = adresseVon(im) || String(im.objektart ?? 'Objekt');
    const einheiten = einheitenVon(im, params.hvEinheiten);
    if (einheiten.length === 0) {
      // Kein Einheiten-Stand: Objektsumme wie bisher, aber als Lücke benannt.
      const kaltmiete = zahl(im.mieteinnahmen);
      zeilen.push({
        objekt,
        einheit: 'Objekt gesamt',
        flaeche: zahl(im.flaeche) || null,
        mieter: '',
        status: 'vermietet',
        kaltmiete,
        nk: 0,
        quelle: 'akte'
      });
      if (kaltmiete <= 0) rueckfragen.push(`${objekt}: Kaltmiete fehlt.`);
      rueckfragen.push(
        `${objekt}: Vermietungsstände je Wohnung nicht erfasst — in EasyBaufi Pro (🐝 Vermietungsstände) je Einheit pflegen oder aus der Hausverwaltung (Biene/Liegenschaft) übernehmen.`
      );
      objekte.push({ objekt, einheiten: 0, quelle: 'akte' });
      continue;
    }
    for (const e of einheiten) {
      zeilen.push({ objekt, einheit: [e.nr, e.lage].filter(Boolean).join(' · '), ...e });
      if (e.status === 'vermietet' && e.kaltmiete <= 0) {
        rueckfragen.push(`${objekt}, ${e.nr}: Kaltmiete fehlt (vermietet ohne Miete).`);
      }
    }
    objekte.push({ objekt, einheiten: einheiten.length, quelle: einheiten[0].quelle });
  }

  if (zeilen.length === 0) {
    rueckfragen.push('Keine vermieteten Objekte mit Mieteinnahmen in der Akte gefunden.');
  }

  const vermietet = zeilen.filter((z) => z.status === 'vermietet');
  const summe = Math.round(vermietet.reduce((s, z) => s + z.kaltmiete, 0) * 100) / 100;
  const summeNk = Math.round(vermietet.reduce((s, z) => s + (z.nk || 0), 0) * 100) / 100;
  const leer = zeilen.filter((z) => z.status === 'leer').length;
  const eigen = zeilen.filter((z) => z.status === 'eigen').length;
  const statusText = { vermietet: 'vermietet', leer: 'Leerstand', eigen: 'eigengenutzt' };

  const inhalt = `
    <h2>Monatliche Kaltmieten je Einheit</h2>
    <table>
      <tr><th>Objekt</th><th>Einheit</th><th class="num">Fläche</th><th>Mieter</th><th>Status</th><th class="num">Kaltmiete mtl.</th><th class="num">NK-Vorausz.</th><th>Quelle</th></tr>
      ${zeilen
        .map(
          (z) =>
            `<tr><td>${esc(z.objekt)}</td><td>${esc(z.einheit)}</td><td class="num">${z.flaeche ? m2(z.flaeche) : '–'}</td>` +
            `<td>${esc(z.mieter || (z.status === 'vermietet' ? '[Angabe fehlt]' : '–'))}</td><td>${esc(statusText[z.status] ?? z.status)}</td>` +
            `<td class="num">${z.status === 'vermietet' ? eur(z.kaltmiete) : '–'}</td><td class="num">${z.status === 'vermietet' && z.nk ? eur(z.nk) : '–'}</td>` +
            `<td>${z.quelle === 'hausverwaltung' ? 'Hausverwaltung' : 'Akte'}</td></tr>`
        )
        .join('')}
      <tr class="summe"><td colspan="5">Summe Kaltmiete mtl. (${vermietet.length} vermietete Einheit(en)${leer ? `, ${leer} Leerstand` : ''}${eigen ? `, ${eigen} eigengenutzt` : ''})</td><td class="num">${eur(summe)}</td><td class="num">${summeNk ? eur(summeNk) : '–'}</td><td></td></tr>
      <tr class="summe"><td colspan="5">Summe Kaltmiete p. a.</td><td class="num">${eur(Math.round(summe * 12 * 100) / 100)}</td><td></td><td></td></tr>
    </table>
    <p class="hinweis">${esc(FUSSNOTE.mieteinnahmen)} Leerstände und eigengenutzte Einheiten zählen nicht in die Summe; Werte aus der Hausverwaltung sind die dort hinterlegten Soll-Kaltmieten.</p>`;

  return {
    inhalt,
    rueckfragen,
    werte: {
      zeilen,
      objekte,
      summeMtl: summe,
      summeNkMtl: summeNk,
      vermietet: vermietet.length,
      leer,
      eigen
    }
  };
}

/**
 * Handelsregisterauszug — bestätigter OpenRegister-Detailsatz der Firma
 * (case.firmaRegister aus dem Firmen-Check, Shape s. pages/api/firmen/openregister).
 * Kein Abruf hier (Credits, I/O): die Route reicht den gespeicherten Satz herein.
 */
function genHandelsregister(full, params = {}) {
  const firma = params.firma ?? full?.firmaRegister ?? null;
  const rueckfragen = [];
  const hatFirma = Boolean(firma && firma.gefunden !== false && (firma.name || firma.hrNummer));
  if (!hatFirma) {
    rueckfragen.push(
      'Firma noch nicht über den Firmen-Check (OpenRegister) zugeordnet — im Vorgang die Firma des Antragstellers auswählen/bestätigen, dann den Registerauszug erneut erzeugen. Alternativ amtlichen Auszug (handelsregister.de) beifügen.'
    );

    return {
      inhalt:
        '<h2>Registerauskunft</h2><p>[Angabe fehlt] — keine bestätigte Firmenzuordnung im Vorgang.</p>',
      rueckfragen,
      werte: { firma: null }
    };
  }
  const zeile = (k, v) =>
    `<tr><th>${esc(k)}</th><td>${esc(v && String(v).trim() ? v : '[Angabe fehlt]')}</td></tr>`;
  const vertreter = Array.isArray(firma.vertreter) ? firma.vertreter : [];
  if (!firma.registerGericht && !firma.hrNummer)
    rueckfragen.push('Registergericht/HR-Nummer im Datensatz nicht enthalten.');
  const inhalt = `
    <h2>Registerauskunft (OpenRegister-Datensatz)</h2>
    <table>
      ${zeile('Firma', firma.name)}
      ${zeile('Rechtsform', firma.rechtsform)}
      ${zeile('Registernummer', firma.hrNummer)}
      ${zeile('Registergericht', firma.registerGericht)}
      ${zeile('Status', firma.status ?? (firma.aktiv === false ? 'nicht aktiv' : firma.aktiv ? 'aktiv' : ''))}
      ${zeile('Sitz / Anschrift', [firma.strasse, firma.plzOrt ?? firma.sitz].filter(Boolean).join(', '))}
      ${zeile('Unternehmensgegenstand', firma.gegenstand)}
      ${zeile('Kapital', firma.kapital)}
      ${zeile('Gründung', firma.gruendung)}
    </table>
    ${
      vertreter.length
        ? `<h2>Vertretungsberechtigte</h2><table><tr><th>Name</th><th>Rolle</th></tr>${vertreter
            .map((v) => `<tr><td>${esc(v?.name ?? '')}</td><td>${esc(v?.rolle ?? '')}</td></tr>`)
            .join('')}</table>`
        : '<p class="hinweis">Keine Vertretungsberechtigten im Datensatz.</p>'
    }
    <p class="hinweis">Quelle: ${esc(firma.quelle ?? 'OpenRegister')} (Handelsregister-Spiegel), bestätigt im Firmen-Check. Banken, die einen amtlichen Auszug verlangen, erhalten zusätzlich den Auszug des Registergerichts.</p>`;

  return {
    inhalt,
    rueckfragen,
    werte: {
      firma: {
        name: firma.name,
        hrNummer: firma.hrNummer,
        registerGericht: firma.registerGericht,
        rechtsform: firma.rechtsform
      }
    }
  };
}

/** Standardfragen an den Kunden (Chat/EasyConnect) — offen, bis params.antworten sie füllt. */
export const BUSINESSPLAN_FRAGEN = [
  {
    key: 'geschaeftsmodell',
    frage: 'Was genau bietet das Unternehmen an (Produkte/Leistungen) und wer sind die Kunden?'
  },
  {
    key: 'markt',
    frage:
      'Wie groß ist der Markt, wer sind die wichtigsten Wettbewerber und was unterscheidet Sie?'
  },
  {
    key: 'team',
    frage: 'Wer führt das Unternehmen, welche Qualifikationen und wie viele Mitarbeiter?'
  },
  {
    key: 'umsatzPlan',
    frage:
      'Geplante Umsätze der nächsten drei Jahre (je Jahr) und die wichtigsten Annahmen dahinter?'
  },
  {
    key: 'kostenPlan',
    frage: 'Wesentliche Kosten (Personal, Miete, Material, Marketing) je Jahr?'
  },
  {
    key: 'investition',
    frage: 'Welche Investitionen stehen an und wie werden sie finanziert (Eigen-/Fremdmittel)?'
  },
  { key: 'risiken', frage: 'Welche Risiken sehen Sie und wie begegnen Sie ihnen?' }
];

/**
 * Businessplan-Gerüst: deterministisch aus Akte (Antragsteller, Firma, Vorhaben)
 * plus Kundenantworten (params.antworten[key]); jede unbeantwortete Frage
 * bleibt als Rückfrage — Bibi erfindet keine Umsätze.
 */
function genBusinessplan(full, params = {}) {
  const firma = params.firma ?? full?.firmaRegister ?? null;
  const antworten =
    params.antworten && typeof params.antworten === 'object' ? params.antworten : {};
  const rueckfragen = [];
  const at =
    (full?.antragsteller ?? []).find((a) =>
      /selbst|freiberuf/i.test(String(a?.beschaeftigungsart ?? ''))
    ) ?? (full?.antragsteller ?? [])[0];
  const objekt = objektVon(full);
  const eigen = zahl(full?.bankguthaben);
  const kaufpreis = zahl(objekt?.kaufpreis) || zahl(objekt?.marktwert);
  const antwort = (key) => {
    const t = String(antworten[key] ?? '').trim();
    if (t) return `<p>${esc(t)}</p>`;
    const f = BUSINESSPLAN_FRAGEN.find((x) => x.key === key);
    if (f) rueckfragen.push(`${f.frage} (Frage an den Kunden)`);

    return '<p>[Angabe fehlt — Rückfrage an den Kunden]</p>';
  };
  const zeile = (k, v) =>
    `<tr><th>${esc(k)}</th><td>${esc(v && String(v).trim() ? v : '[Angabe fehlt]')}</td></tr>`;
  const inhalt = `
    <h2>1. Unternehmen</h2>
    <table>
      ${zeile('Firma', firma?.name ?? at?.firma)}
      ${zeile('Rechtsform', firma?.rechtsform ?? at?.rechtsform)}
      ${zeile('Registernummer / Gericht', [firma?.hrNummer, firma?.registerGericht].filter(Boolean).join(' · '))}
      ${zeile('Branche / Tätigkeit', at?.branche ?? at?.beruf)}
      ${zeile('Selbständig seit', at?.selbststaendigSeit)}
      ${zeile('Inhaber / Antragsteller', at ? `${at.vorname ?? ''} ${at.nachname ?? ''}`.trim() : '')}
      ${zeile('Beziehung zur Geschäftstätigkeit', at?.beziehungGeschaeftstaetigkeit)}
    </table>
    <h2>2. Geschäftsmodell und Kunden</h2>${antwort('geschaeftsmodell')}
    <h2>3. Markt und Wettbewerb</h2>${antwort('markt')}
    <h2>4. Team und Organisation</h2>${antwort('team')}
    <h2>5. Finanzielle Ausgangslage (laut Akte)</h2>
    <table>
      ${zeile('Nettoeinkommen mtl. (Akte)', at?.nettoeinkommen ? eur(zahl(at.nettoeinkommen)) : '')}
      ${zeile('Zu versteuerndes Einkommen (Steuerbescheid)', at?.zvE ? `${eur(zahl(at.zvE))}${at.zvEJahr ? ` (${at.zvEJahr})` : ''}` : '')}
      ${zeile('Eigenkapital (Bank-/Sparguthaben)', eigen ? eur(eigen) : '')}
    </table>
    <h2>6. Planung</h2>
    <h3>Umsatzplanung</h3>${antwort('umsatzPlan')}
    <h3>Kostenplanung</h3>${antwort('kostenPlan')}
    <h3>Investitionen und Finanzierung</h3>${antwort('investition')}
    ${
      kaufpreis
        ? `<p>Finanzierungsvorhaben laut Akte: ${esc(String(full?.zweck ?? ''))} ${esc(adresseVon(objekt))}, Kaufpreis/Herstellungskosten ${eur(kaufpreis)}${eigen ? `, Eigenkapital ${eur(eigen)}` : ''}.</p>`
        : ''
    }
    <h2>7. Risiken</h2>${antwort('risiken')}
    <p class="hinweis">Gerüst aus Akte und Registerdaten; Planzahlen stammen ausschließlich aus den Antworten des Kunden (Chat) und sind vor Einreichung mit BWA/Jahresabschluss plausibilisiert zu belegen.</p>`;

  return {
    inhalt,
    rueckfragen,
    werte: {
      firma: firma?.name ?? at?.firma ?? '',
      beantwortet: Object.keys(antworten).filter((k) => String(antworten[k] ?? '').trim())
    }
  };
}

/**
 * Energiesparplan — Ergebnis + Maßnahmenplan aus dem Energieausweis-Vorgang des
 * Objekts (params.energieausweis, geladen von der Route). Zahlen kommen 1:1 aus
 * dem Rechenkern (lib/energieausweis/sparplan); hier wird nur aufbereitet.
 */
function genEnergiesparplan(full, params = {}) {
  const ea = params.energieausweis ?? null;
  const rueckfragen = [];
  const objekt = objektVon(full);
  if (
    !ea ||
    !ea.sparplan ||
    !Array.isArray(ea.sparplan.massnahmen) ||
    ea.sparplan.massnahmen.length === 0
  ) {
    rueckfragen.push(
      `${adresseVon(objekt) || 'Objekt'}: Kein berechneter Energieausweis-Vorgang gefunden — im Energieausweis-Modul Verbrauchs- (36 Monate Abrechnungen) oder Bedarfsausweis (Gebäudedaten) anlegen und rechnen, dann den Energiesparplan erneut erzeugen.`
    );

    return {
      inhalt:
        '<h2>Energiesparplan</h2><p>[Angabe fehlt] — noch kein Energieausweis-Ergebnis zum Objekt.</p>',
      rueckfragen,
      werte: { energieausweisId: null }
    };
  }
  const erg = ea.ergebnis ?? {};
  const sp = ea.sparplan;
  const kwh = (n) =>
    Number.isFinite(Number(n)) ? `${Math.round(Number(n)).toLocaleString('de-DE')} kWh/a` : '–';
  const kwhQm = (n) => (Number.isFinite(Number(n)) ? `${Math.round(Number(n))} kWh/(m²·a)` : '–');
  const jahre = (n) =>
    Number.isFinite(Number(n)) && Number(n) > 0
      ? `${Number(n).toLocaleString('de-DE', { maximumFractionDigits: 1 })} J.`
      : '–';
  const inhalt = `
    <h2>Energetischer Ist-Zustand (${esc(ea.ausweisart === 'bedarf' ? 'Bedarfsausweis' : 'Verbrauchsausweis')}${ea.entwurf === false ? '' : ', Entwurf'})</h2>
    <table>
      <tr><th>Endenergie</th><td>${kwhQm(erg.endenergie)}</td><th>Primärenergie</th><td>${kwhQm(erg.primaerenergie)}</td></tr>
      <tr><th>Effizienzklasse</th><td>${esc(erg.effizienzklasse || '–')}</td><th>CO₂</th><td>${Number.isFinite(Number(erg.co2ProQm)) ? `${Number(erg.co2ProQm).toLocaleString('de-DE', { maximumFractionDigits: 1 })} kg/(m²·a)` : '–'}</td></tr>
      <tr><th>Wohnfläche</th><td>${ea.wohnflaeche ? m2(zahl(ea.wohnflaeche)) : '–'}</td><th>Zielklasse nach Umsetzung</th><td>${esc(sp.zielEffizienzklasse || '–')}</td></tr>
    </table>
    <h2>Modernisierungsempfehlungen (§ 85 GEG) mit BEG-Förderung</h2>
    <table>
      <tr><th>Nr.</th><th>Bauteil / Maßnahme</th><th class="num">Investition</th><th class="num">Förderung</th><th class="num">Eigenanteil</th><th class="num">Einsparung €/a</th><th class="num">Amortisation</th><th>Empfehlung</th></tr>
      ${sp.massnahmen
        .map(
          (m) =>
            `<tr><td>${esc(m.nr ?? '')}</td><td><strong>${esc(m.bauteil ?? '')}</strong><br>${esc(m.beschreibung ?? '')}${m.hinweis ? `<br><em>${esc(m.hinweis)}</em>` : ''}</td>` +
            `<td class="num">${eur(zahl(m.investition))}</td><td class="num">${Number.isFinite(Number(m.foerderungProzent)) ? `${Number(m.foerderungProzent)} %` : '–'}<br>${eur(zahl(m.foerderungBetrag))}</td>` +
            `<td class="num">${eur(zahl(m.eigenanteil))}</td><td class="num">${eur(zahl(m.einsparungEuroJahr))}<br>${kwh(m.einsparungKwhJahr)}</td><td class="num">${jahre(m.amortisationJahre)}</td>` +
            `<td>${m.empfohlen ? '✓ empfohlen' : '–'}${m.kategorie ? `<br>${esc(String(m.kategorie).replace(/_/g, ' '))}` : ''}</td></tr>`
        )
        .join('')}
      <tr class="summe"><td colspan="2">Gesamt</td><td class="num">${eur(zahl(sp.investitionGesamt))}</td><td class="num">${eur(zahl(sp.foerderungGesamt))}</td><td class="num">${eur(Math.max(0, zahl(sp.investitionGesamt) - zahl(sp.foerderungGesamt)))}</td><td class="num">${eur(zahl(sp.einsparungEuroJahr))}<br>${kwh(sp.einsparungKwhJahr)}</td><td class="num">${jahre(sp.amortisationJahre)}</td><td></td></tr>
    </table>
    ${sp.zusammenfassung ? `<p>${esc(sp.zusammenfassung)}</p>` : ''}
    ${Array.isArray(sp.hinweise) && sp.hinweise.length ? `<ul>${sp.hinweise.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>` : ''}
    <p class="hinweis">Ziel-U-Werte und Fördersätze nach BEG Einzelmaßnahmen (Richtlinie vom 17.07.2026); Kosten- und Einsparspannen sind Marktannahmen, keine Angebote. Förderanträge vor Auftragsvergabe; iSFP-Bonus nur mit individuellem Sanierungsfahrplan.</p>`;

  return {
    inhalt,
    rueckfragen,
    werte: {
      energieausweisId: String(ea._id ?? ''),
      effizienzklasse: erg.effizienzklasse ?? '',
      zielEffizienzklasse: sp.zielEffizienzklasse ?? '',
      investitionGesamt: zahl(sp.investitionGesamt),
      foerderungGesamt: zahl(sp.foerderungGesamt),
      einsparungEuroJahr: zahl(sp.einsparungEuroJahr),
      massnahmen: sp.massnahmen.length
    }
  };
}

function genEigenkapital(full) {
  const konten = full?.konten ?? [];
  const bauspar = full?.bausparvertraege ?? [];
  const rueckfragen = [];
  const positionen = [];

  for (const k of konten) {
    const guthaben = zahl(k.guthaben ?? k.saldo);
    if (guthaben > 0) {
      positionen.push({
        position: `Konto ${String(k.bank ?? k.institut ?? k.name ?? '')}`.trim(),
        betrag: guthaben
      });
    }
  }
  for (const b of bauspar) {
    const guthaben = zahl(b.sparguthaben ?? b.guthaben);
    if (guthaben > 0) {
      positionen.push({
        position: `Bausparvertrag ${String(b.bausparkasse ?? b.anbieter ?? '')}`.trim(),
        betrag: guthaben
      });
    }
  }

  const depot = zahl(full?.depotVermoegen ?? full?.workflowState?.depotVermoegen);
  if (depot > 0) positionen.push({ position: 'Depotvermögen (laut Akte)', betrag: depot });

  const bankguthabenFeld = zahl(full?.bankguthaben);
  if (bankguthabenFeld > 0 && konten.length === 0) {
    positionen.push({ position: 'Bankguthaben (laut Akte, Summenfeld)', betrag: bankguthabenFeld });
  }

  if (positionen.length === 0) {
    rueckfragen.push('Keine Vermögenswerte in der Akte erfasst — Konten/Bauspar/Depot ergänzen.');
  }
  positionen.forEach((p) => {
    if (!p.position.replace(/Konto|Bausparvertrag/g, '').trim()) {
      rueckfragen.push(`${p.position}: Institut fehlt.`);
    }
  });

  const summe = Math.round(positionen.reduce((s, p) => s + p.betrag, 0) * 100) / 100;
  const inhalt = `
    <h2>Eigenkapital / Vermögenswerte</h2>
    <table>
      <tr><th>Position</th><th class="num">Betrag</th></tr>
      ${positionen.map((p) => `<tr><td>${esc(p.position)}</td><td class="num">${eur(p.betrag)}</td></tr>`).join('')}
      <tr class="summe"><td>Summe</td><td class="num">${eur(summe)}</td></tr>
    </table>
    <p class="hinweis">${esc(FUSSNOTE.eigenkapital)}</p>`;

  return { inhalt, rueckfragen, werte: { positionen, summe } };
}

/* ── Hauptfunktion ────────────────────────────────────────────────────────── */

/**
 * Erzeugt einen Dokument-ENTWURF (HTML) für die Akte.
 *
 * @param {string} generatorKey  einer aus GENERATOR_KEYS
 * @param {object} full          Voll-Aggregat des Vorgangs (caseVoll.server.js)
 * @param {object} params        { raeume, norm, kostenPositionen, angaben }
 * @param {{kiProsa?:Function, jetzt?:Date, titel?:string,
 *          gegenzeichnungRolle?:string|null}} [opts]
 *        `titel`/`gegenzeichnungRolle` überschreiben den Katalog — nötig, weil
 *        zwei Bedarfszeilen denselben Generator nutzen (Baubeschreibung mit
 *        Architekten-Gegenzeichnung vs. Modernisierungsbeschreibung des Kunden).
 */
export async function erzeugeDokument(generatorKey, full, params = {}, opts = {}) {
  const meta = generatorMeta(generatorKey);
  if (!meta) throw new Error(`Unbekannter Generator: ${generatorKey}`);

  const jetzt = opts.jetzt ?? new Date();
  const erstelltAm = jetzt.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
  const objekt = objektVon(full);
  const titel = String(opts.titel ?? '').trim() || meta.label;
  const gegenzeichnungRolle =
    opts.gegenzeichnungRolle === undefined
      ? (meta.gegenzeichnungRolle ?? '')
      : String(opts.gegenzeichnungRolle ?? '');

  let inhalt = '';
  let rueckfragen = [];
  let werte = {};
  let kiGenutzt = false;
  let untertitel;

  switch (generatorKey) {
    case 'wohnflaechenberechnung': {
      const g = genWohnflaeche(full, params);
      inhalt = g.inhalt;
      rueckfragen = g.rueckfragen;
      werte = g.werte;
      untertitel = params.norm === 'din277' ? 'nach DIN 277' : 'nach Wohnflächenverordnung (WoFlV)';
      break;
    }
    case 'baukostenaufstellung': {
      const g = genBaukosten(full, params);
      inhalt = g.inhalt;
      rueckfragen = g.rueckfragen;
      werte = g.werte;
      break;
    }
    case 'baubeschreibung': {
      // KI nur, wenn der Katalog es erlaubt UND eine Prosa-Funktion übergeben ist.
      const g = await genBaubeschreibung(
        full,
        params,
        meta.kiProsaMoeglich ? opts.kiProsa : undefined
      );
      inhalt = g.inhalt;
      rueckfragen = g.rueckfragen;
      werte = g.werte;
      kiGenutzt = g.kiGenutzt;
      break;
    }
    case 'mieteinnahmenaufstellung': {
      const g = genMieteinnahmen(full, params);
      inhalt = g.inhalt;
      rueckfragen = g.rueckfragen;
      werte = g.werte;
      break;
    }
    case 'eigenkapitalaufstellung': {
      const g = genEigenkapital(full);
      inhalt = g.inhalt;
      rueckfragen = g.rueckfragen;
      werte = g.werte;
      break;
    }
    case 'handelsregisterauszug': {
      const g = genHandelsregister(full, params);
      inhalt = g.inhalt;
      rueckfragen = g.rueckfragen;
      werte = g.werte;
      break;
    }
    case 'businessplan': {
      const g = genBusinessplan(full, params);
      inhalt = g.inhalt;
      rueckfragen = g.rueckfragen;
      werte = g.werte;
      break;
    }
    case 'energiesparplan': {
      const g = genEnergiesparplan(full, params);
      inhalt = g.inhalt;
      rueckfragen = g.rueckfragen;
      werte = g.werte;
      untertitel = 'Modernisierungsempfehlungen nach § 85 GEG';
      break;
    }
    default:
      throw new Error(`Unbekannter Generator: ${generatorKey}`);
  }

  const html = dokumentHtml({
    titel,
    untertitel,
    kunde: kundenname(full),
    adresse: adresseVon(objekt),
    erstelltAm,
    inhalt,
    rueckfragen,
    gegenzeichnungRolle
  });

  return {
    titel,
    html,
    rueckfragen,
    deterministischeWerte: werte,
    gegenzeichnungRolle: gegenzeichnungRolle || null,
    kiProsaGenutzt: kiGenutzt
  };
}
