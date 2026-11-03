// ─────────────────────────────────────────────────────────────────────────────
// Selbstauskunft — VOLLSTÄNDIG (Pro). EINE Erzeugung für ALLE Einstiege.
//
// Auftrag Martin Petter, 01.10.2026 (verbatim):
//   „überarbeite die zu erstellende Selbstauskunft, sodass alle informationen
//    und darstellungen aus der Selbstauskunft pro in dem PDF enthalten sind,
//    incl. Grafiken und Vermögensaufstellung"
//   „das muss für alle Klassik selbstauskunftsdrücke erfolgen"
//
// ERZEUGUNGSWEG (bewusst beibehalten): Druck-HTML → im Klick-Kontext geöffnetes
// Fenster → Druckdialog „Als PDF speichern" (Popup-Blocker-Fallback: iframe).
// So arbeiteten beide Vorgänger (Pro selbstauskunftPdf.js, Klassik
// services/selbstauskunftKlassik.js); das Repo hat keinen Headless-Renderer,
// und pdf-lib (server/pdf) kann weder HTML noch SVG setzen. Die Grafiken sind
// Inline-SVG (selbstauskunftGrafiken.js + beteiligungsGrafikSvg) — sie drucken
// vektorscharf, ohne Canvas-Umweg und ohne neue Abhängigkeit, und laufen
// unverändert in Node (Assertions/Muster).
//
// RECHENSCHICHT: Hier wird NICHTS neu gerechnet. Jede Zahl stammt aus den
// Funktionen, die auch die Pro-Akte anzeigt — leseBilanzDaten/berechneBilanzVoll
// (Vermögensbilanz, Einnahmen/Ausgaben, Cashflow), objektSicht (Objekte,
// Grundschuld-Zuordnung, freie Grundschuld), sammleHaushaltsEinkommen,
// calcKindergeldHaushalt, berechneSelbststaendigenNetto, nkBerechnen,
// getNebenbeschAnrechenbar, lebensphasen (Renteneintritt),
// baueLebensphasenFall/berechneLebensphasen, unterhaltFrist,
// sozialleistungsGefuehrterCheck, energieSolarBilanz, beteiligungsStruktur.
//
// FELDPARITÄT: nur LESEN — kein Datenpfad und kein Feldname wird geändert.
//
// ⚠ RECHTSNAHE TEXTE (Erklärung, Fußzeile, Hinweise) kommen zentral aus
// texte.js — juristische Freigabe offen; das Dokument trägt den Vermerk.
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge';
import {
  analysiereDarlehen,
  bewertetVollstreckung,
  ermittleKonflikte,
  gsKapitalisiert,
  vereinigeBestandsObjekte
} from '../../proAnalyseRechnen';
import { BANKKONTO_FELDER, DEPOT_FELDER, SACHWERT_FELDER } from '../../felderAnalyse';
import { FAHRZEUG_FELDER_VOLL } from '../kfz/felderKfz';
import {
  BAUSPAR_FELDER_VOLL,
  KONTOVERPFAENDUNG_FELDER,
  LV_FELDER_VOLL,
  MIETABTRETUNG_FELDER,
  VERBRAUCHERVERTRAG_FELDER,
  VERSICHERUNG_AUSGABE_FELDER,
  ANDERE_AUSGABE_FELDER,
  verbindlichkeitFelder,
  zuteilungsreife
} from '../bilanz-vollausbau/felderBilanzVoll';
import { berechneBilanzVoll, euroF } from '../bilanz-vollausbau/bilanzRechnenVoll';
import { immoOptionen, leseBilanzDaten } from '../bilanz-vollausbau/bilanzDatenquelle';
import { objektSicht, objektSichtGesamt } from '../bilanz-vollausbau/objektSicht';
import {
  darlehenOhneObjekt,
  FINANZIERUNGSOBJEKT_GRUNDSCHULDEN,
  FINANZIERUNGSOBJEKT_ID,
  grundschuldenOhneObjekt
} from '../bilanz-vollausbau/objektSicherheiten';
import { findVerknuepfungsKonflikte } from '../bilanz-vollausbau/verknuepfungRechnen';
import { abt2Typ } from '../bilanz-vollausbau/abt2Katalog';
import { deDatum, unterhaltFrist } from '../bilanz-vollausbau/unterhaltFrist';
import { SOLAR_FINANZIERUNGSARTEN } from '../bilanz-vollausbau/energieSolarRechnen';
import {
  EG_BEZIEHER,
  EG_VARIANTEN,
  EK,
  ekPfadAt,
  getNebenbeschAnrechenbar,
  getNebenbeschMonatsbetrag,
  belastungsQuote,
  lebensphasen as renteLebensphasen,
  nkBerechnen,
  quotenAmpel,
  renteBeginnAbleiten,
  renteVereint
} from '../einkommen-kalkulatoren/einkommenRechnen';
import { sammleHaushaltsEinkommen } from '../einkommen-kalkulatoren/haushaltsEinkommen';
import {
  elterngeldListe,
  nebenbeschaeftigungenListe
} from '../einkommen-kalkulatoren/einkommenListen';
import { berechneSelbststaendigenNetto } from '../einkommen-kalkulatoren/selbststaendigenNetto';
import { NEBENBESCH_TYPEN } from '../einkommen-kalkulatoren/nebenbeschTypen';
import { SL_PFAD, slKatalogEintrag } from '../einkommen-kalkulatoren/sozialleistungenKatalog';
import {
  SL_CHECK_PFAD,
  slAntworten,
  slErgebnisGruppen,
  slStand,
  sozialleistungsGefuehrterCheck
} from '../einkommen-kalkulatoren/sozialleistungenGefuehrt';
import { akteFakten } from '../einkommen-kalkulatoren/sozialleistungenAkte';
import {
  calcKindergeldHaushalt,
  haushalteListe,
  kinderVoll
} from '../haushalte-beteiligte/haushaltsModell';
import {
  anschlussAusLebensphasen,
  anschlussLabel,
  baueLebensphasenFall,
  gewaehlteLebensphasenLogik,
  lebensphasenRegelGewaehlt
} from '../lebensphasen/lebensphasenQuelle';
import { lebensphasenLogikenLaden } from '../lebensphasen/lebensphasenDienst';
import {
  ANSCHLUSS_ERKLAERUNG,
  ANSCHLUSS_QUOTE_LABEL,
  KDQ_BASIS_TEXT,
  LEBENSPHASEN_DISCLAIMER,
  berechneLebensphasen
} from '../lebensphasen/lebensphasenRechnen';
import {
  KH24_ABSENDER,
  atSpalte,
  bankBlock,
  finanzierungsObjektBlock,
  haushaltBlock,
  hatAt,
  atName as klassikAtName,
  vorhabenBlock
} from '@/services/selbstauskunftKlassik';
import { SA_DISCLAIMER } from '../haushalte-beteiligte/texte';
import {
  ANALYSE_CSS,
  firmenHtml,
  rangUebersichtHtml,
  szeAuswertungHtml
} from './selbstauskunftAnalysen';
import {
  briefbogenCss,
  briefbogenFuss,
  briefbogenKopf,
  briefbogenSeite
} from '../../druck/briefbogenHtml';
import {
  bilanzBalkenSvg,
  lebensphasenSvg,
  quotenBalkenSvg,
  rangfolgeSvg
} from './selbstauskunftGrafiken';
import {
  SELBSTAUSKUNFT_ANALYSE_HINWEIS,
  SELBSTAUSKUNFT_ERKLAERUNG,
  SELBSTAUSKUNFT_FOOTER,
  SELBSTAUSKUNFT_FREIGABE_HINWEIS
} from './texte';

const P = 'proAnalyse';
const EP2_BESTAND = 'households.0.financialSituation.existingImmobilienCapture.existingImmobilien';

/* ═══════════════════════════════════════════════════════════════════════════
   Formatierung
   ═══════════════════════════════════════════════════════════════════════════ */

export function eh(v) {
  return String(v === null || v === undefined || v === '' ? '–' : v).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
}
const leer = (v) => v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
const zahl = (v) => Number(v) || 0;
const eurOpt = (v) => (leer(v) || !Number(v) ? '–' : euroF(v));
const pz = (v, stellen = 1) =>
  v === null || v === undefined || v === '' || !Number.isFinite(Number(v))
    ? '–'
    : `${Number(v).toLocaleString('de-DE', { maximumFractionDigits: stellen })} %`;
export function datumDe(iso) {
  const s = String(iso ?? '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return leer(iso) ? '' : String(iso);
  const [j, m, t] = s.split('-');
  return `${t}.${m}.${j}`;
}
const jaNein = (v) => {
  if (leer(v)) return '';
  const w = String(v).toLowerCase();
  if (v === true || w === 'true' || w === 'ja' || w === '1') return 'ja';
  if (v === false || w === 'false' || w === 'nein' || w === '0') return 'nein';
  return String(v);
};
const liste = (v) => (Array.isArray(v) ? v : []);

/** Herkunfts-/Belegvermerk als Plakette. */
const plakette = (text, art = 'neutral') => `<span class="pl pl-${art}">${eh(text)}</span>`;
// Herkunftsvermerke (Klassik-Erfassung / Pro-Analyse / Pro-Register) werden NICHT
// gedruckt — Martin 01.10.2026: „herkunft in der selbstauskunft weg“. Die Bank
// interessiert der Wert, nicht der Erfassungsweg. Belegvermerke (belegt / nicht
// belegt) bleiben.
// eslint-disable-next-line no-unused-vars
const herkunftPl = (pos) => '';
const belegPl = (belegt, ja = 'belegt', nein = 'nicht belegt') =>
  belegt === true
    ? plakette(ja, 'ja')
    : belegt === false
      ? plakette(nein, 'nein')
      : plakette('Beleg offen', 'neutral');

/* ═══════════════════════════════════════════════════════════════════════════
   Generische Feldkatalog-Darstellung (dieselben Kataloge wie die Erfassung)
   ═══════════════════════════════════════════════════════════════════════════ */

function optionLabel(optionen, wert) {
  const o = liste(optionen).find((x) =>
    x && typeof x === 'object' ? String(x.wert) === String(wert) : String(x) === String(wert)
  );
  if (!o) return null;
  return typeof o === 'object' ? (o.label ?? String(o.wert)) : String(o);
}

/** Wert eines Katalogfelds als Text ('' = leer, wird nicht gedruckt). */
export function feldText(feld, wertRoh) {
  const wert = typeof feld?.lies === 'function' ? feld.lies(wertRoh) : wertRoh;
  if (leer(wert)) return '';
  if (typeof wert === 'object' && !Array.isArray(wert)) return '';
  if (Array.isArray(wert)) return wert.filter((x) => !leer(x) && typeof x !== 'object').join(', ');
  const typ = feld?.typ;
  if (typ === 'betrag') return Number.isFinite(Number(wert)) ? euroF(wert) : String(wert);
  if (typ === 'datum') return datumDe(wert);
  if (typ === 'bool' || typ === 'checkbox' || typ === 'schalter') return jaNein(wert);
  if (typ === 'prozent') return pz(wert, 2);
  const label = optionLabel(feld?.optionen, wert);
  if (label !== null) return label;
  if (typeof wert === 'boolean') return jaNein(wert);
  return String(wert);
}

/** [[Label, Text]] aller gefüllten Katalogfelder einer Position. */
export function feldPaare(position, felder) {
  const f = typeof felder === 'function' ? felder(position) : felder;
  return liste(f)
    .filter((x) => x && x.pfad && x.label)
    .map((x) => [x.label, feldText(x, liesPfad(position, x.pfad))])
    .filter(([, t]) => t !== '');
}

const kvRaster = (paare) =>
  paare.length
    ? `<dl class="raster">${paare
        .map(
          ([l, w]) =>
            `<div><dt>${eh(l)}</dt><dd>${typeof w === 'object' && w?.html ? w.html : eh(w)}</dd></div>`
        )
        .join('')}</dl>`
    : '';

/** Positionen als Karten (Kopfzeile + alle gefüllten Felder). */
function positionsKarten(positionen, felder, kopf) {
  return liste(positionen)
    .map((p, i) => {
      const k = kopf ? kopf(p, i) : `Position ${i + 1}`;
      return `<div class="karte"><div class="karte-kopf">${k}</div>${kvRaster(feldPaare(p, felder))}</div>`;
    })
    .join('');
}

const tabelle = (kopf, zeilen, klasse = '') =>
  zeilen.length
    ? `<table class="t ${klasse}"><thead><tr>${kopf
        .map((h) =>
          Array.isArray(h) ? `<th class="${h[1]}">${eh(h[0])}</th>` : `<th>${eh(h)}</th>`
        )
        .join('')}</tr></thead><tbody>${zeilen.join('')}</tbody></table>`
    : '';
const td = (v, klasse = '') => `<td${klasse ? ` class="${klasse}"` : ''}>${v}</td>`;
const tdn = (v) => td(v, 'n');
const leerHinweis = (text = 'Keine Angaben erfasst.') => `<p class="leer">${eh(text)}</p>`;
const h3 = (t, zusatz = '') => `<h3>${eh(t)}${zusatz ? ` ${zusatz}` : ''}</h3>`;
const hinweis = (t) => `<div class="hinweis">${t}</div>`;

/** Menschenlesbarer Schlüssel (camelCase → Wörter) für Pro-Zusatzfelder ohne Katalog. */
const SCHLUESSEL_LABEL = {
  titel: 'Titel',
  dr: 'Dr.',
  prof: 'Prof.',
  art: 'Art',
  voranschrift: 'Voranschrift',
  strasse: 'Straße',
  hausnummer: 'Hausnummer',
  plz: 'PLZ',
  ort: 'Ort',
  selbstaendig: 'Selbständig',
  rechtsform: 'Rechtsform',
  seit: 'seit',
  hrNummer: 'HR-Nummer',
  amtsgericht: 'Amtsgericht',
  beteiligungAtProzent: 'Beteiligung des AT (%)',
  geschaeftsfuehrer: 'Geschäftsführer',
  firma: 'Firma',
  name: 'Name',
  handelsregister: 'Handelsregister',
  ustId: 'USt-IdNr.',
  vertreterName: 'Gesetzl. Vertreter / GF',
  kontaktWeitere: 'Weitere Kontakte',
  aufenthalt: 'Aufenthalt',
  von: 'von',
  bis: 'bis'
};
const menschlich = (k) =>
  SCHLUESSEL_LABEL[k] ??
  String(k)
    .replace(/([a-zäöü])([A-Z])/g, '$1 $2')
    .replace(/^./, (c) => c.toUpperCase());

/** Flache [[Label, Text]] eines beliebigen Objekts (Arrays von Objekten separat). */
function flach(obj, praefix = [], aus = [], tabellen = [], ausschluss = []) {
  if (!obj || typeof obj !== 'object') return { paare: aus, tabellen };
  Object.entries(obj).forEach(([k, v]) => {
    const pfad = [...praefix, k];
    const schl = pfad.join('.');
    if (ausschluss.some((a) => schl === a || schl.startsWith(`${a}.`))) return;
    if (['id', 'ts', '_id', 'herkunft', 'voll'].includes(k)) return;
    if (Array.isArray(v)) {
      const objekte = v.filter((x) => x && typeof x === 'object');
      if (objekte.length)
        tabellen.push({ titel: pfad.map(menschlich).join(' › '), zeilen: objekte });
      else if (v.length) aus.push([pfad.map(menschlich).join(' › '), v.join(', ')]);
      return;
    }
    if (v && typeof v === 'object') {
      flach(v, pfad, aus, tabellen, ausschluss);
      return;
    }
    if (leer(v) || v === false) return;
    aus.push([pfad.map(menschlich).join(' › '), v === true ? 'ja' : String(v)]);
  });
  return { paare: aus, tabellen };
}

/** Tabelle für Objektlisten ohne Katalog: Spalten = alle einfachen Felder. */
function objektTabelle(zeilen) {
  const schluessel = [
    ...new Set(
      zeilen.flatMap((z) =>
        Object.entries(z)
          .filter(
            ([k, v]) => !['id', 'ts', '_id'].includes(k) && (v === null || typeof v !== 'object')
          )
          .map(([k]) => k)
      )
    )
  ];
  if (!schluessel.length) return '';
  return tabelle(
    schluessel.map(menschlich),
    zeilen.map(
      (z) =>
        `<tr>${schluessel
          .map((k) => td(eh(typeof z[k] === 'boolean' ? jaNein(z[k]) : z[k])))
          .join('')}</tr>`
    ),
    'klein'
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Abschnitte
   ═══════════════════════════════════════════════════════════════════════════ */

/** 1 · Antragsteller je Haushalt — Klassik-Spalten + Pro-Zusatzangaben. */
function abschnittAntragsteller(daten) {
  const hhListe = haushalteListe(daten);
  const anzahl = Math.max(1, hhListe.length);
  const teile = [];
  for (let h = 0; h < anzahl; h += 1) {
    const b1 = `households.${h}.applicants.firstApplicant`;
    const b2 = `households.${h}.applicants.secondApplicant`;
    const titel = [klassikAtName(daten, b1), hatAt(daten, b2) ? klassikAtName(daten, b2) : '']
      .filter(Boolean)
      .join(' und ');
    const proZusatz = [1, 2]
      .map((slot) => {
        const pfad =
          h === 0 ? `${P}.antragsteller.at${slot}` : `${P}.antragsteller.hh${h}.at${slot}`;
        const roh = liesPfad(daten, pfad);
        if (!roh || typeof roh !== 'object') return '';
        const { paare, tabellen } = flach(roh, [], [], [], ['selbstaendig.bilanzNetto']);
        if (!paare.length && !tabellen.length) return '';
        return `<div class="at">${h3(`Pro-Zusatzangaben Antragsteller ${slot}`)}${kvRaster(paare)}${tabellen
          .map((t) => `<h4>${eh(t.titel)}</h4>${objektTabelle(t.zeilen)}`)
          .join('')}</div>`;
      })
      .filter(Boolean)
      .join('');
    teile.push(`<div class="hh">
      ${anzahl > 1 ? `<h3 class="hh-titel">Haushalt ${h + 1}${titel ? `: ${eh(titel)}` : ''}</h3>` : ''}
      <div class="spalten">${atSpalte(daten, b1, 'Antragsteller 1')}${atSpalte(daten, b2, 'Antragsteller 2')}</div>
      ${proZusatz ? `<div class="spalten">${proZusatz}</div>` : ''}
    </div>`);
  }
  return teile.join('');
}

/** 2 · Haushalt, Kinder, Kindergeld, Elterngeld. */
function abschnittHaushaltKinder(daten, roh, kg) {
  const kinder = kinderVoll(daten);
  const zusatz = liste(liesPfad(daten, `${EK}.kinderZusatz`));
  const unterhalt = liste(roh.vereint?.unterhaltsverpflichtungen);
  const kinderZeilen = kinder.map((k, i) => {
    const z = zusatz[i] ?? {};
    const name = [z.vorname, z.nachname].filter(Boolean).join(' ') || k.name;
    const verpflichtung =
      (!leer(z?.kindId)
        ? unterhalt.find((u) => String(u?.kindId ?? '') === String(z.kindId))
        : null) ?? null;
    const ulabel = verpflichtung
      ? `${euroF(verpflichtung.betrag)} (${eh(verpflichtung.empfaenger || 'Unterhalt')})`
      : zahl(k?.maintenance) > 0
        ? `${euroF(k.maintenance)} (Klassik)`
        : '–';
    return `<tr>${td(eh(name))}${td(eh(z.vorname || ''))}${td(eh(z.nachname || ''))}${td(
      eh(datumDe(k.geb))
    )}${td(k.wohnhaft === false ? 'nein' : 'ja')}${td(k.kindergeld ? 'ja' : 'nein')}${td(
      k.erwartet ? `erwartet${k.termin ? ` (${eh(datumDe(k.termin))})` : ''}` : '–'
    )}${td(ulabel)}</tr>`;
  });

  const kgZeilen = liste(kg.detail).map(
    (d) =>
      `<tr>${td(`${d.rang}. Kind`)}${td(eh(d.name))}${td(eh(d.typ))}${tdn(euroF(d.betrag))}${td(
        eh(d.hinweis || '')
      )}</tr>`
  );
  const eg = elterngeldListe(daten);
  const egZeilen = eg.map(
    (e) =>
      `<tr>${td(eh(e.bezieherName || optionLabel(EG_BEZIEHER, e.bezieher) || e.bezieher))}${td(
        eh(optionLabel(EG_VARIANTEN, e.variante) || e.variante)
      )}${tdn(eurOpt(e.netto))}${tdn(eurOpt(e.betrag))}${td(eh(e.monate))}${td(
        eh([datumDe(e.bezugVon), datumDe(e.bezugBis)].filter(Boolean).join(' – '))
      )}${td(e.bankAnerkannt ? plakette('bankanerkannt', 'ja') : plakette('nicht anerkannt', 'nein'))}${td(
        e.rueckkehrGeplant
          ? `ja${e.rueckkehrDatum ? ` (${eh(datumDe(e.rueckkehrDatum))})` : ''}`
          : 'nein'
      )}</tr>`
  );

  return (
    haushaltBlock(daten) +
    h3('Kinder (Stammdaten + Pro-Zusatz)') +
    (kinderZeilen.length
      ? tabelle(
          [
            'Name',
            'Vorname',
            'Nachname',
            'Geburtsdatum',
            'im Haushalt',
            'Kindergeld',
            'Status',
            'Unterhalt'
          ],
          kinderZeilen
        )
      : leerHinweis('Keine Kinder erfasst.')) +
    h3('Kindergeld / Familienleistungen') +
    (kgZeilen.length
      ? tabelle(['Rang', 'Kind', 'Art', ['Betrag / Monat', 'n'], 'Hinweis'], kgZeilen) +
        `<p class="summe">Angesetzt: <strong>${euroF(kg.total)}</strong>${
          kg.inBezuegenEnthalten
            ? ` (rechnerisch ${euroF(kg.bruttoTotal)} — als Familienzuschlag bereits in den Bezügen enthalten)`
            : ''
        }</p>`
      : leerHinweis('Kein Kind mit Kindergeld-Kennzeichen im Haushalt.')) +
    h3('Elterngeld') +
    (egZeilen.length
      ? tabelle(
          [
            'Bezieher',
            'Variante',
            ['Netto Basis', 'n'],
            ['Elterngeld / Monat', 'n'],
            'Monate',
            'Bezug',
            'Bank',
            'Rückkehr'
          ],
          egZeilen
        )
      : leerHinweis('Kein Elterngeld erfasst.'))
  );
}

/** 3 · Sozialleistungen — erfasste + Ergebnis des geführten Checks. */
function abschnittSozialleistungen(daten) {
  const erfasst = liste(liesPfad(daten, SL_PFAD));
  const akte = akteFakten(daten, erfasst);
  const stand = slStand(liesPfad(daten, SL_CHECK_PFAD));
  const antworten = slAntworten(akte, stand.antworten);
  const ergebnis = sozialleistungsGefuehrterCheck(akte, antworten.werte);
  const erfasstZeilen = erfasst.map((e) => {
    const k = slKatalogEintrag(e?.typ);
    return `<tr>${td(eh(k?.name ?? e?.typ))}${tdn(eurOpt(e?.betragMonat))}${td(eh(e?.empfaenger))}${td(
      e?.imNettoEnthalten ? 'ja' : 'nein'
    )}${td(eh(k?.bankUeblich === 'ja' ? 'bankübl. anerkannt' : k?.bankUeblich === 'teils' ? 'je nach Bank' : k ? 'kein Bank-Einkommen' : ''))}</tr>`;
  });
  // Martin 01.10.2026: „was zu prüfen ist muss nicht auf die Selbstauskunft" —
  // offene Prüfpunkte bleiben Arbeitsliste der Pro-Akte, die Bank sieht Ergebnisse.
  const gruppen = slErgebnisGruppen(ergebnis)
    .filter((g) => g.zeilen.length && g.status !== 'pruefen')
    .map(
      (g) =>
        `<h4>${eh(g.titel)} (${g.zeilen.length})</h4>${tabelle(
          ['Leistung', 'Rechtsgrundlage', 'Träger', 'Begründung'],
          g.zeilen.map(
            (z) =>
              `<tr>${td(eh(z.name))}${td(eh(z.recht))}${td(eh(z.traeger))}${td(eh(z.grund))}</tr>`
          ),
          'klein'
        )}`
    )
    .join('');
  return {
    html:
      h3('Erfasste Sozialleistungen') +
      (erfasstZeilen.length
        ? tabelle(
            [
              'Leistung',
              ['Betrag / Monat', 'n'],
              'Empfänger',
              'im Netto enthalten',
              'Bankanerkennung'
            ],
            erfasstZeilen
          )
        : leerHinweis('Keine Sozialleistungen erfasst.')) +
      h3('Sozialleistungs-Check — Ergebnis') +
      `<p class="klein-text">Stand des geführten Checks: ${eh(
        stand.aktualisiertAm
          ? datumDe(stand.aktualisiertAm)
          : 'ohne gespeicherte Antworten (Vorbelegung aus der Akte)'
      )}</p>` +
      gruppen,
    ergebnis,
    erfasst
  };
}

/** 4 · Einkommen — Netto je AT, Kalkulatoren, Nebenbeschäftigungen, Rente. */
/**
 * Anschluss-Kennzahlen der vollständigen Selbstauskunft — dieselbe Quelle wie
 * die Tragfähigkeitstabelle im Einkommensbereich (anschlussAusLebensphasen):
 * Rate, Nenner und Quote stammen aus DERSELBEN Lebensphase.
 */
export function anschlussQuote(daten, regel = null) {
  return anschlussAusLebensphasen(daten, regel);
}
export { ANSCHLUSS_QUOTE_LABEL };

function abschnittEinkommen(daten, e, regel = null) {
  const teile = [];
  const atListe = [e.at1, e.at2].filter(Boolean);
  teile.push(
    h3('Nettoeinkommen je Antragsteller') +
      tabelle(
        [
          'Antragsteller',
          'Beschäftigung',
          ['erfasst', 'n'],
          'Einheit',
          ['in Haushaltsrechnung / Monat', 'n'],
          ['Mindest-Netto', 'n'],
          ['Ø-Netto', 'n'],
          'Hinweis'
        ],
        atListe.map(
          (a) =>
            `<tr>${td(eh(a.name))}${td(eh(a.beschaeftLabel || a.beschaeftEnum))}${tdn(eurOpt(a.rohwert))}${td(
              a.jahresbasis ? 'Jahres-Netto (÷ 12)' : 'Monats-Netto'
            )}${tdn(euroF(a.netto))}${tdn(eurOpt(a.nettoMin))}${tdn(eurOpt(a.nettoAvg))}${td(
              eh(a.warnung?.warn ? a.warnung.msg : '')
            )}</tr>`
        )
      )
  );

  // Netto-Kalkulator (Lohnzettel) + Selbständigen-Netto je AT
  atListe.forEach((a) => {
    const basis =
      a.schluessel === 'at2'
        ? 'households.0.applicants.secondApplicant'
        : 'households.0.applicants.firstApplicant';
    const kalk = liesPfad(daten, ekPfadAt(a.schluessel, 'kalk')) ?? {};
    const sheets = liste(kalk.sheets);
    const nk = sheets.length ? nkBerechnen(sheets) : null;
    const melde =
      kalk.meldeEingaben && typeof kalk.meldeEingaben === 'object' ? kalk.meldeEingaben : null;
    if (nk || kalk.result || melde) {
      const paare = [];
      if (nk) {
        paare.push(['Lohnabrechnungen ausgewertet', `${nk.monate} Monate`]);
        paare.push(['Mindest-Netto (Grundgehalt)', euroF(nk.minNetto)]);
        paare.push([
          'Ø variable Bezüge (nachhaltig)',
          `${euroF(nk.avgVar)} ${nk.nachhaltig ? '(nachhaltig)' : '(nicht nachhaltig)'}`
        ]);
        paare.push(['Ø-Netto anrechenbar', euroF(nk.avgNetto)]);
        paare.push(['Ø Gesamt-Netto', euroF(nk.avgGesamt)]);
      } else if (kalk.result && typeof kalk.result === 'object') {
        if (!leer(kalk.result.minNetto))
          paare.push(['Mindest-Netto (gespeichert)', euroF(kalk.result.minNetto)]);
        if (!leer(kalk.result.avgNetto))
          paare.push(['Ø-Netto (gespeichert)', euroF(kalk.result.avgNetto)]);
      }
      if (melde) {
        Object.entries(melde).forEach(([k, v]) => {
          if (!leer(v)) paare.push([`Meldemerkmal ${menschlich(k)}`, String(v)]);
        });
      }
      if (kalk.meldeCheck)
        paare.push(['Meldemerkmale-Prüfung', kalk.meldeCheck.allOk ? 'stimmig' : 'Abweichung']);
      if (kalk.psd2)
        paare.push(['PSD2-Kontoabgleich', kalk.psd2.hatAbweichung ? 'Abweichung' : 'bestätigt']);
      teile.push(h3(`Netto-Kalkulator — ${a.name}`) + kvRaster(paare));
    }

    const proPfad = `${P}.antragsteller.${a.schluessel}`;
    const werte = liesPfad(daten, `${proPfad}.selbstaendig.bilanzNetto`);
    if (werte && typeof werte === 'object' && Object.keys(werte).length) {
      const selbstSeit =
        liesPfad(daten, ekPfadAt(a.schluessel, 'selbstSeit')) ??
        liesPfad(daten, `${proPfad}.selbstaendig.seit`) ??
        liesPfad(daten, `${basis}.financialData.occupation.independentActivity.workingSince`);
      // Bank-Logik wird im Druck NICHT nachgeladen (asynchron) — gerechnet wird
      // die Standard-Näherung; der übernommene Wert steht daneben.
      const r = berechneSelbststaendigenNetto({
        ...werte,
        rechtsform: String(liesPfad(daten, `${proPfad}.selbstaendig.rechtsform`) ?? ''),
        beteiligungAtProzent: liesPfad(daten, `${proPfad}.selbstaendig.beteiligungAtProzent`),
        selbstSeit,
        bankLogik: null
      });
      const herleitung = liste(r.herleitung).map(
        (z) =>
          `<tr${z.art === 'ergebnis' ? ' class="sum"' : ''}>${td(eh(z.label))}${tdn(
            z.wert === null || z.wert === undefined ? '–' : euroF(z.wert)
          )}${td(eh(z.hinweis || ''))}</tr>`
      );
      const ueb = werte.uebernommen;
      teile.push(
        h3(`Selbständigen-Netto (Bilanz-/Ertragslage) — ${a.name}`) +
          tabelle(['Herleitung', ['Betrag', 'n'], 'Hinweis'], herleitung) +
          kvRaster([
            ['Anrechenbar / Monat (Standard-Näherung)', euroF(r.anrechenbarMonat)],
            ['Anrechenbar / Jahr', euroF(r.anrechenbarJahr)],
            ['Abschlag', pz(r.abschlagProzent, 0)],
            ['Historie', r.historienHinweis || '–'],
            ...(werte.bankLogik?.bankName
              ? [
                  [
                    'Gewählte Bank-Logik',
                    `${werte.bankLogik.bankName} (im Druck nicht nachgeladen)`
                  ]
                ]
              : []),
            ...(ueb
              ? [
                  [
                    'In das Nettoeinkommen übernommen',
                    `${euroF(ueb.monat)} / Monat am ${datumDe(ueb.am)}${ueb.logik ? ` (Logik ${ueb.logik})` : ''}`
                  ]
                ]
              : [])
          ]) +
          (r.warnungen?.length ? hinweis(r.warnungen.map(eh).join('<br>')) : '')
      );
    }
  });

  // Nebenbeschäftigungen (Pro-Erfassung, Einkommensbereich)
  const nb = nebenbeschaeftigungenListe(daten);
  teile.push(
    h3('Nebenbeschäftigungen / Nebeneinkünfte') +
      (nb.length
        ? tabelle(
            [
              'AT',
              'Art',
              'Bezeichnung',
              'seit',
              ['brutto / Monat', 'n'],
              ['anrechenbar / Monat', 'n'],
              'Bewertung'
            ],
            nb.map((n) => {
              const a = getNebenbeschAnrechenbar(n);
              return `<tr>${td(eh(String(n?.at ?? 'at1').toUpperCase()))}${td(
                eh(NEBENBESCH_TYPEN[n?.typ]?.label ?? n?.typ ?? 'Kurzerfassung')
              )}${td(eh(n?.bezeichnung || n?.arbeitgeber || ''))}${td(eh(datumDe(n?.beginnAm ?? n?.seit)))}${tdn(
                euroF(getNebenbeschMonatsbetrag(n))
              )}${tdn(euroF(a.betrag))}${td(eh(a.hinweis || ''))}</tr>`;
            })
          )
        : leerHinweis('Keine Nebenbeschäftigungen erfasst.'))
  );

  // Renteneintritt — dieselben Eingaben wie EinkommenBereich → RenteneintrittBlock
  const lp = renteLebensphasen({
    nettoeinkommen: e.gesamtEinkommen - e.mieteinnahmen,
    mieteinnahmen: e.mieteinnahmen
  });
  // Anschlussrate auf DENSELBEN Nenner wie die Kapitaldienstquote der
  // Lebensphasenplanung (Martin 01.10.2026): Erwerbs-/Renteneinkommen +
  // sonstige anerkannte Einkünfte + angerechnete Mieten der Anschluss-Phase
  // Rate aus der ersten Stützstelle „Ende Zinsbindung" (ohne: „–").
  // Bankregel: die in der Lebensphasenplanung gewählte Prüflogik (kontext.
  // lebensphasenRegel), Standard nur als Rückfall — wie im Einkommensbereich.
  const anschluss = anschlussQuote(daten, regel);
  const renteZeilen = atListe.map((a) => {
    const basis =
      a.schluessel === 'at2'
        ? 'households.0.applicants.secondApplicant'
        : 'households.0.applicants.firstApplicant';
    const r = renteVereint(daten, a.schluessel, basis);
    const abgeleitet = renteBeginnAbleiten(liesPfad(daten, `${basis}.personData.dob`));
    const beginn = r.beginn ?? (r.manuell ? '' : abgeleitet);
    return `<tr>${td(eh(a.name))}${td(
      `${eh(datumDe(beginn))}${r.manuell ? ' (manuell)' : abgeleitet ? ' (aus Geburtsdatum)' : ''}`
    )}${tdn(eurOpt(r.gesetzlich))}${tdn(eurOpt(r.privat))}${tdn(eurOpt(r.sonstiges))}</tr>`;
  });
  teile.push(
    h3('Renteneintritt') +
      tabelle(
        [
          'Antragsteller',
          'Rentenbeginn',
          ['gesetzl. Rente', 'n'],
          ['private Rente', 'n'],
          ['Sonstiges', 'n']
        ],
        renteZeilen
      ) +
      // Die frühere Kurztabelle „Phase · Belastung / Einkommen · Quote" (Heute,
      // Stresszins, 55 % Rentenniveau, −20 % Schock) entfällt im Druck — Martin
      // 01.10.2026: „das sagt nicht wirklich etwas aus". Sie mischte Belastung
      // und Einkommen in einer Spalte und stand mit 0 € Belastung bei 0 %. Die
      // belastbare Tragfähigkeit je Phase liefert Abschnitt 12
      // (Lebensphasenplanung, berechneLebensphasen). `rente: lp` bleibt für die
      // Rechenwerte (werte.rente) erhalten.
      //
      // Geblieben ist NUR die Anschlusszeile aus der Lebensphasenplanung
      // (vorserie 01.10.2026): Rate = Kapitaldienst der Phase „Ende Zins-
      // bindung", Nenner/Quote aus DERSELBEN Phase und derselben Bankregel wie
      // die Tragfähigkeitstabelle — ohne Zinsbindungsende „–" statt 0 €.
      tabelle(
        ['Anschlussphase', ['Anschlussrate', 'n'], ['Quote', 'n']],
        [
          `<tr>${td(
            `${anschlussLabel(anschluss)} — ${ANSCHLUSS_QUOTE_LABEL}`
          )}${tdn(anschluss.vorhanden ? euroF(anschluss.rate) : '–')}${tdn(pz(anschluss.quote))}</tr>`
        ]
      ) +
      (anschluss.vorhanden
        ? `<p class="klein-text">${eh(ANSCHLUSS_ERKLAERUNG)} Lebensphase ab ${eh(
            anschluss.datumDe
          )}, Nenner ${eh(euroF(anschluss.nenner))}.</p>`
        : '<p class="klein-text">Anschluss: kein Zinsbindungsende erfasst — keine Anschlussphase in der Lebensphasenplanung.</p>') +
      (anschluss.regelNichtGeladen
        ? '<p class="klein-text">Hinweis: Die in der Lebensphasenplanung gewählte Prüflogik war beim Erstellen nicht ladbar — gerechnet mit der Standard-Näherung.</p>'
        : '') +
      `<p class="klein-text">Tragfähigkeit der Finanzierung über die Lebensphasen (heute, Anschluss, Renteneintritt): siehe Abschnitt 12 „Lebensphasenplanung".</p>`
  );
  return { html: teile.join(''), rente: lp, anschluss };
}

const EINNAHMEN_LABEL = (b, at1, at2) => [
  [`Nettoeinkommen ${at1}`, b.einnahmen.at1Netto],
  ...(b.einnahmen.at2Netto > 0 ? [[`Nettoeinkommen ${at2}`, b.einnahmen.at2Netto]] : []),
  [`Mieteinnahmen (${b.einnahmen.mietCount} Objekte)`, b.einnahmen.mieteinnahmen],
  ['Familienleistungen (Kindergeld / Familienzuschlag)', b.einnahmen.kindergeld],
  ['Elterngeld (bankanerkannt)', b.einnahmen.elterngeld],
  ['Nebenbeschäftigung (anrechenbar)', b.einnahmen.nebenbeschaeftigung],
  ...liste(b.einnahmen.klassik).map((k) => [`${k.label} (Klassik)`, k.betrag]),
  ['Einspeisevergütung Photovoltaik (bankanerkannt)', b.einnahmen.einspeiseverguetung],
  ['Gewerbebetrieb Photovoltaik (Gewinn, bankanerkannt)', b.einnahmen.pvGewerbe]
];
const AUSGABEN_LABEL = [
  ['kreditraten', 'Kredit- & Darlehensraten'],
  ['solarFinanzierung', 'Solaranlagen — Finanzierung / Leasing / Pacht'],
  ['psd2', 'Via PSD2 erkannte Verträge'],
  ['lvBeitraege', 'Versicherungsbeiträge (LV/RV)'],
  ['bausparBeitr', 'Bausparbeiträge'],
  ['mietausgaben', 'Mietausgaben'],
  ['unterhalt', 'Unterhaltsverpflichtungen'],
  ['pkv', 'Private Krankenversicherung'],
  ['sonstVers', 'Andere Versicherungsausgaben'],
  ['verbrauchervertraege', 'Verbraucherverträge / Abos (inkl. Strom/Gas)'],
  ['andereAusgaben', 'Andere Ausgaben'],
  ['lebenshaltung', 'Lebenshaltung']
];

/** 5 · Einnahmen-/Ausgabenbilanz mit Summen, Cashflow, Sparquote. */
function abschnittEinnahmenAusgaben(daten, roh, b, at1, at2) {
  const ein = EINNAHMEN_LABEL(b, at1, at2).filter(([, w]) => zahl(w) !== 0);
  const aus = AUSGABEN_LABEL.map(([k, l]) => [l, b.ausgaben[k], k]).filter(
    ([, w]) => zahl(w) !== 0
  );
  const unterhalt = liste(roh.vereint?.unterhaltsverpflichtungen);
  const unterhaltHtml = unterhalt
    .map((u) => {
      const f = unterhaltFrist(u, { kinder: roh.kinder });
      return `<tr>${td(eh(u.empfaenger))}${td(eh(f.artLabel))}${tdn(euroF(u.betrag))}${td(
        `${eh(f.kurz)}${f.geburtsdatum ? `<br><span class="klein-text">Geburtsdatum ${eh(deDatum(f.geburtsdatum))} — ${eh(f.geburtsdatumQuelle)}</span>` : ''}`
      )}${td(plakette(f.quelle === 'manuell' ? 'erfasst' : f.quelle === 'berechnet' ? 'berechnet' : 'offen', f.quelle === 'offen' ? 'nein' : 'neutral'))}</tr>`;
    })
    .join('');
  return (
    `<div class="spalten">
      <div class="spalte">${h3('Einnahmen (monatlich)')}${tabelle(
        ['Position', ['Betrag', 'n']],
        [
          ...ein.map(([l, w]) => `<tr>${td(eh(l))}${tdn(euroF(w))}</tr>`),
          `<tr class="sum">${td('Summe Einnahmen')}${tdn(euroF(b.gesamtEinkommen))}</tr>`
        ]
      )}</div>
      <div class="spalte">${h3('Ausgaben (monatlich)')}${tabelle(
        ['Position', ['Betrag', 'n']],
        [
          ...aus.map(
            ([l, w, k]) =>
              `<tr>${td(
                `${eh(l)}${
                  k === 'lebenshaltung'
                    ? ` <span class="klein-text">(${b.lhkManuell ? 'manuell erfasst' : `Pauschale ${euroF(b.lhkPauschale)}`})</span>`
                    : k === 'verbrauchervertraege' && b.ausgabenDetail.energie > 0
                      ? ` <span class="klein-text">(Abos ${euroF(b.ausgabenDetail.verbraucherAbos)} + Strom/Gas ${euroF(b.ausgabenDetail.energie)})</span>`
                      : ''
                }`
              )}${tdn(euroF(w))}</tr>`
          ),
          `<tr class="sum">${td('Summe Ausgaben')}${tdn(euroF(b.ausgabenGesamt))}</tr>`
        ]
      )}</div>
    </div>` +
    `<div class="kacheln zwei">
      <div class="kachel ${b.cashflow >= 0 ? 'pos' : 'neg'}"><div class="k-label">Cashflow mtl. (Einnahmen − Ausgaben)</div><div class="k-wert">${eh(
        b.cfHatDaten ? `${b.cashflow >= 0 ? '+' : '−'}${euroF(Math.abs(b.cashflow))}` : '–'
      )}</div>${quotenBalkenSvg({ label: 'Sparquote', quote: b.sparQuote, positiv: b.cashflow >= 0 })}</div>
      <div class="kachel"><div class="k-label">Kredit- & Darlehensraten (davon Verbraucherkredite)</div><div class="k-wert">${eh(
        euroF(b.verbRaten)
      )}</div><div class="klein-text">Verbraucherkredite ${eh(euroF(b.verbRatenVerbraucher))}${
        b.abgeloesteVerbindlichkeiten > 0
          ? ` · ${b.abgeloesteVerbindlichkeiten} zur Ablösung markiert (${eh(euroF(b.abgeloesteRaten))} entfallen)`
          : ''
      }</div></div>
    </div>` +
    h3('Unterhaltsverpflichtungen — reguläre Frist') +
    (unterhaltHtml
      ? tabelle(
          ['Empfänger', 'Art', ['Betrag / Monat', 'n'], 'Frist', 'Quelle der Frist'],
          [unterhaltHtml]
        )
      : leerHinweis('Keine Unterhaltsverpflichtungen erfasst.')) +
    (liste(roh.vereint?.sonstigeVersicherungen).length
      ? h3('Andere Versicherungsausgaben') +
        positionsKarten(
          roh.vereint.sonstigeVersicherungen,
          VERSICHERUNG_AUSGABE_FELDER,
          (p, i) =>
            `${eh(p?.bezeichnung || p?.gesellschaft || `Versicherung ${i + 1}`)} ${herkunftPl(p)}`
        )
      : '') +
    (liste(roh.vereint?.andereAusgaben).length
      ? h3('Andere Ausgaben') +
        positionsKarten(
          roh.vereint.andereAusgaben,
          ANDERE_AUSGABE_FELDER,
          (p, i) => `${eh(p?.bezeichnung || `Ausgabe ${i + 1}`)} ${herkunftPl(p)}`
        )
      : '')
  );
}

const AKTIVA_LABEL = [
  ['immoBestand', 'Immobilien (Bestand)'],
  ['finanzierungsobjekt', 'Finanzierungsobjekt (Eigenbestand)'],
  ['bank', 'Bank- und Sparguthaben'],
  ['bauspar', 'Bausparverträge'],
  ['lv', 'Lebens- / Rentenversicherungen'],
  ['depot', 'Wertpapierdepot'],
  ['sachwerte', 'Sachwerte'],
  ['beteilig', 'Firmenbeteiligungen'],
  ['fahrzeugW', 'Fahrzeuge & Kfz-Vermögen']
];

/* ── Pro-Akte-Look der Vermögensbilanz (BilanzVollausbau.jsx / BilanzBausteine.jsx) ──
   Ikonen: vereinfachte Tabler-Formen (coins, trending-up/-down, building-bank,
   home, credit-card, solar-panel) als Inline-SVG — der Druck hat keine Icon-
   Bibliothek. Nur Form, keine Bedeutung über Farbe. */
const ikon = (pfad) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="#0177b3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pfad}</svg>`;
const IKON = {
  coins: ikon('<circle cx="9" cy="9" r="6"/><path d="M15 9.5a6 6 0 1 1-5.5 5.5"/>'),
  auf: ikon('<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>'),
  ab: ikon('<path d="M3 7l6 6 4-4 8 8"/><path d="M21 10v7h-7"/>'),
  bank: ikon('<path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3"/>'),
  haus: ikon(
    '<path d="M5 12H3l9-9 9 9h-2M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7M9 21v-6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v6"/>'
  ),
  karte: ikon(
    '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h.01M11 15h2"/>'
  ),
  solar: ikon('<path d="M4 4h16v10H4zM12 14v6M8 20h8M4 9h16M9 4v10M15 4v10"/>'),
  spar: ikon(
    '<path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 11h16M9 15h1"/>'
  ),
  lv: ikon('<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/>'),
  depot: ikon('<path d="M4 19V5M4 19h16M8 15l3-4 3 2 4-6"/>'),
  sach: ikon('<path d="M12 3l9 4.5-9 4.5-9-4.5zM3 7.5v9l9 4.5 9-4.5v-9M12 12v9"/>'),
  firma: ikon('<path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h1M9 13h1M14 9h1M14 13h1M10 21v-4h4v4"/>'),
  kfz: ikon(
    '<circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M5 17H3v-6l2-5h9l4 5h3v6h-2M9 17h6M3 11h15"/>'
  )
};
const AKTIVA_IKON = {
  immoBestand: IKON.haus,
  finanzierungsobjekt: IKON.haus,
  bank: IKON.bank,
  bauspar: IKON.spar,
  lv: IKON.lv,
  depot: IKON.depot,
  sachwerte: IKON.sach,
  beteilig: IKON.firma,
  fahrzeugW: IKON.kfz
};

const kpiZelle = (label, svg, wert, cls = '') =>
  `<div><div class="kl">${svg}${eh(label)}</div><div class="kw ${cls}">${eh(wert)}</div></div>`;

/** Bilanzzeile wie BilanzZeile (Label mit Ikone | Betrag rechts | Unterzeile). */
const bilanzZeile = (label, wert, { betrag, unterzeile = '', svg = '' } = {}) => {
  const aktiv = betrag === undefined ? true : zahl(betrag) > 0;
  return `<div class="bz${aktiv ? '' : ' leer'}"><div class="l">${svg}${eh(label)}</div>${
    wert === undefined ? '<div></div>' : `<div class="w">${eh(wert)}</div>`
  }${unterzeile ? `<div class="uz">${eh(unterzeile)}</div>` : ''}</div>`;
};

/** Aktiva | Passiva wie in der Pro-Akte — Werte aus berechneBilanzVoll, unverändert. */
function bilanzSpalten(roh, b) {
  const ekPos = b.ekValue >= 0;
  const gsListe = liste(roh.grundschulden);
  const gsSumme = gsListe.reduce((s, g) => s + zahl(g?.betrag), 0);
  const aktiva = AKTIVA_LABEL.filter(([k]) => k !== 'finanzierungsobjekt' || b.aktiva[k] > 0)
    .map(([k, l]) =>
      bilanzZeile(l, euroF(b.aktiva[k]), { betrag: b.aktiva[k], svg: AKTIVA_IKON[k] })
    )
    .join('');
  const raten = b.bestandsImmoRaten + b.foImmoRaten;

  return `<div class="bilanz-spalten">
    <div class="bilanz-spalte">
      <div class="sp-kopf"><div><div class="t">Aktiva</div><div class="u">Vermögenswerte des Haushalts</div></div><div class="s">${eh(
        b.gesamtVermoegen > 0 ? euroF(b.gesamtVermoegen) : '–'
      )}</div></div>
      ${aktiva}
      ${bilanzZeile('Grundschulden', undefined, {
        unterzeile: gsListe.length
          ? `${gsListe.length} Grundschuld${gsListe.length > 1 ? 'en' : ''} · Gesamt ${euroF(gsSumme)} — eigener Vermögenswert, zählt nicht in die Summe`
          : 'Noch keine Grundschulden erfasst'
      })}
      <div class="summe-zeile"><span class="l">Summe Aktiva</span><span class="w">${eh(
        b.gesamtVermoegen > 0 ? euroF(b.gesamtVermoegen) : '–'
      )}</span></div>
    </div>
    <div class="bilanz-spalte">
      <div class="sp-kopf"><div><div class="t">Passiva</div><div class="u">Verbindlichkeiten und Eigenkapital</div></div><div class="s">${eh(
        b.verbRestschuld > 0 ? euroF(b.verbRestschuld) : '–'
      )}</div></div>
      ${bilanzZeile('Immobiliendarlehen (bestehend)', euroF(b.passiva.immoDarl), {
        betrag: b.passiva.immoDarl,
        svg: IKON.haus,
        unterzeile: [
          raten > 0 ? `Monatliche Raten ${euroF(raten)}` : '',
          b.foImmoRestschuld > 0 ? `davon Finanzierungsobjekt ${euroF(b.foImmoRestschuld)}` : ''
        ]
          .filter(Boolean)
          .join(' · ')
      })}
      ${bilanzZeile('Verbindlichkeiten', euroF(b.passiva.verbind), {
        betrag: b.passiva.verbind,
        svg: IKON.karte,
        unterzeile: [
          b.verbRatenVerbraucher > 0
            ? `Monatliche Belastung ${euroF(b.verbRatenVerbraucher)} (ohne Immobilienraten)`
            : '',
          b.abgeloesteVerbindlichkeiten > 0
            ? `${b.abgeloesteVerbindlichkeiten} zur Ablösung markiert — ${euroF(b.abgeloesteRaten)} fallen mit der Finanzierung weg`
            : ''
        ]
          .filter(Boolean)
          .join(' · ')
      })}
      ${b.passiva.solar > 0 ? bilanzZeile('Solaranlagen-Finanzierung', euroF(b.passiva.solar), { betrag: b.passiva.solar, svg: IKON.solar }) : ''}
      <div class="summe-zeile"><span class="l">Summe Passiva</span><span class="w amber">${eh(
        b.verbRestschuld > 0 ? euroF(b.verbRestschuld) : '–'
      )}</span></div>
    </div>
  </div>
  <div class="ek-box ${ekPos ? 'pos' : 'neg'}"><div><div class="l">Reinvermögen</div><div class="u">Summe Aktiva − Summe Passiva${
    b.ekQuote == null ? '' : ` · Eigenkapitalquote ${pz(b.ekQuote, 0)}`
  }</div></div><div class="w ${ekPos ? 'gruen' : 'rot'}">${eh(
    b.ekHatDaten ? `${b.ekValue < 0 ? '−' : ''}${euroF(Math.abs(b.ekValue))}` : '–'
  )}</div></div>
  ${belastungsquoteHtml(b)}`;
}

/* ── Belastungsquote (Martin 01.10.2026): monatliche Kreditbelastung bezogen auf
   die Einnahmen insgesamt — konservativ und optimistisch. Banken setzen Mieten
   nicht voll an: Bewirtschaftungskosten 15–35 % und darauf ein Sicherheits-
   abschlag. Parameter stehen offen im Dokument; Erwerbs- und sonstige Einkünfte
   gehen voll ein. Ampelgrenzen wie der Lebensphasen-Check (quotenAmpel). */
export const BELASTUNG_SZENARIEN = [
  { key: 'konservativ', label: 'konservativ', bewirtschaftung: 0.35, sicherheit: 0.1 },
  { key: 'optimistisch', label: 'optimistisch', bewirtschaftung: 0.15, sicherheit: 0 }
];

/** Rechenwerte beider Szenarien aus berechneBilanzVoll (reine Ableitung). */
export function belastungsquoten(b) {
  const e = b?.einnahmen ?? {};
  const miete = zahl(e.mieteinnahmen);
  const sonstige = Math.max(0, zahl(b?.gesamtEinkommen) - miete);
  const raten = zahl(b?.bestandsImmoRaten) + zahl(b?.foImmoRaten) + zahl(b?.verbRatenVerbraucher);

  return BELASTUNG_SZENARIEN.map((sz) => {
    const mieteAngesetzt = Math.round(miete * (1 - sz.bewirtschaftung) * (1 - sz.sicherheit));
    const einnahmen = sonstige + mieteAngesetzt;
    const quote = belastungsQuote(raten, einnahmen);

    return {
      ...sz,
      raten,
      miete,
      mieteAngesetzt,
      sonstige,
      einnahmen,
      quote,
      ampel: quotenAmpel(einnahmen > 0 ? quote : null)
    };
  });
}

function belastungsquoteHtml(b) {
  const sz = belastungsquoten(b);
  if (!sz[0].raten && !sz[0].einnahmen) return '';
  const ton = (q) =>
    q.ampel.label === 'tragfähig' ? 'pos' : q.ampel.label === 'angespannt' ? 'warn' : 'neg';
  const kachel = (q) => `<div class="bq ${ton(q)}">
    <div class="bq-kopf"><span class="bq-l">Belastungsquote ${eh(q.label)}</span><span class="bq-w">${eh(
      q.einnahmen > 0 ? `${q.quote.toLocaleString('de-DE', { maximumFractionDigits: 1 })} %` : '–'
    )}</span></div>
    ${quotenBalkenSvg({ label: q.ampel.label, quote: q.einnahmen > 0 ? q.quote : null, positiv: q.ampel.label === 'tragfähig' })}
    <div class="bq-u">Rate ${eh(euroF(q.raten))} ÷ Einnahmen ${eh(euroF(q.einnahmen))} — Mieten ${eh(euroF(q.miete))} angesetzt mit ${eh(
      euroF(q.mieteAngesetzt)
    )} (Bewirtschaftung ${Math.round(q.bewirtschaftung * 100)} %${q.sicherheit ? `, Sicherheitsabschlag ${Math.round(q.sicherheit * 100)} %` : ''})</div>
  </div>`;

  return `<div class="bq-zeile"><div class="bq-titel">Belastungsquote — monatliche Kreditbelastung bezogen auf die Einnahmen (Ampel: unter 35 % tragfähig, bis 45 % angespannt, darüber kritisch)</div>
  <div class="bq-raster">${sz.map(kachel).join('')}</div></div>`;
}

const istBuergschaft = (v) =>
  v?.typ === 'bue' || (v?.typ === 'av' && /bürgschaft/i.test(String(v?.bezeichnung ?? '')));

/**
 * Hauptschuldner, Art, Umfang und Unterschrift aus der Bemerkung lesen, wenn
 * die Katalogfelder leer sind (Importfälle führen alles im Text, z. B.
 * „Bürgschaft für Global Building GmbH: selbstschuldnerisch, Höchstbetrag, eng
 * … unterschrieben 05.05.2025" / „Unterschrift in Akte fehlt"). Martin
 * 01.10.2026: „hauptschuldner unterschrieben fehlt". Nur WÖRTLICH Belegtes,
 * nichts geraten — sonst '' (gedruckt als –).
 */
function buergschaftAusBezeichnung(v) {
  const t = String(v?.bezeichnung ?? '');
  const hs = /\bf[üu]r\s+(.+?)(?:\s*[:;(]|\s+[–—-]\s|$)/i.exec(t);
  const art = /selbstschuldnerisch/i.test(t)
    ? 'selbstschuldnerisch'
    : /ausfallb[üu]rgschaft/i.test(t)
      ? 'Ausfallbürgschaft'
      : '';
  const umfang = [
    /\bWEIT\b|\bweite?\b(?!\s+private)/i.test(t) && !/\beng\b/i.test(t) ? 'weit' : '',
    /\beng\b/i.test(t) ? 'eng' : '',
    /h[öo]chstbetrag|betragsm[äa]ßig beschr[äa]nkt/i.test(t) ? 'Höchstbetrag' : '',
    /unbefristet/i.test(t) ? 'unbefristet' : ''
  ]
    .filter(Boolean)
    .join(', ');
  const u = /unterschrieben\s*(?:am\s*)?(\d{2}\.\d{2}\.\d{4})?/i.exec(t);
  const unterschrieben = /unterschrift\b[^.;]*fehlt|urkunde fehlt|nicht unterschrieben/i.test(t)
    ? 'nein'
    : u
      ? `ja${u[1] ? ` (${u[1]})` : ''}`
      : '';

  return { hauptschuldner: hs ? hs[1].trim() : '', art, umfang, unterschrieben };
}

/** 6 · Vermögensaufstellung komplett (Aktiva/Passiva, alle Positionen). */
function abschnittVermoegen(daten, roh, b, objekte) {
  const V = roh.vereint;
  const aktivaZeilen = AKTIVA_LABEL.filter(
    ([k]) => k !== 'finanzierungsobjekt' || b.aktiva[k] > 0
  ).map(([k, l]) => `<tr>${td(eh(l))}${tdn(euroF(b.aktiva[k]))}</tr>`);
  const gsSumme = liste(roh.grundschulden).reduce((s, g) => s + zahl(g?.betrag), 0);
  const passivaZeilen = [
    `<tr>${td(
      `Immobiliendarlehen (bestehend)<br><span class="klein-text">Monatliche Raten ${eh(
        euroF(b.bestandsImmoRaten + b.foImmoRaten)
      )}${b.foImmoRestschuld > 0 ? ` · davon Finanzierungsobjekt ${eh(euroF(b.foImmoRestschuld))}` : ''}</span>`
    )}${tdn(euroF(b.passiva.immoDarl))}</tr>`,
    `<tr>${td(
      `Verbindlichkeiten (Verbraucherkredite)<br><span class="klein-text">Monatliche Belastung ${eh(
        euroF(b.verbRatenVerbraucher)
      )} (ohne Immobilienraten)</span>`
    )}${tdn(euroF(b.passiva.verbind))}</tr>`,
    ...(b.passiva.solar > 0
      ? [`<tr>${td('Solaranlagen-Finanzierung')}${tdn(euroF(b.passiva.solar))}</tr>`]
      : [])
  ];

  const bilanzTabellen = `<div class="spalten">
    <div class="spalte">${h3('Aktiva — Vermögenswerte')}${tabelle(
      ['Position', ['Wert', 'n']],
      [
        ...aktivaZeilen,
        `<tr>${td(`Grundschulden <span class="klein-text">(${liste(roh.grundschulden).length} erfasst · nominal ${eh(euroF(gsSumme))} — eigener Vermögenswert, ohne Betragsspalte)</span>`)}${tdn('–')}</tr>`,
        `<tr class="sum">${td('Summe Aktiva')}${tdn(euroF(b.gesamtVermoegen))}</tr>`
      ]
    )}</div>
    <div class="spalte">${h3('Passiva — Verbindlichkeiten')}${tabelle(
      ['Position', ['Restschuld', 'n']],
      [
        ...passivaZeilen,
        `<tr class="sum">${td('Summe Passiva')}${tdn(euroF(b.verbRestschuld))}</tr>`,
        `<tr class="ek">${td('Eigenkapital (Aktiva − Passiva)')}${tdn(
          `${b.ekValue < 0 ? '−' : ''}${euroF(Math.abs(b.ekValue))}`
        )}</tr>`,
        `<tr>${td('Eigenkapitalquote')}${tdn(b.ekQuote == null ? '–' : pz(b.ekQuote, 0))}</tr>`
      ]
    )}</div>
  </div>`;

  const grafik = `<figure class="grafik">${bilanzBalkenSvg(
    AKTIVA_LABEL.map(([k, l]) => ({ label: l, wert: b.aktiva[k] })),
    [
      { label: 'Immobiliendarlehen', wert: b.passiva.immoDarl },
      { label: 'Verbraucherkredite', wert: b.passiva.verbind },
      { label: 'Solar-Finanzierung', wert: b.passiva.solar }
    ],
    b.ekValue
  )}<figcaption>Vermögensbilanz — Aktiva gegen Passiva und Eigenkapital (Werte aus der Vermögensbilanz der Pro-Akte)</figcaption></figure>`;

  // ── Positionen im Detail ──────────────────────────────────────────────────
  const detail = [];
  const block = (titel, positionen, felder, kopf, extra = '') =>
    detail.push(
      h3(`${titel} (${liste(positionen).length})`) +
        (liste(positionen).length
          ? extra + positionsKarten(positionen, felder, kopf)
          : leerHinweis())
    );
  block(
    'Bank- & Sparguthaben',
    V.bankKonten,
    BANKKONTO_FELDER,
    (p, i) =>
      `${eh(p?.bank || `Konto ${i + 1}`)} · ${eh(eurOpt(p?.saldo))} ${herkunftPl(p)}${p?.status === 'storniert' ? plakette('storniert', 'nein') : ''}`
  );
  block('Bausparverträge', V.bausparVertraege, BAUSPAR_FELDER_VOLL, (p, i) => {
    const z = zuteilungsreife(p);
    return `${eh(p?.gesellschaft || `Vertrag ${i + 1}`)} · Guthaben ${eh(eurOpt(p?.stand))} ${herkunftPl(p)}<br><span class="klein-text">${eh(z.text)}${p?.abtretungGlaeubiger ? ` · abgetreten an ${eh(p.abtretungGlaeubiger)}` : ''}</span>`;
  });
  block(
    'Lebens- / Rentenversicherungen',
    V.lvVertraege,
    LV_FELDER_VOLL,
    (p, i) =>
      `${eh(p?.gv || `Vertrag ${i + 1}`)} · Rückkaufswert ${eh(eurOpt(p?.rkw))} ${herkunftPl(p)}${p?.abtretungGlaeubiger ? ` ${plakette(`abgetreten: ${p.abtretungGlaeubiger}`, 'neutral')}` : ''}`
  );
  block(
    'Wertpapierdepots',
    V.depotVermoegen,
    DEPOT_FELDER,
    (p, i) => `${eh(p?.bank || `Depot ${i + 1}`)} · ${eh(eurOpt(p?.marktwert))} ${herkunftPl(p)}`
  );
  block(
    'Sachwerte & alternative Assets',
    V.sachwertVermoegen,
    SACHWERT_FELDER,
    (p, i) =>
      `${eh(p?.beschr || p?.kat || `Sachwert ${i + 1}`)} · ${eh(eurOpt(p?.marktwert))} ${herkunftPl(p)}`
  );
  block(
    'Fahrzeuge',
    roh.fahrzeuge,
    FAHRZEUG_FELDER_VOLL,
    (p, i) =>
      `${eh([p?.marke, p?.modell].filter(Boolean).join(' ') || `Fahrzeug ${i + 1}`)} · ${eh(eurOpt(p?.marktwert))} ${
        p?.alsVermoegen === false
          ? plakette('nicht als Vermögen (Betriebsvermögen)', 'nein')
          : plakette('als Vermögen', 'ja')
      }`
  );
  detail.push(
    h3(`Firmenbeteiligungen (${liste(roh.beteiligungen).length})`) +
      (liste(roh.beteiligungen).length
        ? tabelle(
            [
              'Firma',
              'Rechtsform / HR',
              'Anteil',
              ['Firmenwert', 'n'],
              ['Anteilswert', 'n'],
              'Methode',
              'als Vermögen',
              'Quelle'
            ],
            roh.beteiligungen.map(
              (p) =>
                `<tr>${td(eh(p?.firma))}${td(eh([p?.rechtsform, p?.hrNr].filter(Boolean).join(' · ')))}${td(
                  leer(p?.anteil) ? 'offen' : pz(p.anteil, 2)
                )}${tdn(eurOpt(p?.gesamtwert))}${tdn(euroF(p?.anteilswert))}${td(eh(p?.methode))}${td(
                  p?.alsVermoegen === false ? plakette('nein', 'nein') : plakette('ja', 'ja')
                )}${td(eh([p?.quelle, p?.ts].filter(Boolean).join(' · ')))}</tr>` +
                (p?.produkt
                  ? `<tr class="unterzeile"><td colspan="8">${eh(p.produkt)}</td></tr>`
                  : '')
            ),
            'klein'
          ) +
          `<p class="summe">Summe Anteilswerte (Bilanz): <strong>${euroF(b.aktiva.beteilig)}</strong></p>`
        : leerHinweis())
  );
  detail.push(
    h3(`Immobilien (Bestand) (${objekte.length})`) +
      (objekte.length
        ? tabelle(
            [
              'Nr.',
              'Objekt',
              ['Marktwert', 'n'],
              ['Miete / Monat', 'n'],
              ['∑ Restschuld', 'n'],
              ['Freie GS', 'n']
            ],
            [
              ...objekte.map(
                (s) =>
                  `<tr>${td(s.nr)}${td(eh(s.adresse))}${tdn(eurOpt(s.im.marktwert))}${tdn(eurOpt(s.im.mieteinnahmen))}${tdn(euroF(s.restschuld))}${tdn(euroF(s.frei))}</tr>`
              ),
              `<tr class="sum">${td('')}${td('Summe')}${tdn(euroF(b.aktiva.immoBestand))}${td('')}${tdn(
                euroF(b.einnahmen.mieteinnahmen)
              )}${tdn(euroF(objektSichtGesamt(objekte).restschuld))}${tdn(euroF(objektSichtGesamt(objekte).frei))}</tr>`
            ]
          )
        : leerHinweis())
  );
  detail.push(
    h3(`Grundschulden (${liste(V.grundschulden).length})`) +
      (liste(V.grundschulden).length
        ? tabelle(
            ['Objekt', 'Rang', 'Gläubiger', 'Art', ['Nominal', 'n'], 'SZE'],
            V.grundschulden.map((g) => {
              const im = objekte.find((s) => String(s.im.id) === String(g?.immoId));
              return `<tr>${td(eh(im ? `${im.nr}. ${im.adresse}` : g?.immoId))}${td(eh(g?.rang))}${td(
                eh(g?.glaeubigerName)
              )}${td(g?.typ === 'brief' ? 'Brief' : 'Buch')}${tdn(euroF(g?.betrag))}${td(
                `${g?.szTyp === 'weit' ? 'weit' : g?.szTyp === 'eng' ? 'eng' : '–'} ${belegPl(g?.szVorhanden, 'SZE liegt vor', 'SZE fehlt')}`
              )}</tr>`;
            }),
            'klein'
          )
        : leerHinweis())
  );
  const immoDarl = liste(V.immoDarlehen);
  detail.push(
    h3(`Immobiliendarlehen (${immoDarl.length}, Pro + Klassik vereint)`) +
      (immoDarl.length
        ? tabelle(
            [
              'Objekt',
              'Darlehensgeber',
              'Konto / Vertrag',
              'Art',
              ['Darlehen', 'n'],
              ['Restschuld', 'n'],
              ['Rate', 'n'],
              'Sollzins',
              'Zinsbindung'
            ],
            immoDarl.map((d) => {
              const im = objekte.find((s) => String(s.im.id) === String(d?.immoId));
              return `<tr>${td(
                eh(
                  im
                    ? `${im.nr}. ${im.adresse}`
                    : String(d?.immoId) === FINANZIERUNGSOBJEKT_ID
                      ? 'Finanzierungsobjekt'
                      : d?.immoId || 'ohne Objekt'
                )
              )}${td(eh(d?.geber))}${td(eh(d?.kontonummer || d?.vertragsnr || d?.darlehensnummer || ''))}${td(
                eh(d?.art)
              )}${tdn(eurOpt(d?.darlehensbetrag))}${tdn(euroF(d?.restschuldAktuell))}${tdn(eurOpt(d?.rate))}${td(
                leer(d?.sollzins) || !zahl(d?.sollzins) ? '–' : pz(d.sollzins, 3)
              )}${td(eh(datumDe(d?.zinsbindungBis || d?.zinsbindungEnde)))}</tr>`;
            }),
            'klein'
          ) +
          `<p class="summe">Summe Restschuld Immobiliendarlehen (Bilanz): <strong>${euroF(b.passiva.immoDarl)}</strong></p>`
        : leerHinweis())
  );
  const verb = liste(V.verbindlichkeiten);
  const konsum = verb.filter((v) => !istBuergschaft(v));
  block(
    'Verbraucherkredite / Verbindlichkeiten',
    konsum,
    verbindlichkeitFelder,
    (v, i) =>
      `${eh(v?.glaeubiger || `Verbindlichkeit ${i + 1}`)} · Restschuld ${eh(euroF(v?.restschuld))}${
        v?.abloesen === true || v?.abloesen === 'true'
          ? ` ${plakette('wird abgelöst', 'neutral')}`
          : ''
      } ${herkunftPl(v)}`
  );
  const bue = verb.filter(istBuergschaft);
  detail.push(
    h3(`Bürgschaften (Eventualverbindlichkeiten) (${bue.length})`) +
      (bue.length
        ? tabelle(
            [
              'Hauptschuldner',
              'Gläubiger',
              ['Betrag', 'n'],
              'Art / Umfang',
              'unterschrieben',
              'Bemerkung'
            ],
            [
              ...bue.map((v) => {
                const bz = buergschaftAusBezeichnung(v);
                return `<tr>${td(eh(v?.hauptschuldner || bz.hauptschuldner))}${td(eh(v?.glaeubiger))}${tdn(
                  euroF(v?.darlehensbetrag)
                )}${td(
                  eh(
                    [v?.buergschaftsart || bz.art, v?.umfang || bz.umfang]
                      .filter(Boolean)
                      .join(', ')
                  )
                )}${td(eh(jaNein(v?.unterschrieben) || bz.unterschrieben))}${td(eh(v?.bezeichnung))}</tr>`;
              }),
              `<tr class="sum">${td('Summe Bürgschaften')}${td('')}${tdn(
                euroF(bue.reduce((s, v) => s + zahl(v?.darlehensbetrag), 0))
              )}${td('zählt nicht in den Passiva, solange nicht in Anspruch genommen', '')}${td('')}${td('')}</tr>`
            ],
            'klein'
          )
        : leerHinweis())
  );
  detail.push(
    h3('Freier Beleihungsraum (nachrichtlich — kein Vermögen)') +
      (liste(b.freieGrundschuldDetail).length
        ? tabelle(
            [
              'Objekt',
              ['Marktwert', 'n'],
              ['Beleihungswert 80 %', 'n'],
              ['Restschuld', 'n'],
              ['freier Raum', 'n']
            ],
            [
              // Spalte „Stand" (Darlehensstand erfasst) entfällt — Martin 01.10.2026:
              // „information überflüssig". Fehlt der Darlehensstand, steht es im Wert.
              ...b.freieGrundschuldDetail.map(
                (d) =>
                  `<tr>${td(eh(d.immo))}${tdn(euroF(d.marktwert))}${tdn(euroF(d.beleihungswert))}${tdn(
                    euroF(d.restschuld)
                  )}${tdn(d.belegt ? euroF(d.freierSpielraum) : 'nicht ermittelbar (Darlehen nicht erfasst)')}</tr>`
              ),
              `<tr class="sum">${td('Summe')}${td('')}${td('')}${td('')}${tdn(euroF(b.freieGrundschuldGesamt))}</tr>`
            ],
            'klein'
          )
        : leerHinweis('Keine Bestandsobjekte mit Grundschuld.'))
  );

  return bilanzTabellen + grafik + detail.join('');
}

/** Bestandsimmobilie im Detail (Kerndaten, Darlehen, Grundschulden, Sicherheiten). */
function objektBlock(daten, roh, s, immoOpt, paare) {
  const i = s.nr - 1;
  const e = liesPfad(daten, `${EP2_BESTAND}.${i}`) ?? {};
  const im = e?.immobilie ?? {};
  const reside = im?.typ?.building?.use?.reside ?? {};
  const kern = kvRaster(
    [
      ['Bezeichnung', e?.label],
      [
        'Anschrift',
        [
          [s.im.str, s.im.nr].filter(Boolean).join(' '),
          [s.im.plz, s.im.ort].filter(Boolean).join(' ')
        ]
          .filter(Boolean)
          .join(', ')
      ],
      ['Objektart', im?.typ?.['@type']],
      ['Wohneinheiten', im?.typ?.numberOfResidentialUnits ?? im?.typ?.noOfResiUnitsInProperty],
      ['Gewerbeeinheiten', im?.typ?.noOfCommUnitsInProperty],
      ['Nutzung', reside?.typeOfUse?.['@type']],
      [
        'Wohnfläche',
        zahl(reside?.totalArea) ? `${zahl(reside.totalArea).toLocaleString('de-DE')} m²` : ''
      ],
      [
        'Marktwert',
        s.im.marktwert
          ? `${euroF(s.im.marktwert)} (${s.im.marktwertHerkunft === 'pro' ? 'in der Analyse übersteuert' : 'Bestandserfassung'})`
          : 'fehlt'
      ],
      ['Mieteinnahmen / Monat', s.im.mieteinnahmen ? euroF(s.im.mieteinnahmen) : ''],
      ['Einsatz im Vorhaben', e?.use],
      ['Bemerkung', e?.comment]
    ].filter(([, w]) => !leer(w))
  );
  const kpi = `<div class="kpi-zeile">
    <span>Auslauf ${eh(s.auslaufKap === null ? 'Marktwert fehlt' : `${s.auslaufNom} % / kap. ${s.auslaufKap} %`)}</span>
    <span>∑ Restschuld ${eh(euroF(s.restschuld))}</span>
    <span>∑ Rate ${eh(euroF(s.rate))}</span>
    <span>Freie GS ${eh(euroF(s.frei))}</span>
    <span>${s.anzahlDarlehen} Darlehen${s.kDarlehenNeu.length ? ` (davon ${s.kDarlehenNeu.length} Klassik)` : ''}</span>
    <span>${s.anzahlGs} Grundschuld${s.anzahlGs === 1 ? '' : 'en'}</span>
    ${s.abt2 ? `<span>Abt. II: ${s.rechte.length} Recht${s.rechte.length === 1 ? '' : 'e'} (${eh(s.abt2)})</span>` : s.abt2Zusatz?.keineRechte ? '<span>Abt. II: keine Rechte</span>' : ''}
  </div>`;

  // Darlehen (Pro + Klassik, ohne Dubletten) — Grundschuld-Feld aus der Zuordnung
  const gsName = (id) => {
    const g = s.grundschuldenAlle.find((x) => String(x?.id) === String(id));
    return g
      ? `${g.glaeubigerName || 'GS'} ${euroF(g.betrag)}${g.rang ? ` (${g.rang}. Rang)` : ''}`
      : String(id);
  };
  const darlehenZeilen = s.darlehenObjekt.map((d) => {
    const a = analysiereDarlehen(d);
    const rest = a.ok ? a.rsAktuell : d?.restschuldAktuell;
    const rate = a.ok ? a.rate : d?.rate;
    const idx = /^klassik-darl-\d+-(\d+)$/.exec(String(d?.id ?? ''));
    const z = idx ? s.zuordnung.zeilen[Number(idx[1])] : null;
    const k = (n) => `${Math.round(zahl(n)).toLocaleString('de-DE')} €`;
    const gsText = z
      ? z.traegerVon.length
        ? `trägt ${z.traegerVon.map((g) => k(g.betrag)).join(' + ')}`
        : z.mitgesichertDurch.length
          ? `0 € · mitgesichert über ${z.mitgesichertDurch.map((g) => k(g.betrag)).join(' + ')}`
          : k(z.ist)
      : liste(paare)
          .filter((p) => String(p?.darlehenId) === String(d?.id))
          .map((p) => gsName(p.grundschuldId))
          .join(', ') || '–';
    return `<tr>${td(eh(d?.geber))}${td(eh(d?.kontonummer || d?.vertragsnr || ''))}${td(eh(d?.art))}${tdn(
      eurOpt(d?.darlehensbetrag)
    )}${tdn(euroF(rest))}${tdn(eurOpt(rate))}${td(zahl(d?.sollzins) ? pz(d.sollzins, 3) : '–')}${td(
      eh(datumDe(d?.zinsbindungBis || d?.zinsbindungEnde))
    )}${td(eh(gsText))}</tr>`;
  });

  // Grundschulden (Grundschuld EINMAL: Pro-Register + Klassik ohne Gegenstück)
  const gsZeilen = s.grundschuldenObjekt.map((g) => {
    const kap = gsKapitalisiert(g);
    const zv = bewertetVollstreckung(g, s.grundschuldenAlle, zahl(s.im.marktwert));
    const konf = ermittleKonflikte(g);
    const gesichert = liste(paare).filter((p) => String(p?.grundschuldId) === String(g?.id)).length;
    return `<tr>${td(eh(g?.rang ? `${g.rang}.` : '–'))}${td(eh(g?.glaeubigerName))}${td(
      g?.typ === 'brief' ? 'Brief' : 'Buch'
    )}${tdn(euroF(g?.betrag))}${td(`${eh(g?.zins)} %${g?.zinsAngenommen ? ' (angenommen)' : ''}`)}${tdn(
      `${euroF(kap.kapBetrag)} <span class="klein-text">(${kap.jahre} J.${kap.nebenleistungPct ? ` + ${kap.nebenleistungPct} % NL` : ''})</span>`
    )}${td(
      `${g?.szTyp === 'weit' ? 'weit' : g?.szTyp === 'eng' ? 'eng' : '–'}<br>${belegPl(g?.szVorhanden, 'SZE liegt vor', 'SZE fehlt')}`
    )}${td(g?.par800 ? `ja${g?.par800Datum ? ` (${eh(datumDe(g.par800Datum))})` : ''}` : 'nein')}${td(
      `${zv.deckungsGrad} %`
    )}${td(gesichert || '–')}${td(eh([g?.amtsgericht, g?.blatt ? `Blatt ${g.blatt}` : '', g?.nr ? `lfd. Nr. ${g.nr}` : ''].filter(Boolean).join(' · ')))}${td(konf.length ? plakette(`${konf.length} Hinweis${konf.length === 1 ? '' : 'e'}`, 'nein') : '–')}</tr>`;
  });

  // Verknüpfungen Darlehen ↔ Grundschuld (mit Quelle/Beleg)
  const gsIds = new Set(s.grundschuldenObjekt.map((g) => String(g?.id)));
  const dIds = new Set(s.darlehenObjekt.map((d) => String(d?.id)));
  const paareObjekt = liste(paare).filter(
    (p) => gsIds.has(String(p?.grundschuldId)) || dIds.has(String(p?.darlehenId))
  );
  // Lookup über ALLE Darlehen des Falls (Pro + Klassik aller Objekte): eine
  // Grundschuld kann Darlehen anderer Objekte mitsichern (Fremdobjekt).
  const alleDarlehen = [...s.darlehenAlle, ...liste(roh.vereint?.immoDarlehen)];
  const dName = (id) => {
    const d = alleDarlehen.find((x) => String(x?.id) === String(id));
    if (!d) return `${String(id)} (Darlehen nicht mehr vorhanden)`;
    const fremd =
      String(d?.immoId ?? '') !== String(s.im.id) && Number.isFinite(d?.objektIndex)
        ? ` (Objekt ${d.objektIndex + 1})`
        : '';
    return `${d.geber || 'Darlehen'}${d.kontonummer ? ` ${d.kontonummer}` : ''} · ${euroF(d.restschuldAktuell)}${fremd}`;
  };
  const verknZeilen = paareObjekt.map(
    (p) =>
      `<tr>${td(eh(dName(p.darlehenId)))}${td(eh(gsName(p.grundschuldId)))}${td(
        eh(p?.quelle || 'nicht vermerkt (Import oder manuell)')
      )}${td(belegPl(p?.belegt, 'dokumentarisch belegt', 'NICHT belegt'))}${td(eh(datumDe(p?.seit)))}</tr>`
  );
  const konflikte = findVerknuepfungsKonflikte(paare, s.darlehenAlle, s.grundschuldenAlle, [
    s.im
  ]).filter(
    (k) =>
      (k.darlehenId && dIds.has(String(k.darlehenId))) ||
      (k.grundschuldId && gsIds.has(String(k.grundschuldId)))
  );

  // Einheiten & Mietabtretung, Kontoverpfändungen
  const einheiten = liste(liesPfad(daten, `${P}.objektZusatz.${i}.einheiten`));
  const gsOpt = s.grundschuldenObjekt.map((g) => ({ wert: g?.id, label: gsName(g?.id) }));
  const mietAbtr = liste(roh.mietAbtretungen).filter((m) => String(m?.immoId) === String(s.im.id));
  const kontoVerpf = liste(roh.kontoVerpfaendungen).filter(
    (m) => String(m?.immoId) === String(s.im.id)
  );
  const einheitenHtml = einheiten.length
    ? tabelle(
        [
          'Einheit',
          'Lage',
          ['Wohnfläche', 'n'],
          ['Kaltmiete / Monat', 'n'],
          'Mieter',
          'Leerstand',
          'Mietabtretung'
        ],
        einheiten.map((ein) => {
          const abtr = mietAbtr.filter(
            (m) => !leer(m?.einheitNr) && String(m.einheitNr) === String(ein?.einheitNr)
          );
          return `<tr>${td(eh(ein?.einheitNr))}${td(eh(ein?.lage))}${tdn(
            zahl(ein?.wohnflaeche) ? `${zahl(ein.wohnflaeche).toLocaleString('de-DE')} m²` : '–'
          )}${tdn(euroF(ein?.sollMieteMonat))}${td(eh(ein?.mieterName))}${td(jaNein(ein?.leerstand) || 'nein')}${td(
            abtr.length
              ? abtr
                  .map((m) => eh(`${m.glaeubigerName || 'Bank'} · ${euroF(m.monatsbetrag)}`))
                  .join('<br>')
              : '–'
          )}</tr>`;
        }),
        'klein'
      ) +
      `<p class="summe">Summe Soll-Kaltmiete: <strong>${euroF(einheiten.reduce((x, ein) => x + zahl(ein?.sollMieteMonat), 0))}</strong> · Wohnfläche ${einheiten
        .reduce((x, ein) => x + zahl(ein?.wohnflaeche), 0)
        .toLocaleString('de-DE')} m²</p>`
    : leerHinweis('Keine Wohneinheiten erfasst.');
  const abtrHtml = mietAbtr.length
    ? positionsKarten(
        mietAbtr,
        MIETABTRETUNG_FELDER(immoOpt, gsOpt),
        (m, k) => `Mietabtretung ${k + 1}${m?.einheitNr ? ` · Einheit ${eh(m.einheitNr)}` : ''}`
      )
    : leerHinweis('Keine Mietabtretung erfasst.');
  const verpfHtml = kontoVerpf.length
    ? positionsKarten(
        kontoVerpf,
        KONTOVERPFAENDUNG_FELDER(immoOpt, gsOpt),
        (m, k) => `Kontoverpfändung ${k + 1}`
      )
    : leerHinweis('Keine Kontoverpfändung erfasst.');

  const abt2Html = s.rechte.length
    ? tabelle(
        [
          'lfd. Nr.',
          'Recht',
          'Ampel',
          'Berechtigter',
          'eingetragen',
          'Status',
          'Löschungsbereitschaft',
          'Notiz',
          'Quelle'
        ],
        s.rechte.map((r) => {
          const t = abt2Typ(r?.typ);
          return `<tr>${td(eh(r?.lfdNr))}${td(eh(`${t?.name ?? r?.typ}${t?.legal ? ` (${t.legal})` : ''}`))}${td(
            eh(t?.ampel)
          )}${td(eh(r?.inhaber || r?.berechtigter))}${td(eh(datumDe(r?.datum)))}${td(eh(r?.status || 'eingetragen'))}${td(
            eh(r?.loeschungsbereitschaft)
          )}${td(eh(r?.notiz))}${td(eh(r?.quelle === 'ki' ? 'Grundbuch-KI' : r?.quelle))}</tr>`;
        }),
        'klein'
      )
    : leerHinweis(
        s.abt2Zusatz?.keineRechte
          ? 'Abteilung II: ausdrücklich keine Rechte eingetragen.'
          : 'Keine Rechte in Abt. II erfasst.'
      );

  const fd = liste(s.freiDetail?.detail)[0];
  const freiText = fd
    ? fd.belegt
      ? `${euroF(fd.marktwert)} Marktwert × 80 % = ${euroF(fd.beleihungswert)} − ${euroF(fd.restschuld)} Restschuld = ${euroF(fd.freierSpielraum)} freier Raum`
      : `${euroF(fd.marktwert)} Marktwert × 80 % = ${euroF(fd.beleihungswert)} — Darlehensstand nachtragen`
    : 'ohne Grundschuld kein Sicherungsrahmen';

  return `<div class="objekt">
    <h3 class="objekt-titel">${s.nr}. ${eh(s.adresse)}</h3>
    ${kern}${kpi}
    <h4>Darlehen dieser Immobilie (${s.darlehenObjekt.length})</h4>
    ${darlehenZeilen.length ? tabelle(['Darlehensgeber', 'Konto', 'Art', ['Darlehen', 'n'], ['Restschuld', 'n'], ['Rate', 'n'], 'Sollzins', 'Zinsbindung', 'Grundschuld-Feld / Sicherung'], darlehenZeilen, 'klein') : leerHinweis('Kein Darlehen erfasst.')}
    <h4>Grundschulden (Abt. III) — Rang, Zweckerklärung, Beleg (${s.grundschuldenObjekt.length})</h4>
    ${gsZeilen.length ? tabelle(['Rang', 'Gläubiger', 'Art', ['Nominal', 'n'], 'dingl. Zins', ['kapitalisiert', 'n'], 'SZE', '§ 800 ZPO', 'ZV-Deckung', 'gesicherte Darl.', 'Grundbuch'], gsZeilen, 'klein') : leerHinweis('Keine Grundschuld erfasst.')}
    ${s.grundschuldenObjekt.length ? `<figure class="grafik">${rangfolgeSvg({ marktwert: s.im.marktwert, grundschulden: s.grundschuldenObjekt, kapitalisiert: (g) => gsKapitalisiert(g).kapBetrag })}<figcaption>Rangfolge der Grundschulden gegen den Marktwert (Auslauf nominal ${eh(pz(s.auslaufNom, 0))} · kapitalisiert ${eh(pz(s.auslaufKap, 0))})</figcaption></figure>` : ''}
    <h4>Verknüpfungen Darlehen ↔ Grundschuld (${verknZeilen.length})</h4>
    ${verknZeilen.length ? tabelle(['Darlehen', 'Grundschuld', 'verknüpft über', 'Beleg', 'seit'], verknZeilen, 'klein') : leerHinweis('Keine Verknüpfung erfasst.')}
    ${konflikte.length ? hinweis(konflikte.map((k) => `${k.schwere === 'konflikt' ? '⚠ ' : ''}${eh(k.text)}`).join('<br>')) : ''}
    <h4>Freie Grundschuld / Beleihungsraum</h4><p class="klein-text">${eh(freiText)}${fd?.gsCount ? ` · Sicherungsrahmen der bestehenden Grundschulden ${eh(euroF(fd.sicherungsrahmen))} (zählt nicht zum freien Raum)` : ''}</p>
    <h4>Wohneinheiten & Mietabtretung</h4>${einheitenHtml}${abtrHtml}
    <h4>Kontoverpfändungen</h4>${verpfHtml}
    <h4>Grundbuch Abteilung II</h4>${abt2Html}${s.abt2Zusatz?.kommentar ? `<p class="klein-text">${eh(s.abt2Zusatz.kommentar)}</p>` : ''}
  </div>`;
}

/** 7 · Objekte — Gesamtsituation + je Objekt + Analysen. */
function abschnittObjekte(daten, roh, objekte) {
  const paare = liste(liesPfad(daten, `${P}.darlehenGrundschuld`));
  const immoOpt = immoOptionen(roh.immobilien);
  const gesamt = objektSichtGesamt(objekte);
  const gesamtTab = objekte.length
    ? tabelle(
        [
          'Objekt',
          ['Marktwert', 'n'],
          ['∑ Restschuld', 'n'],
          ['∑ Rate', 'n'],
          'Auslauf (nom/kap)',
          ['Freie GS', 'n'],
          'Darl.',
          'GS',
          'Abt. II'
        ],
        [
          ...objekte.map(
            (z) =>
              `<tr>${td(eh(`${z.nr}. ${z.adresse}`))}${tdn(z.marktwert ? euroF(z.marktwert) : '—')}${tdn(euroF(z.restschuld))}${tdn(
                euroF(z.rate)
              )}${td(z.auslaufKap === null ? 'Marktwert fehlt' : `${z.auslaufNom} % / ${z.auslaufKap} %`)}${tdn(euroF(z.frei))}${td(
                z.anzahlDarlehen
              )}${td(z.anzahlGs)}${td(eh(z.abt2 || '—'))}</tr>`
          ),
          `<tr class="sum">${td('Gesamt')}${tdn(euroF(gesamt.marktwert))}${tdn(euroF(gesamt.restschuld))}${tdn(
            euroF(gesamt.rate)
          )}${td('')}${tdn(euroF(gesamt.frei))}${td(gesamt.darlehen)}${td(gesamt.gs)}${td('')}</tr>`
        ],
        'klein'
      )
    : leerHinweis('Keine Bestandsimmobilien erfasst.');

  const ids = objekte.map((s) => s.im.id);
  const ohneD = darlehenOhneObjekt(roh.immoDarlehen, ids).filter(
    (e) => String(e.eintrag?.immoId ?? '') !== FINANZIERUNGSOBJEKT_ID
  );
  const ohneG = grundschuldenOhneObjekt(roh.grundschulden, ids);
  const ohneHtml =
    ohneD.length || ohneG.length
      ? h3('Darlehen / Grundschulden ohne Objektzuordnung') +
        tabelle(
          ['Art', 'Gläubiger', ['Betrag', 'n'], 'Hinweis'],
          [
            ...ohneD.map(
              (e) =>
                `<tr>${td('Darlehen')}${td(eh(e.eintrag?.geber))}${tdn(euroF(e.eintrag?.restschuldAktuell))}${td('keinem Objekt zugeordnet')}</tr>`
            ),
            ...ohneG.map(
              (e) =>
                `<tr>${td('Grundschuld')}${td(eh(e.eintrag?.glaeubigerName))}${tdn(euroF(e.eintrag?.betrag))}${td('keinem Objekt zugeordnet')}</tr>`
            )
          ],
          'klein'
        )
      : '';

  return (
    h3('Gesamt-Immobiliensituation — Sicherheiten & Kreditanalyse') +
    gesamtTab +
    ohneHtml +
    objekte.map((s) => objektBlock(daten, roh, s, immoOpt, paare)).join('') +
    rangUebersichtHtml(roh.immobilien, roh.vereint?.grundschulden ?? roh.grundschulden) +
    szeAuswertungHtml(
      roh.immobilien,
      roh.vereint?.grundschulden ?? roh.grundschulden,
      roh.vereint?.immoDarlehen ?? [],
      paare
    )
  );
}

/** 8 · Finanzierungsobjekt & Vorhaben (Klassik) + Sicherheiten des FO. */
function abschnittFinanzierungsobjekt(daten, roh) {
  const foDarl = liste(roh.vereint?.immoDarlehen).filter(
    (d) => String(d?.immoId ?? '') === FINANZIERUNGSOBJEKT_ID
  );
  const foGs = liste(liesPfad(daten, FINANZIERUNGSOBJEKT_GRUNDSCHULDEN));
  return (
    finanzierungsObjektBlock(daten) +
    (foDarl.length
      ? h3('Bestehende Darlehen des Finanzierungsobjekts') +
        tabelle(
          ['Darlehensgeber', ['Restschuld', 'n'], ['Rate', 'n']],
          foDarl.map(
            (d) =>
              `<tr>${td(eh(d?.geber))}${tdn(euroF(d?.restschuldAktuell))}${tdn(eurOpt(d?.rate))}</tr>`
          )
        )
      : '') +
    (foGs.length
      ? h3('Grundschulden des Finanzierungsobjekts') +
        tabelle(
          ['Rang', 'Gläubiger', ['Betrag', 'n'], 'SZE'],
          foGs.map(
            (g) =>
              `<tr>${td(eh(g?.rang))}${td(eh(g?.glaeubigerName))}${tdn(euroF(g?.betrag))}${td(belegPl(g?.szVorhanden, 'SZE liegt vor', 'SZE fehlt'))}</tr>`
          )
        )
      : '') +
    h3('Vorhaben und Finanzierungswunsch') +
    vorhabenBlock(daten)
  );
}

/** 9 · Energieverträge, Solaranlagen, Verbraucherverträge. */
function abschnittEnergie(roh, b) {
  const es = b.energieSolar;
  const ev = liste(roh.energieVertraege);
  const evHtml = es.energie.zeilen.length
    ? tabelle(
        ['Art', 'Anbieter', 'Tarif', ['Abschlag / Monat', 'n'], 'Quelle', 'angesetzt'],
        es.energie.zeilen.map(
          (z) =>
            `<tr>${td(eh(z.art))}${td(eh(z.anbieter))}${td(eh(z.tarif))}${tdn(euroF(z.betrag))}${td(eh(z.quelle))}${td(
              z.ansetzen ? 'ja' : `nein — ${eh(z.grund)}`
            )}</tr>`
        )
      ) +
      `<p class="summe">Strom/Gas angesetzt: <strong>${euroF(es.energie.angesetzt)}</strong>${
        es.energie.inLebenshaltungEnthalten
          ? ' (bereits in den Lebenshaltungskosten enthalten)'
          : ''
      }</p>` +
      positionsKarten(
        ev,
        [
          { pfad: 'zaehlernr', label: 'Zählernummer', typ: 'text' },
          { pfad: 'malo', label: 'MaLo', typ: 'text' },
          { pfad: 'vertragsnr', label: 'Vertragsnummer', typ: 'text' },
          { pfad: 'verbrauch', label: 'Verbrauch (kWh/Jahr)', typ: 'text' },
          { pfad: 'beginn', label: 'Beginn', typ: 'datum' },
          { pfad: 'laufzeitende', label: 'Laufzeitende', typ: 'datum' },
          { pfad: 'status', label: 'Status', typ: 'text' }
        ],
        (v, i) => `${eh(v?.anbieter || `Vertrag ${i + 1}`)} — Vertragsdetails`
      )
    : leerHinweis('Keine Energieverträge erfasst.');

  const anlagen = liste(roh.solaranlagen);
  const solarHtml = anlagen.length
    ? anlagen
        .map((a, i) => {
          const ein = es.einordnung.anlagen[i] ?? {};
          const einnahme = [
            ...es.einnahmen.einspeisung.zeilen,
            ...es.einnahmen.gewerbe.zeilen
          ].find((z) => z.index === i);
          const fin = es.finanzierung.zeilen.find((z) => z.index === i);
          const paare = [
            ['Leistung', `${ein.leistungKwp ?? a?.leistungKwp ?? '–'} kWp`],
            ['Steuerliche Einordnung', ein.text],
            ['Grenze', ein.grenzeText],
            ['Inbetriebnahme / Stichtag', datumDe(ein.stichtag)],
            ...(einnahme
              ? [
                  ['Einspeisevergütung / Monat', euroF(einnahme.verguetung)],
                  ...(einnahme.gewinnErfasst ? [['Gewinn / Monat', euroF(einnahme.gewinn)]] : []),
                  ['Bankanerkennung', einnahme.anerkannt ? 'anerkannt' : 'nicht anerkannt'],
                  ['angesetzt', euroF(einnahme.angesetzt)]
                ]
              : []),
            ...(fin
              ? [
                  ['Finanzierung', optionLabel(SOLAR_FINANZIERUNGSARTEN, fin.art) || fin.art],
                  ['Gläubiger', fin.glaeubiger],
                  ['Restschuld', euroF(fin.restschuld)],
                  ['Rate / Monat', euroF(fin.rate)],
                  [
                    'in der Bilanz',
                    fin.verknuepft
                      ? 'über verknüpfte Verbindlichkeit'
                      : fin.abgeloest
                        ? 'abgelöst'
                        : 'Passiva „Solaranlagen-Finanzierung"'
                  ]
                ]
              : [['Finanzierung', 'keine']]),
            ...liste(ein.hinweise).map((h) => ['Hinweis', h])
          ].filter(([, w]) => !leer(w));
          return `<div class="karte"><div class="karte-kopf">${eh(a?.bezeichnung || `Anlage ${i + 1}`)}</div>${kvRaster(paare)}</div>`;
        })
        .join('')
    : leerHinweis('Keine Solaranlagen erfasst.');

  const vv = liste(roh.verbraucherVertraege);
  const vvHtml = vv.length
    ? positionsKarten(
        vv,
        VERBRAUCHERVERTRAG_FELDER,
        (v, i) => `${eh(v?.anbieter || `Vertrag ${i + 1}`)} · ${eh(eurOpt(v?.monatBetrag))} / Monat`
      ) +
      `<p class="summe">Summe Verbraucherverträge / Abos: <strong>${euroF(b.ausgabenDetail.verbraucherAbos)}</strong></p>`
    : leerHinweis('Keine Verbraucherverträge erfasst.');

  return (
    h3('Energieverträge (Strom/Gas)') +
    evHtml +
    h3('Solaranlagen / Photovoltaik') +
    solarHtml +
    h3('Verbraucherverträge / Abos') +
    vvHtml
  );
}

/** 10 · Lebensphasenplanung — Tragfähigkeit über die Phasen. */
function abschnittLebensphasen(daten, regel = null) {
  const wert = regel?.wert ?? null;
  const fall = baueLebensphasenFall(daten, {
    bankLogikName: wert ? String(regel?.bankName ?? '') : '',
    bankLogikStand: wert ? String(regel?.stand ?? '') : ''
  });
  const ergebnis = berechneLebensphasen(fall, wert);
  const warnungen = [...liste(fall.luecken), ...liste(ergebnis.warnungen)];
  const phasen = liste(ergebnis.phasen);
  const zeilen = phasen.map(
    (p) =>
      `<tr>${td(p.nummer)}${td(eh(p.datumDe))}${td(eh(p.ereignis))}${tdn(euroF(p.summeEinkommen))}${tdn(
        euroF(p.summeAusgaben)
      )}${tdn(euroF(p.kapitaldienst))}${td(pz(p.kapitaldienstquote))}${tdn(
        `${p.esVerbleiben < 0 ? '−' : ''}${euroF(Math.abs(p.esVerbleiben))}`
      )}${td(eh(p.ampel?.label || p.ampel?.stufe))}${tdn(euroF(p.restschuldGesamt))}</tr>`
  );
  const unterhalt = liste(ergebnis.annahmen?.unterhalt);
  return {
    html:
      `<div class="lp-kopf">Gesamtbewertung: <strong>${eh(ergebnis.gesamtAmpel?.label ?? '–')}</strong> · Bank-Logik: ${eh(
        wert ? `Prüflogik ${regel?.bankName || 'Bank'}` : 'Standard-Näherung'
      )}${
        ergebnis.annahmen?.parameter?.mindestUeberschuss
          ? ` · Mindestüberschuss ${eh(euroF(ergebnis.annahmen.parameter.mindestUeberschuss))}`
          : ''
      }</div>` +
      `<figure class="grafik">${lebensphasenSvg(phasen, ergebnis.annahmen?.parameter?.mindestUeberschuss)}<figcaption>Lebensphasen-Verlauf — verbleibender Überschuss je Stützstelle</figcaption></figure>` +
      (zeilen.length
        ? tabelle(
            [
              'Nr.',
              'ab',
              'Ereignis',
              ['Einkommen', 'n'],
              ['Ausgaben', 'n'],
              ['Kapitaldienst', 'n'],
              'KD-Quote',
              ['verbleibt', 'n'],
              'Ampel',
              ['Restschuld', 'n']
            ],
            zeilen,
            'klein'
          )
        : leerHinweis('Keine Phasen berechenbar.')) +
      (zeilen.length ? `<p class="klein-text">KD-Quote: ${eh(KDQ_BASIS_TEXT)}</p>` : '') +
      h3('Unterhalts-Enden in der Planung') +
      (unterhalt.length
        ? tabelle(
            ['Unterhalt', ['Betrag', 'n'], 'endet', 'Quelle', 'Grundlage'],
            unterhalt.map(
              (u) =>
                `<tr>${td(eh(u.label))}${tdn(euroF(u.betrag))}${td(eh(datumDe(u.bis) || 'unbefristet'))}${td(eh(u.bisQuelle))}${td(eh(u.grundlage))}</tr>`
            )
          )
        : leerHinweis('Keine Unterhaltsverpflichtung in der Planung.')) +
      (liste(ergebnis.annahmen?.darlehen).length
        ? h3('Darlehen in der Planung') +
          tabelle(
            [
              'Darlehen',
              ['Nominal', 'n'],
              'Sollzins',
              'Zinsbindung',
              'Laufzeitende',
              ['Rate', 'n']
            ],
            ergebnis.annahmen.darlehen.map(
              (d) =>
                `<tr>${td(eh(d.label))}${tdn(euroF(d.nominal))}${td(pz(d.sollzins, 3))}${td(eh(datumDe(d.zinsbindungEnde)))}${td(
                  eh(datumDe(d.laufzeitEnde))
                )}${tdn(euroF(d.rateRegulaer))}</tr>`
            ),
            'klein'
          )
        : '') +
      (warnungen.length
        ? hinweis(
            `<strong>Offene Punkte der Planung:</strong><br>${warnungen.map(eh).join('<br>')}`
          )
        : '') +
      `<p class="klein-text">${eh(LEBENSPHASEN_DISCLAIMER)}</p>`,
    fall,
    ergebnis
  };
}

/** 11 · Zusatzangaben (bankindividuell) — Gruppen werden vom Aufrufer gereicht. */
function abschnittZusatzangaben(daten, gruppen, aufloesen) {
  if (!Array.isArray(gruppen) || typeof aufloesen !== 'function') {
    return leerHinweis('Zusatzangaben-Katalog in dieser Umgebung nicht geladen.');
  }
  const teile = gruppen
    .map((g) => {
      const kontexte =
        g.bereich === 'antragsteller'
          ? [
              { hh: 0, at: 'firstApplicant' },
              { hh: 0, at: 'secondApplicant' }
            ]
          : [{ hh: 0, at: 'firstApplicant' }];
      const paare = kontexte.flatMap((k) =>
        ['felder', 'haushaltFelder'].flatMap((schl) =>
          aufloesen(g, daten, k, schl)
            .map((f) => [
              `${f.label}${kontexte.length > 1 && schl === 'felder' ? ` (${k.at === 'firstApplicant' ? 'AT1' : 'AT2'})` : ''}`,
              feldText(f, liesPfad(daten, f.pfad))
            ])
            .filter(([, t]) => t !== '')
        )
      );
      const uniq = [...new Map(paare.map((p) => [`${p[0]}|${p[1]}`, p])).values()];
      return uniq.length ? `<h4>${eh(g.titel)}</h4>${kvRaster(uniq)}` : '';
    })
    .filter(Boolean);
  return teile.length
    ? teile.join('')
    : leerHinweis('Keine bankindividuellen Zusatzangaben erfasst.');
}

/* ═══════════════════════════════════════════════════════════════════════════
   CSS (EasyFin-Design: Primärblau #0177b3, 14-px-Fließtext)
   ═══════════════════════════════════════════════════════════════════════════ */

function css() {
  return `
${briefbogenCss()}
* { box-sizing: border-box; }
body { font-family: Roboto, 'Helvetica Neue', Arial, sans-serif; color: #1f2933; font-size: 14px; line-height: 1.45; margin: 0; background: #fff; orphans: 3; widows: 3; }
/* Titelblock: 4 mm unter der Kopflinie (Platzhalter = Kopf + 2 mm, dazu 2 mm);
   rechts nur Fall-/Kunden-Nr., EP2, Datum — kompakt, Oberkante bündig mit dem
   Titel (die Firma steht schon im Briefkopf, Martin 01.10.2026). */
.kopf { display: flex; justify-content: space-between; align-items: flex-start; gap: 8mm; margin-top: 2mm; border-bottom: 3px solid #0177b3; padding-bottom: 3mm; margin-bottom: 4mm; break-after: avoid; }
.kopf .titel { font-size: 22px; font-weight: 800; color: #0177b3; line-height: 1.2; }
.kopf .sub { font-size: 13px; color: #64748b; margin-top: 1mm; }
.kopf .meta { font-size: 12px; line-height: 1.45; text-align: right; color: #374151; white-space: nowrap; padding-top: 0.6mm; }
.kopf .meta strong { color: #1f2933; }
/* ── Seitenumbrüche (Martin 01.10.2026: „logisch an die Seitenübergänge angepasst") ──
   Überschrift nie allein am Seitenende; Karten, Kacheln, Grafiken, Tabellen-
   zeilen und Unterschriften nie zerrissen; Tabellenköpfe je Seite wiederholt;
   kurze Abschnitte bleiben beisammen (Klasse .zusammen setzt das Druckskript). */
.sek > h2, h3, h4, .karte-kopf { break-after: avoid-page; page-break-after: avoid; }
.sek > h2 + *, h3 + *, h4 + * { break-before: avoid-page; page-break-before: avoid; }
.sek > h2 + p, .sek > h2 + .lp-kopf, .sek > h2 + .legende, .sek > h2 + .kpi-zeile { break-after: avoid-page; page-break-after: avoid; }
/* Lebensphasenplanung: eigene Seite, Grafik so gedeckelt, dass Grafik + Phasentabelle auf EINE Seite passen (Martin 02.10.2026). */
#sa-lebensphasen { break-before: page; page-break-before: always; }
#sa-lebensphasen .grafik svg { max-height: 72mm; width: auto; max-width: 100%; margin: 0 auto; }
#sa-lebensphasen table.t { font-size: 11px; }
#sa-lebensphasen table.t th, #sa-lebensphasen table.t td { padding: .7mm 1.5mm; }
.sek.zusammen, .karte, .kachel, .grafik, figure, .firmen-svg, .erklaerung, .freigabe, .unterschriften, .inhalt, .bilanz-kpi, .bilanz-ergebnisse, .bilanz-spalten, .bilanz-spalte, .bq-zeile, dl.raster div { break-inside: avoid-page; page-break-inside: avoid; }
/* Die Bilanzkarte darf zwischen KPI-Zeilen, Aktiva/Passiva und Belastungsquote umbrechen — sonst bleibt Seite 1 unter dem Inhaltsverzeichnis leer. */
.bilanz-karte { break-inside: auto; }
.at { break-inside: auto; }
.sek.neue-seite, .objekt.neue-seite { break-before: page; page-break-before: always; }
dl.raster.abk { grid-template-columns: repeat(2, 1fr); font-size: 11.5px; }
dl.raster.abk dt { font-weight: 700; color: #016192; }
.sek.anhang { margin-top: 6mm; }
table { break-inside: auto; }
thead { display: table-header-group; }
tfoot { display: table-footer-group; }
tr, td, th { break-inside: avoid-page; page-break-inside: avoid; }
.bilanz-karte .bilanz-spalten { break-inside: auto; }
/* ── Vermögensbilanz im Pro-Akte-Look (BilanzVollausbau / BilanzBausteine) ── */
.bilanz-karte { border: 1px solid #E2E6EC; border-radius: 10px; overflow: hidden; background: #fff; margin: 2mm 0 3mm; }
.bilanz-kpi { display: grid; grid-template-columns: repeat(4, 1fr); background: #F6F8FA; border-bottom: 1px solid #E2E6EC; }
.bilanz-kpi > div { padding: 3mm 4mm; border-left: 1px solid #E2E6EC; }
.bilanz-kpi > div:first-child { border-left: none; }
.bilanz-kpi .kl { display: flex; align-items: center; gap: 1.5mm; font-size: 11.5px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #9AA3B0; margin-bottom: 1mm; }
.bilanz-kpi .kl svg { width: 11px; height: 11px; flex: none; }
.bilanz-kpi .kw { font-size: 17px; font-weight: 700; letter-spacing: -.01em; color: #1F2937; font-variant-numeric: tabular-nums; white-space: nowrap; }
.bilanz-kpi .kw.amber { color: #b45309; }
.bilanz-ergebnisse { display: grid; grid-template-columns: 1fr 1fr; }
.bilanz-ergebnisse > div { padding: 3mm 4mm; }
.bilanz-ergebnisse > div + div { border-left: 1px solid #E2E6EC; }
.bilanz-ergebnisse .ez { display: flex; justify-content: space-between; align-items: baseline; gap: 2mm; margin-bottom: 2mm; }
.bilanz-ergebnisse .el { font-size: 11.5px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: #5A6A7A; }
.bilanz-ergebnisse .ew { font-size: 19px; font-weight: 800; letter-spacing: -.01em; font-variant-numeric: tabular-nums; white-space: nowrap; }
.bilanz-ergebnisse .balken { height: 2.4mm; border-radius: 1.2mm; background: #EEF2F7; overflow: hidden; }
.bilanz-ergebnisse .balken span { display: block; height: 100%; border-radius: 1.2mm; }
.bilanz-ergebnisse .ef { display: flex; justify-content: space-between; gap: 2mm; margin-top: 1.2mm; font-size: 11.5px; color: #5A6A7A; }
.bilanz-ergebnisse .ef b { font-weight: 700; }
.bilanz-ergebnisse .pos { background: #f0fdf4; } .bilanz-ergebnisse .cf { background: #eff6ff; } .bilanz-ergebnisse .neg { background: #fef2f2; }
.gruen { color: #15803d; } .blau { color: #1d6fbf; } .rot { color: #DC2626; }
.bilanz-spalten { display: grid; grid-template-columns: 1fr 1fr; align-items: stretch; border-top: 1px solid #E2E6EC; margin-bottom: 3.5mm; }
.bilanz-spalte .summe-zeile { margin-top: auto; }
.bilanz-spalte > .bz:last-of-type { margin-bottom: 3mm; }
.bilanz-spalte { padding: 4mm 5mm; display: flex; flex-direction: column; }
.bilanz-spalte + .bilanz-spalte { border-left: 1px solid #E2E6EC; }
.sp-kopf { display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: end; gap: 3mm; border-bottom: 1px solid #E2E6EC; padding-bottom: 2mm; margin-bottom: 3mm; }
.sp-kopf .t { font-size: 15px; font-weight: 700; color: #1A2430; letter-spacing: .01em; }
.sp-kopf .u { font-size: 12px; color: #9AA3B0; }
.sp-kopf .s { font-size: 16px; font-weight: 700; color: #1A2430; white-space: nowrap; font-variant-numeric: tabular-nums; }
.bz { display: grid; grid-template-columns: minmax(0,1fr) auto; column-gap: 3mm; align-items: center; margin-bottom: 2mm; }
.bz .l { font-size: 13.5px; font-weight: 600; color: #374151; display: flex; align-items: center; gap: 1.5mm; }
.bz .l svg { width: 13px; height: 13px; flex: none; }
.bz.leer .l { color: #9CA3AF; }
.bz .w { font-size: 14px; font-weight: 700; color: #1F2937; text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
.bz .uz { grid-column: 1 / -1; font-size: 12px; color: #9AA3B0; margin-top: -1mm; }
.summe-zeile { display: flex; justify-content: space-between; align-items: center; gap: 2mm; margin-top: auto; padding-top: 0; padding: 2.5mm 3.5mm; border-radius: 1.5mm; background: #eff6ff; border-top: 3px solid #0177b3; }
.summe-zeile .l { font-size: 14px; font-weight: 800; color: #016192; }
.summe-zeile .w { font-size: 17px; font-weight: 800; color: #016192; white-space: nowrap; font-variant-numeric: tabular-nums; }
.summe-zeile .w.amber { color: #b45309; }
.ek-box { margin: 0 5mm 4mm; padding: 3mm 3.5mm; border-radius: 1.5mm; display: flex; justify-content: space-between; align-items: baseline; gap: 2mm; }
.ek-box.pos { background: #F6F8FA; border: 1px solid #d1fae5; } .ek-box.neg { background: #fef2f2; border: 1px solid #fca5a5; }
.ek-box .l { font-size: 13px; font-weight: 700; color: #5A6A7A; } .ek-box .u { font-size: 11.5px; color: #9AA3B0; }
.bq-zeile { margin: 0 5mm 4mm; }
.bq-titel { font-size: 11.5px; color: #5A6A7A; margin-bottom: 1.5mm; }
.bq-raster { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; }
.bq { border: 1px solid #E2E6EC; border-radius: 1.5mm; padding: 2.5mm 3.5mm; break-inside: avoid-page; }
.bq.pos { background: #f0fdf4; } .bq.warn { background: #fffbeb; } .bq.neg { background: #fef2f2; }
.bq-kopf { display: flex; justify-content: space-between; align-items: baseline; gap: 2mm; margin-bottom: 1.5mm; }
.bq-l { font-size: 12px; font-weight: 800; letter-spacing: .04em; text-transform: uppercase; color: #5A6A7A; }
.bq-w { font-size: 18px; font-weight: 800; color: #1F2937; font-variant-numeric: tabular-nums; }
.bq-u { font-size: 11px; color: #5A6A7A; margin-top: 1.2mm; line-height: 1.4; }
.ek-box .w { font-size: 17px; font-weight: 700; letter-spacing: -.01em; white-space: nowrap; font-variant-numeric: tabular-nums; }
/* Inhaltsverzeichnis: vier Gruppen in zwei Spalten, je Abschnitt runde Nummern-
   marke (wie .sek .nr), Titel und eine graue Kurzzeile mit Werten aus dem
   Modell (Martin 01.10.2026). Keine Seitenzahlen — Chromium löst Zielzähler
   im Druck nicht auf. */
.inhalt { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm 6mm; font-size: 12.5px; color: #374151; margin: 0 0 5mm; padding: 3mm 4mm; background: #f4f9fc; border-left: 3px solid #0177b3; break-inside: avoid-page; }
.inhalt .iv-gruppe { break-inside: avoid; page-break-inside: avoid; }
.inhalt .iv-gruppe h4 { margin: 0 0 1.5mm; font-size: 11.5px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: #016192; }
.inhalt .iv-eintrag { display: grid; grid-template-columns: 6.5mm 1fr; column-gap: 2mm; align-items: start; margin: 0 0 1.4mm; break-inside: avoid; }
.inhalt .iv-eintrag .nr { display: inline-block; min-width: 6mm; height: 6mm; line-height: 6mm; text-align: center; background: #0177b3; color: #fff; border-radius: 3mm; font-size: 11px; font-weight: 700; padding: 0 1mm; margin-top: .3mm; }
.inhalt .iv-eintrag .nr.anhang { background: #014f78; }
.inhalt .iv-titel { font-weight: 600; color: #1f2933; line-height: 1.3; }
.inhalt .iv-kurz { font-size: 11px; color: #64748b; line-height: 1.35; margin-top: .3mm; }
.sek { margin: 0 0 6mm; }
.sek > h2 { display: flex; align-items: center; gap: 2.5mm; background: #0177b3; color: #fff; font-size: 15px; font-weight: 700; margin: 0 0 3mm; padding: 1.8mm 3mm; border-radius: 1mm; break-after: avoid; }
.sek > h2 .nr { display: inline-block; min-width: 6mm; text-align: center; background: #014f78; border-radius: 3mm; font-size: 12px; padding: 0 1.5mm; }
h3 { font-size: 14px; font-weight: 700; color: #016192; margin: 4mm 0 1.5mm; break-after: avoid; }
h3.objekt-titel { font-size: 15px; border-bottom: 1px solid #0177b3; padding-bottom: 1mm; }
h4 { font-size: 13px; font-weight: 700; color: #374151; margin: 3mm 0 1mm; break-after: avoid; }
.spalten { display: flex; gap: 5mm; }
.spalten > * { flex: 1; min-width: 0; }
.at { border: 1px solid #dbe7ee; border-radius: 1.5mm; padding: 2.5mm 3mm; margin-bottom: 3mm; }
.leer { color: #94a3b8; font-style: italic; margin: 1mm 0 2mm; font-size: 13px; }
table { width: 100%; border-collapse: collapse; }
table.kv { margin-bottom: 1mm; font-size: 13px; }
table.kv th { text-align: left; font-weight: 400; color: #64748b; width: 46%; padding: .8mm 0; vertical-align: top; }
table.kv td { padding: .8mm 0; vertical-align: top; border-bottom: 1px solid #f0f4f7; }
table.liste, table.t { font-size: 12.5px; margin: 1mm 0 2.5mm; }
table.liste th, table.liste td, table.t th, table.t td { border: 1px solid #e2eaef; padding: 1.1mm 1.8mm; text-align: left; vertical-align: top; }
table.liste th, table.t th { background: #eef6fa; color: #016192; font-size: 11.5px; font-weight: 700; }
table.t.klein { font-size: 11.5px; }
table.t.klein th { font-size: 10.5px; }
td.n, th.n { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
tr.sum td { font-weight: 800; background: #f0f7fb; }
tr.ek td { font-weight: 800; background: #f0fdf4; color: #166534; }
tr.unterzeile td { font-size: 11px; color: #64748b; border-top: none; }
tr { break-inside: avoid; }
dl.raster { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1mm 4mm; margin: 1mm 0 2mm; font-size: 12.5px; }
dl.raster div { break-inside: avoid; border-bottom: 1px solid #f0f4f7; padding-bottom: .6mm; }
dl.raster dt { color: #64748b; font-size: 11.5px; }
dl.raster dd { margin: 0; }
.karte { border: 1px solid #dbe7ee; border-radius: 1.5mm; padding: 2mm 3mm; margin: 0 0 2mm; break-inside: avoid; }
.karte-kopf { font-weight: 700; font-size: 13px; color: #1f2933; margin-bottom: 1mm; }
.pl { display: inline-block; font-size: 10.5px; font-weight: 600; border: 1px solid; border-radius: 3px; padding: 0 1.4mm; line-height: 1.5; white-space: nowrap; }
.pl-ja { color: #166534; border-color: #86efac; }
.pl-nein { color: #b91c1c; border-color: #fca5a5; }
.pl-neutral { color: #475569; border-color: #cbd5e1; }
.pl-klassik { color: #92400e; border-color: #fcd34d; }
.pl-pro { color: #014f78; border-color: #7dd3fc; }
.kacheln { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; margin: 2mm 0 3mm; }
.kacheln.zwei { grid-template-columns: 1fr 1fr; }
.kachel { border: 1px solid #dbe7ee; border-radius: 2mm; padding: 2.5mm 3mm; break-inside: avoid; }
.kachel.pos { background: #f0f9ff; } .kachel.neg { background: #fef2f2; } .kachel.ek { background: #f0fdf4; }
.k-label { font-size: 12px; color: #64748b; }
.k-wert { font-size: 19px; font-weight: 800; color: #1f2933; margin: .5mm 0 1mm; font-variant-numeric: tabular-nums; }
.kachel svg { width: 100%; height: auto; }
.kpi-zeile { display: flex; flex-wrap: wrap; gap: 1.5mm 3mm; font-size: 12px; margin: 1mm 0 2mm; }
.kpi-zeile span { border: 1px solid #dbe7ee; border-radius: 3px; padding: .3mm 1.8mm; background: #f8fafc; }
.objekt { margin: 4mm 0 5mm; padding-top: 1mm; }
.grafik { margin: 2mm 0 3mm; break-inside: avoid; }
.grafik svg { width: 100%; height: auto; display: block; }
.grafik figcaption { font-size: 11px; color: #64748b; margin-top: 1mm; }
.summe { font-size: 13px; margin: 0 0 2mm; }
.klein-text { font-size: 11.5px; color: #64748b; }
.hinweis { font-size: 12px; color: #374151; line-height: 1.5; background: #fffbeb; border-left: 3px solid #b45309; padding: 2mm 3mm; margin: 1mm 0 3mm; }
.lp-kopf { font-size: 13px; margin-bottom: 2mm; }
.legende { font-size: 11.5px; color: #475569; margin: 0 0 4mm; }
.erklaerung { margin-top: 4mm; font-size: 12.5px; color: #374151; line-height: 1.55; background: #f4f9fc; border-left: 3px solid #0177b3; padding: 2.5mm 3mm; break-inside: avoid; }
.freigabe { margin-top: 3mm; font-size: 11.5px; color: #92400e; border: 1px dashed #f59e0b; padding: 2mm 3mm; break-inside: avoid; }
.unterschriften { display: flex; gap: 8mm; margin-top: 12mm; break-inside: avoid; }
.unterschriften .feld { flex: 1; }
.unterschriften .linie { border-top: 1px solid #1f2933; margin-top: 14mm; padding-top: 1.2mm; font-size: 12px; color: #64748b; }
.fuss { margin-top: 5mm; padding-top: 2mm; border-top: 1px solid #d8e6ee; font-size: 11px; color: #64748b; }
.firmen-svg svg { width: 100%; height: auto; }
.no-print button { padding: 8px 18px; background: #0177b3; color: #fff; border: none; border-radius: 6px; font-size: 14px; font-weight: 700; cursor: pointer; }
@media print { .no-print { display: none !important; } }
/* Bildschirm: Kennzahl-Etiketten nie mitten im Wort umbrechen. */
@media screen { .bilanz-kpi .kl, .bilanz-ergebnisse .el, .bq-l { overflow-wrap: normal; word-break: normal; letter-spacing: .04em; } }
/* Schmale Bildschirme (Vorschau am Handy): Raster einspaltig, Tabellen waagerecht scrollbar. Druck unberührt. */
@media screen and (max-width: 760px) {
  .kopf { flex-direction: column; gap: 2mm; }
  .kopf .meta { text-align: left; white-space: normal; }
  .inhalt, .bilanz-ergebnisse, .bilanz-spalten, .bq-raster, .spalten, .kacheln.zwei { grid-template-columns: minmax(0, 1fr) !important; display: grid; }
  .bilanz-kpi, .kacheln { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) !important; }
  .inhalt *, .bilanz-karte *, .kpi-zeile * { white-space: normal !important; min-width: 0; }
  .bilanz-kpi .kw, .bilanz-ergebnisse .ew, .summe-zeile .w, .bz .w { font-size: 15px; }
  .bilanz-spalte + .bilanz-spalte, .bilanz-ergebnisse > div + div { border-left: none; border-top: 1px solid #E2E6EC; }
  dl.raster { grid-template-columns: 1fr 1fr; }
  table.t, table.liste { display: block; overflow-x: auto; white-space: nowrap; }
  .bb-leiste button { padding: 7px 12px; font-size: 13px; white-space: nowrap; }
}
${ANALYSE_CSS}
/* Analyseabschnitte (selbstauskunftAnalysen.js) im 14-px-Raster */
.rang-obj h3 { font-size: 13px; }
.hinweis-analysen { font-size: 12px; }
table.t.wide { font-size: 11.5px; }
table.t.wide th, table.t.wide td { border: 1px solid #e2eaef; padding: 1.1mm 1.8mm; }
`;
}

/* ═══════════════════════════════════════════════════════════════════════════
   Modell + Dokument
   ═══════════════════════════════════════════════════════════════════════════ */

/** Abschnittsliste in Druckreihenfolge (IDs sind stabil — Assertions). */
export const SA_VOLL_ABSCHNITTE = [
  ['ueberblick', 'Vermögensbilanz auf einen Blick'],
  ['antragsteller', 'Antragsteller'],
  ['haushalt', 'Haushalt, Kinder & Familienleistungen'],
  ['sozialleistungen', 'Sozialleistungen'],
  ['einkommen', 'Einkommen — Kalkulatoren, Nebeneinkünfte, Renteneintritt'],
  ['einnahmenAusgaben', 'Einnahmen- und Ausgabenbilanz'],
  ['vermoegen', 'Vermögensaufstellung (Aktiva / Passiva)'],
  ['beteiligungen', 'Beteiligungsstruktur — Firmenverflechtung & Bewertung'],
  ['objekte', 'Bestandsimmobilien — Darlehen, Grundschulden & Sicherheiten'],
  ['finanzierungsobjekt', 'Finanzierungsobjekt & Vorhaben'],
  ['energie', 'Energie, Solaranlagen & Verbraucherverträge'],
  ['lebensphasen', 'Lebensphasenplanung — Tragfähigkeit über die Phasen'],
  ['zusatzangaben', 'Zusatzangaben (bankindividuelle Abfragen)'],
  ['bank', 'Bankverbindung']
];

/**
 * Vollständiges Modell der Selbstauskunft: Rechenwerte + HTML je Abschnitt.
 *
 * @param {object} daten   applicantData
 * @param {object} [kontext] { fallNummer, caseId, ep2Nr, kundenNummer, heute,
 *                             zusatzGruppen, zusatzAufloesen }
 */
export function selbstauskunftVollModell(daten = {}, kontext = {}) {
  const d = daten ?? {};
  const roh = leseBilanzDaten(d);
  const b = berechneBilanzVoll(roh);
  const objekteRoh = vereinigeBestandsObjekte(
    liesPfad(d, EP2_BESTAND),
    liesPfad(d, `${P}.objektZusatz`)
  );
  const objekte = objekteRoh.map((im, i) => objektSicht(d, roh, im, i));
  const e = sammleHaushaltsEinkommen(d);
  const kg = calcKindergeldHaushalt(d);
  const at1 = klassikAtName(d, 'households.0.applicants.firstApplicant') || 'Antragsteller 1';
  const at2 = klassikAtName(d, 'households.0.applicants.secondApplicant') || 'Antragsteller 2';

  const sozial = abschnittSozialleistungen(d);
  // Gewählte Prüflogik der Lebensphasenplanung (vom Aufrufer geladen, s.
  // druckeSelbstauskunftVoll) — gilt für Anschlusszeile UND Lebensphasen.
  const lpRegel = kontext?.lebensphasenRegel ?? null;
  const einkommen = abschnittEinkommen(d, e, lpRegel);
  const lp = abschnittLebensphasen(d, lpRegel);
  const inhaber = at1;
  // Bürgschaften stehen vollständig in der Vermögensaufstellung — hier nur die
  // Verflechtungsgrafik und die Bewertung (keine Doppeltabelle).
  const firmenRoh = firmenHtml(
    roh.beteiligungen,
    roh.vereint?.verbindlichkeiten ?? roh.verbindlichkeiten,
    inhaber
  );
  const bueAb = firmenRoh.indexOf('<h3 style="margin-top:4mm">Bürgschaften');
  const firmen =
    bueAb >= 0
      ? `${firmenRoh.slice(0, bueAb)}<p class="klein-text">Bürgschaften (Eventualverbindlichkeiten): siehe Abschnitt Vermögensaufstellung.</p></div>`
      : firmenRoh;

  // Vermögensbilanz exakt im Look der Pro-Akte (BilanzVollausbau: KPI-Zeile,
  // Ergebnis-Kacheln mit Balken, Aktiva | Passiva). Martin 01.10.2026: „die
  // grafische Darstellung der Vermögensübersicht aus der Pro-Akte stärker
  // übernehmen". Werte unverändert aus berechneBilanzVoll.
  const ekPos = b.ekValue >= 0;
  const cfPos = b.cashflow >= 0;
  const ueberblick = `<div class="bilanz-karte">
    <div class="bilanz-kpi">
      ${kpiZelle('Vermögen', IKON.coins, b.gesamtVermoegen > 0 ? euroF(b.gesamtVermoegen) : '–')}
      ${kpiZelle('Einkommen mtl.', IKON.auf, b.gesamtEinkommen > 0 ? euroF(b.gesamtEinkommen) : '–')}
      ${kpiZelle('Ausgaben mtl.', IKON.ab, b.ausgabenGesamt > 0 ? euroF(b.ausgabenGesamt) : '–')}
      ${kpiZelle('Verbindlichkeiten', IKON.bank, b.verbRestschuld > 0 ? euroF(b.verbRestschuld) : '–', 'amber')}
    </div>
    <div class="bilanz-ergebnisse">
      <div class="${ekPos ? 'pos' : 'neg'}">
        <div class="ez"><span class="el">Reinvermögen</span><span class="ew ${ekPos ? 'gruen' : 'rot'}">${eh(
          b.ekHatDaten ? `${b.ekValue < 0 ? '−' : ''}${euroF(Math.abs(b.ekValue))}` : '–'
        )}</span></div>
        ${quotenBalkenSvg({ label: 'EK-Quote', quote: b.ekQuote, positiv: ekPos })}
        <div class="ef"><span>Vermögen − Verbindlichkeiten</span><b class="${ekPos ? 'gruen' : 'rot'}">${
          b.ekQuote == null ? '–' : `EK-Quote ${Math.round(b.ekQuote)} %`
        }</b></div>
      </div>
      <div class="${cfPos ? 'cf' : 'neg'}">
        <div class="ez"><span class="el">Cashflow mtl.</span><span class="ew ${cfPos ? 'blau' : 'rot'}">${eh(
          b.cfHatDaten ? `${b.cashflow >= 0 ? '+' : '−'}${euroF(Math.abs(b.cashflow))}` : '–'
        )}</span></div>
        ${quotenBalkenSvg({ label: 'Sparquote', quote: b.sparQuote, positiv: cfPos })}
        <div class="ef"><span>Einnahmen − Ausgaben</span><b class="${cfPos ? 'blau' : 'rot'}">${
          b.sparQuote == null ? '–' : `Sparquote ${Math.round(b.sparQuote)} %`
        }</b></div>
      </div>
    </div>
    ${bilanzSpalten(roh, b)}
  </div>
    <p class="legende">Beleg: ${plakette('belegt', 'ja')} ${plakette('nicht belegt', 'nein')} ${plakette('Beleg offen', 'neutral')} — „belegt" heißt: Dokument (z. B. Zweckerklärung, Sicherheitenliste) liegt in der Akte vor.</p>`;

  const html = {
    ueberblick,
    antragsteller: abschnittAntragsteller(d),
    haushalt: abschnittHaushaltKinder(d, roh, kg),
    sozialleistungen: sozial.html,
    einkommen: einkommen.html,
    einnahmenAusgaben: abschnittEinnahmenAusgaben(d, roh, b, at1, at2),
    vermoegen: abschnittVermoegen(d, roh, b, objekte),
    beteiligungen: firmen || leerHinweis('Keine Firmenbeteiligungen erfasst.'),
    objekte: abschnittObjekte(d, roh, objekte),
    finanzierungsobjekt: abschnittFinanzierungsobjekt(d, roh),
    energie: abschnittEnergie(roh, b),
    lebensphasen: lp.html,
    zusatzangaben: abschnittZusatzangaben(d, kontext.zusatzGruppen, kontext.zusatzAufloesen),
    bank: bankBlock(d) || leerHinweis('Keine Bankverbindung erfasst.')
  };

  return {
    abschnitte: SA_VOLL_ABSCHNITTE.map(([id, titel], i) => ({
      id,
      nr: i + 1,
      titel,
      html: html[id]
    })),
    werte: {
      roh,
      bilanz: b,
      objekte,
      objekteGesamt: objektSichtGesamt(objekte),
      einkommen: e,
      kindergeld: kg,
      rente: einkommen.rente,
      anschluss: einkommen.anschluss,
      sozialleistungen: sozial.ergebnis,
      lebensphasen: lp.ergebnis,
      lebensphasenFall: lp.fall
    },
    namen: { at1, at2: hatAt(d, 'households.0.applicants.secondApplicant') ? at2 : '' }
  };
}

/**
 * Anhang „Abkürzungen" — Martin 01.10.2026: „auch auf der Selbstauskunft darf
 * kurz eine Erklärung stehen im anhang was SZE ist also ein Abkürzungs-
 * verzeichnis mit erklärung". Nur Kürzel, die im Dokument vorkommen können.
 */
export const SA_ABKUERZUNGEN = [
  [
    'Abt. II / Abt. III',
    'Grundbuch-Abteilungen: II = Lasten und Beschränkungen (z. B. Wohnrecht, Nießbrauch), III = Grundpfandrechte (Grundschulden, Hypotheken)'
  ],
  ['AT1 / AT2', 'Antragsteller 1 / 2 (AT1 = Antragsteller mit dem höheren Einkommen)'],
  ['bAV', 'betriebliche Altersvorsorge'],
  [
    'Beleihungswert',
    'von der Bank angesetzter Wert einer Immobilie, hier pauschal 80 % des Marktwerts'
  ],
  ['BU', 'Berufsunfähigkeitsversicherung'],
  ['BWA', 'Betriebswirtschaftliche Auswertung'],
  ['DRV', 'Deutsche Rentenversicherung'],
  ['EK-Quote', 'Eigenkapitalquote = Reinvermögen ÷ Summe Aktiva'],
  ['EP2', 'Europace-Plattform (Vorgangsnummer der Finanzierungsplattform)'],
  [
    'Freie GS / freier Beleihungsraum',
    'Beleihungswert abzüglich Restschuld der bestehenden Darlehen — nachrichtlich, kein Vermögen'
  ],
  [
    'GbR / GmbH / HRB',
    'Gesellschaft bürgerlichen Rechts / Gesellschaft mit beschränkter Haftung / Handelsregister Abteilung B (Registernummer)'
  ],
  ['GS', 'Grundschuld'],
  ['kap.', 'kapitalisierter dinglicher Zins der Grundschuld (§ 10 Abs. 1 Nr. 4 ZVG)'],
  ['KV / PV', 'Kranken- / Pflegeversicherung (Abzüge auf die Rente)'],
  ['LV / RV / RKW', 'Lebensversicherung / Rentenversicherung / Rückkaufswert'],
  ['NAV', 'Nettoinventarwert (Substanzwert einer Beteiligung)'],
  [
    'Rang',
    'Rangstelle der Grundschuld im Grundbuch — bestimmt die Reihenfolge der Befriedigung bei Verwertung'
  ],
  ['Reinvermögen', 'Summe Aktiva − Summe Passiva'],
  ['Sparquote', 'Cashflow ÷ Einnahmen pro Monat'],
  [
    'SZE',
    'Sicherungszweckerklärung — regelt, welche Forderungen eine Grundschuld sichert („eng" = nur das benannte Darlehen, „weit" = alle Forderungen der Bank)'
  ],
  [
    'ZV / ZV-Deckung',
    'Zwangsvollstreckung / rechnerische Deckung der Grundschuld aus dem Verwertungserlös'
  ],
  ['§ 800 ZPO', 'Unterwerfung unter die sofortige Zwangsvollstreckung in das Grundstück']
];

function abkuerzungenHtml() {
  return `<section class="sek anhang zusammen" id="sa-abkuerzungen"><h2><span class="nr">A</span>Anhang — Abkürzungen</h2>
<dl class="raster abk">${SA_ABKUERZUNGEN.map(([k, v]) => `<div><dt>${eh(k)}</dt><dd>${eh(v)}</dd></div>`).join('')}</dl></section>`;
}

/** Vier Gruppen des Inhaltsverzeichnisses (Abschnitts-IDs in Druckreihenfolge). */
export const SA_INHALT_GRUPPEN = [
  {
    titel: 'Personen & Haushalt',
    ids: ['ueberblick', 'antragsteller', 'haushalt', 'sozialleistungen']
  },
  {
    titel: 'Einkommen & Bilanz',
    ids: ['einkommen', 'einnahmenAusgaben', 'vermoegen', 'beteiligungen']
  },
  { titel: 'Immobilien & Sicherheiten', ids: ['objekte', 'finanzierungsobjekt', 'energie'] },
  { titel: 'Planung & Sonstiges', ids: ['lebensphasen', 'zusatzangaben', 'bank', 'anhang'] }
];

/** Betrag kurz: ab 1 Mio. „9,5 Mio. €", sonst euroF. */
function kurzEuro(wert) {
  const v = Number(wert) || 0;
  if (Math.abs(v) >= 1e6) {
    return `${(v / 1e6).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Mio. €`;
  }

  return euroF(v);
}

const mehrzahl = (n, ein, viele) => `${n} ${n === 1 ? ein : viele}`;

/**
 * Inhaltsverzeichnis als Daten (reine Funktion): vier Gruppen, je Abschnitt
 * Nummer, Titel und eine Kurzzeile mit Werten aus dem Modell — nur was das
 * Modell hergibt, sonst bleibt die Kurzzeile leer. Martin 01.10.2026.
 *
 * @param {ReturnType<typeof selbstauskunftVollModell>} modell
 * @returns {Array<{titel:string, eintraege:Array<{id:string, nr:string, titel:string, kurz:string}>}>}
 */
export function inhaltsverzeichnis(modell) {
  const w = modell?.werte ?? {};
  const b = w.bilanz ?? {};
  const roh = w.roh ?? {};
  const namen = modell?.namen ?? {};
  const objekte = liste(w.objekte);
  const og = w.objekteGesamt ?? {};
  const e = w.einkommen ?? {};
  const lp = w.lebensphasen ?? {};
  const kg = w.kindergeld ?? {};
  const sozial = liste(w.sozialleistungen);
  const quoten = b.gesamtEinkommen ? belastungsquoten(b) : [];
  const quote = (q) =>
    q && q.einnahmen > 0
      ? `${q.quote.toLocaleString('de-DE', { maximumFractionDigits: 0 })} %`
      : '';
  const q1 = quote(quoten[0]);
  const q2 = quote(quoten[1]);
  const teile = (arr) => arr.filter(Boolean).join(' · ');

  const kurz = {
    ueberblick: teile([
      b.ekHatDaten
        ? `Reinvermögen ${b.ekValue < 0 ? '−' : ''}${kurzEuro(Math.abs(b.ekValue))}`
        : '',
      b.ekQuote != null ? `EK-Quote ${Math.round(b.ekQuote)} %` : '',
      b.cfHatDaten
        ? `Cashflow ${b.cashflow >= 0 ? '+' : '−'}${euroF(Math.abs(b.cashflow))}/Monat`
        : ''
    ]),
    antragsteller: teile([
      mehrzahl(namen.at2 ? 2 : 1, 'Antragsteller', 'Antragsteller'),
      [namen.at1, namen.at2].filter(Boolean).join(' und ')
    ]),
    haushalt: teile([
      Array.isArray(kg.detail) && kg.detail.length
        ? mehrzahl(kg.detail.length, 'Kind mit Kindergeld', 'Kinder mit Kindergeld')
        : '',
      Number(kg.total) > 0 ? `Kindergeld ${euroF(kg.total)}/Monat` : '',
      e.elterngeldAktiv === true && Number(e.elterngeldTotal) > 0
        ? `Elterngeld ${euroF(e.elterngeldTotal)}/Monat`
        : ''
    ]),
    sozialleistungen: teile([
      sozial.filter((z) => z?.status === 'erfasst').length
        ? mehrzahl(sozial.filter((z) => z?.status === 'erfasst').length, 'erfasst', 'erfasst')
        : '',
      sozial.filter((z) => z?.status === 'empfohlen').length
        ? mehrzahl(sozial.filter((z) => z?.status === 'empfohlen').length, 'empfohlen', 'empfohlen')
        : ''
    ]),
    einkommen: teile([
      b.gesamtEinkommen > 0 ? `Haushaltseinkommen ${euroF(b.gesamtEinkommen)}/Monat` : '',
      liste(e.nebenbesch).length
        ? mehrzahl(liste(e.nebenbesch).length, 'Nebenbeschäftigung', 'Nebenbeschäftigungen')
        : '',
      w.anschluss?.vorhanden ? `Anschlussrate ${euroF(w.anschluss.rate)}` : ''
    ]),
    einnahmenAusgaben: teile([
      b.gesamtEinkommen > 0 ? `Einnahmen ${euroF(b.gesamtEinkommen)}` : '',
      b.ausgabenGesamt > 0 ? `Ausgaben ${euroF(b.ausgabenGesamt)}` : '',
      q1 && q2 ? `Belastungsquote ${q1} / ${q2}` : q1 ? `Belastungsquote ${q1}` : ''
    ]),
    vermoegen: teile([
      b.gesamtVermoegen > 0 ? `Aktiva ${kurzEuro(b.gesamtVermoegen)}` : '',
      b.verbRestschuld > 0 ? `Passiva ${kurzEuro(b.verbRestschuld)}` : ''
    ]),
    beteiligungen: liste(roh.beteiligungen).length
      ? teile([
          mehrzahl(liste(roh.beteiligungen).length, 'Beteiligung', 'Beteiligungen'),
          Number(b.aktiva?.beteilig) > 0 ? `Anteilswerte ${kurzEuro(b.aktiva.beteilig)}` : ''
        ])
      : '',
    objekte: objekte.length
      ? teile([
          mehrzahl(objekte.length, 'Objekt', 'Objekte'),
          Number(og.darlehen) > 0 ? mehrzahl(og.darlehen, 'Darlehen', 'Darlehen') : '',
          Number(og.gs) > 0 ? mehrzahl(og.gs, 'Grundschuld', 'Grundschulden') : '',
          Number(og.marktwert) > 0 ? `Marktwert ${kurzEuro(og.marktwert)}` : ''
        ])
      : '',
    finanzierungsobjekt: teile([
      Number(b.foImmoRaten) > 0 ? `Rate ${euroF(b.foImmoRaten)}/Monat` : '',
      liste(roh.vereint?.immoDarlehen).filter(
        (d) => String(d?.immoId ?? '') === FINANZIERUNGSOBJEKT_ID
      ).length
        ? 'bestehende Darlehen'
        : ''
    ]),
    energie: teile([
      liste(b.energieSolar?.energie?.zeilen).length
        ? mehrzahl(b.energieSolar.energie.zeilen.length, 'Energievertrag', 'Energieverträge')
        : '',
      liste(roh.solaranlagen).length
        ? mehrzahl(liste(roh.solaranlagen).length, 'Solaranlage', 'Solaranlagen')
        : '',
      liste(roh.verbraucherVertraege).length
        ? mehrzahl(
            liste(roh.verbraucherVertraege).length,
            'Verbrauchervertrag',
            'Verbraucherverträge'
          )
        : ''
    ]),
    lebensphasen: teile([
      liste(lp.phasen).length
        ? mehrzahl(liste(lp.phasen).length, 'Lebensphase', 'Lebensphasen')
        : '',
      lp.gesamtAmpel?.label ? `Gesamt: ${lp.gesamtAmpel.label}` : ''
    ]),
    zusatzangaben: '',
    bank: '',
    anhang: mehrzahl(SA_ABKUERZUNGEN.length, 'Abkürzung', 'Abkürzungen')
  };

  const abschnitte = liste(modell?.abschnitte);
  const eintrag = (id) => {
    if (id === 'anhang') {
      return { id, nr: 'A', titel: 'Anhang — Abkürzungen', kurz: kurz.anhang };
    }
    const a = abschnitte.find((x) => x.id === id);
    if (!a) return null;

    return { id, nr: String(a.nr), titel: a.titel, kurz: kurz[id] ?? '' };
  };

  return SA_INHALT_GRUPPEN.map((g) => ({
    titel: g.titel,
    eintraege: g.ids.map(eintrag).filter(Boolean)
  }));
}

/** HTML des Inhaltsverzeichnisses (zwei Spalten, Gruppen links/rechts). */
function inhaltsverzeichnisHtml(modell) {
  const gruppen = inhaltsverzeichnis(modell).map(
    (g) =>
      `<div class="iv-gruppe"><h4>${eh(g.titel)}</h4>${g.eintraege
        .map(
          (x) =>
            `<div class="iv-eintrag"><span class="nr${x.nr === 'A' ? ' anhang' : ''}">${eh(
              x.nr
            )}</span><div><div class="iv-titel">${eh(x.titel)}</div>${
              x.kurz ? `<div class="iv-kurz">${eh(x.kurz)}</div>` : ''
            }</div></div>`
        )
        .join('')}</div>`
  );

  return `<div class="inhalt">${gruppen.join('')}</div>`;
}

/**
 * Druckskript: misst nach dem Laden die Abschnitte und setzt Umbruch-Klassen,
 * die CSS allein nicht entscheiden kann.
 *   · .zusammen  — Abschnitt kürzer als 45 % der Seitenhöhe → nie zerreißen
 *   · .neue-seite — großer Abschnitt mit Grafik/Bilanz, der sonst in den
 *                   letzten 22 % einer Seite beginnen würde → auf neue Seite
 * Die Messung läuft im Druckfenster (Bildschirm-Layout ≈ Druckbreite, body ist
 * auf 210 mm begrenzt). Ohne Skript (Node, Assertions) gelten nur die CSS-Regeln.
 */
function umbruchSkript() {
  return `<script>
(function () {
  function anpassen() {
    var mm = 96 / 25.4, seite = 297 * mm - (36 + 22) * mm; // Nutzhöhe A4 ohne Kopf-/Fußzone
    var kurz = seite * 0.45;
    // Kurze Tabellen (< 40 % Seite) nie zerreißen — sonst bleibt ein Tabellenkopf allein am Seitenende.
    document.querySelectorAll('table').forEach(function (t) {
      t.style.breakInside = t.getBoundingClientRect().height < seite * 0.4 ? 'avoid' : 'auto';
    });
    // Abschnitte: kurz (< 45 % Seite) → beisammen; alles andere entscheidet CSS
    // (break-after: avoid an Überschriften, break-inside: avoid an Karten/Grafiken).
    // Bewusst KEINE Positionsschätzung mehr: Bildschirm- und Druckfluss weichen ab,
    // geschätzte Seitenpositionen erzeugten leere Seiten (Abnahme 02.10.2026).
    document.querySelectorAll('section.sek').forEach(function (s) {
      s.classList.remove('zusammen', 'neue-seite');
      if (s.getBoundingClientRect().height < kurz) s.classList.add('zusammen');
    });
    // Bestandsobjekte: kurze Objekte beisammen, lange dürfen umbrechen.
    document.querySelectorAll('.objekt').forEach(function (o) {
      o.classList.remove('neue-seite');
      o.style.breakInside = o.getBoundingClientRect().height < kurz ? 'avoid' : 'auto';
    });
  }
  window.addEventListener('load', anpassen);
  window.addEventListener('beforeprint', anpassen);
})();
</script>`;
}

/**
 * Komplettes Druck-HTML der vollständigen Selbstauskunft.
 * @param {object} daten applicantData
 * @param {object} [kontext] siehe selbstauskunftVollModell — zusätzlich
 *                 { absender, logoDataUrl, basis } für den Briefbogen
 */
export function baueSelbstauskunftVollHtml(daten, kontext = {}) {
  const m = selbstauskunftVollModell(daten, kontext);
  const heuteDatum = kontext.heute ? new Date(kontext.heute) : new Date();
  const heute = heuteDatum.toLocaleDateString('de-DE', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  const fallNr = kontext.fallNummer || kontext.caseId || '–';
  const metaZeilen = [
    `Fall-Nr.: <strong>${eh(fallNr)}</strong>`,
    kontext.kundenNummer ? `Kunden-Nr.: <strong>${eh(kontext.kundenNummer)}</strong>` : '',
    kontext.ep2Nr ? `EP2: ${eh(kontext.ep2Nr)}` : '',
    `Erstellt am ${eh(heute)}`
  ].filter(Boolean);
  const fussLinks = [
    'Selbstauskunft (vollständig)',
    `Fall ${fallNr}`,
    kontext.kundenNummer ? `Kunde ${kontext.kundenNummer}` : '',
    m.namen.at1,
    heute
  ]
    .filter(Boolean)
    .join(' · ');

  const sektionen = m.abschnitte
    .map(
      (a) =>
        `<section class="sek" id="sa-${a.id}" data-abschnitt="${a.id}"><h2><span class="nr">${a.nr}</span>${eh(
          a.titel
        )}</h2>${a.html && String(a.html).trim() ? a.html : leerHinweis()}</section>`
    )
    .join('\n');

  // Absender/Logo: aus dem Kontext (druck/absender.js lädt Profil + Partner-
  // logo); ohne Kontext der bisherige Rückfall — mandantenfähig, nichts geraten.
  const absender = kontext.absender ?? {
    firma: KH24_ABSENDER.firma,
    name: KH24_ABSENDER.name,
    plzOrt: KH24_ABSENDER.plzOrt,
    email: KH24_ABSENDER.email
  };
  const basis = String(kontext.basis ?? '');

  return `<!doctype html><html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Selbstauskunft ${eh(fallNr)} — ${eh(m.namen.at1)}</title>
<style>${css()}</style></head><body>
<div class="no-print bb-leiste"><span class="bb-leiste-titel">Selbstauskunft · ${eh(
    [m.namen.at1, m.namen.at2].filter(Boolean).join(' und ')
  )}</span><button onclick="window.print()" type="button">Als PDF speichern / drucken</button></div>
${briefbogenSeite({
  kopf: briefbogenKopf({ absender, logoDataUrl: kontext.logoDataUrl ?? '', basis }),
  fuss: briefbogenFuss({ text: fussLinks, basis }),
  inhalt: `<div class="kopf">
  <div>
    <div class="titel">Selbstauskunft zur Immobilienfinanzierung</div>
    <div class="sub">Vollständige Fassung — alle Angaben und Analysen der Pro-Akte inkl. Grafiken und Vermögensaufstellung</div>
    <div class="sub">${eh([m.namen.at1, m.namen.at2].filter(Boolean).join(' und '))}</div>
  </div>
  <div class="meta">${metaZeilen.map((z) => `<div>${z}</div>`).join('')}</div>
</div>
${inhaltsverzeichnisHtml(m)}
${sektionen}
<div class="erklaerung"><strong>Enthaltene Analysen:</strong> ${eh(SELBSTAUSKUNFT_ANALYSE_HINWEIS)}</div>
<div class="erklaerung"><strong>Erklärung:</strong> ${eh(SELBSTAUSKUNFT_ERKLAERUNG)}</div>
<div class="unterschriften">
  <div class="feld"><div class="linie">Ort, Datum</div></div>
  <div class="feld"><div class="linie">Unterschrift ${eh(m.namen.at1)}</div></div>
  ${m.namen.at2 ? `<div class="feld"><div class="linie">Unterschrift ${eh(m.namen.at2)}</div></div>` : ''}
</div>
<div class="hinweis-analysen klein-text" style="margin-top:4mm">${eh(SA_DISCLAIMER)}</div>
${abkuerzungenHtml()}
<div class="freigabe">${eh(SELBSTAUSKUNFT_FREIGABE_HINWEIS)}</div>
<div class="fuss">${eh(SELBSTAUSKUNFT_FOOTER(heute))} · Fall ${eh(fallNr)}</div>
`
})}
${umbruchSkript()}
</body></html>`;
}

/**
 * Öffnet die vollständige Selbstauskunft im Druckfenster.
 *
 * WICHTIG: `fenster` im Klick-Handler per window.open('', '_blank', …) öffnen
 * und durchreichen (Popup-Blocker). Ohne Fenster druckt ein unsichtbares iframe.
 * `laden` (optional): async () => ({ daten, kontext }) — für Einstiege, die den
 * Fall erst nach dem Klick laden (Leads-Liste). Das Fenster steht dann schon.
 *
 * @returns {Promise<{ok:boolean, fallback?:boolean, fehler?:string}>}
 */
export async function druckeSelbstauskunftVoll({
  daten,
  kontext = {},
  fenster = null,
  laden = null
} = {}) {
  const w =
    fenster ??
    (typeof window !== 'undefined' ? window.open('', '_blank', 'width=1000,height=1100') : null);
  if (w) {
    try {
      w.document.open();
      w.document.write(
        '<!doctype html><meta charset="utf-8"><title>Selbstauskunft</title><p style="font:14px Roboto,Arial,sans-serif;padding:24px">Selbstauskunft wird erstellt …</p>'
      );
    } catch {
      /* Fenster ggf. nicht beschreibbar */
    }
  }
  let dokument = '';
  try {
    // Absender + Firmenlogo des Vermittlers (Briefbogen) — parallel zum Fall;
    // schlägt die Route fehl, druckt der Rückfall (ladeAbsender wirft nie).
    const absenderLauf =
      typeof window !== 'undefined'
        ? import('../../druck/absender').then((m) => m.ladeAbsender()).catch(() => null)
        : Promise.resolve(null);
    const q = typeof laden === 'function' ? await laden() : { daten: await daten, kontext: {} };
    const a = await absenderLauf;
    const briefbogen = a
      ? { absender: a.absender, logoDataUrl: a.logoDataUrl, basis: window.location.origin }
      : {};
    const k = { ...briefbogen, ...kontext, ...(q?.kontext ?? {}) };
    // Gewählte Prüflogik der Lebensphasenplanung nachladen (best effort):
    // ohne sie fiele die Selbstauskunft auf die Standard-Näherung zurück.
    if (!k.lebensphasenRegel && lebensphasenRegelGewaehlt(q?.daten ?? {})) {
      try {
        k.lebensphasenRegel = gewaehlteLebensphasenLogik(
          q?.daten ?? {},
          await lebensphasenLogikenLaden()
        );
      } catch {
        /* Standard-Näherung, Hinweis im Dokument */
      }
    }
    dokument = baueSelbstauskunftVollHtml(q?.daten ?? {}, k);
  } catch (fehler) {
    const text = String(fehler?.message ?? fehler);
    if (w) {
      try {
        w.document.open();
        w.document.write(
          `<!doctype html><meta charset="utf-8"><p style="font:14px Arial;padding:24px;color:#b91c1c">Die Selbstauskunft konnte nicht erstellt werden: ${eh(text)}</p>`
        );
        w.document.close();
      } catch {
        /* ignorieren */
      }
    }
    return { ok: false, fehler: text };
  }

  if (!w) {
    if (typeof document === 'undefined') return { ok: false };
    const f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
    document.body.appendChild(f);
    f.contentDocument.open();
    f.contentDocument.write(dokument);
    f.contentDocument.close();
    setTimeout(() => {
      try {
        f.contentWindow.focus();
        f.contentWindow.print();
      } catch {
        /* Druck nicht möglich — Nutzer muss Popups erlauben */
      }
      setTimeout(() => f.remove(), 60000);
    }, 400);
    return { ok: true, fallback: true };
  }
  try {
    w.document.open();
  } catch {
    /* frisch geöffnetes Fenster */
  }
  w.document.write(dokument);
  w.document.close();
  setTimeout(() => {
    try {
      w.focus();
    } catch {
      /* optional */
    }
  }, 200);
  return { ok: true };
}

/** Kontextfelder aus Falldaten der Suite (loanBasicInfo) — nichts geraten. */
export function selbstauskunftKontext({ loanBasicInfo, caseId, ep2Nr, kundenNummer, daten } = {}) {
  return {
    // Fall-Nr. = applicationNumber (z. B. 102398); EP2-Vorgang = basicInfo.caseId
    // (so auch in der Fallseite: ep2Nr={loanBasicInfo?.caseId}). Die Kunden-Nr.
    // steht nicht in den Falldaten — sie wird nur gedruckt, wenn ein Aufrufer
    // sie ausdrücklich mitgibt.
    fallNummer: String(
      loanBasicInfo?.applicationNumber || daten?.applicationNumber || caseId || ''
    ),
    caseId: String(caseId || ''),
    ep2Nr: String(ep2Nr || loanBasicInfo?.caseId || ''),
    kundenNummer: String(kundenNummer || '')
  };
}
