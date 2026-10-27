// ─────────────────────────────────────────────────────────────────────────────
// Nassauische Sparkasse (Naspa) — Mietenverzeichnis, Formular 000713
// (Fassung Okt. 2021), je vermietetem Objekt ein PDF.
//
// Der Vordruck kam am 02.10.2026 von der Naspa (Private Banking-Center
// Main-Taunus) als Blanko-Export aus OSPlus. Er ist ein dynamisches XFA-PDF wie
// die Sparkassen-Selbstauskunft; befüllt wird das datasets-Paket über
// server/pdf/xfaBefuellung.js.
//
// Gleiche Bauart wie sparkassenAnlagen.js: reine Datenschicht, JSX-frei (läuft
// in API-Route und Assertions), Objekte/Eigentümer/Anschrift aus DERSELBEN
// Lesestelle (bestandsImmobilien, objektEigentuemer, objektAnschrift).
//
// GRUNDREGEL: nichts raten. Fehlt eine Angabe, bleibt das Feld leer und steht in
// `luecken`. Insbesondere die beiden Schlussfragen werden nur dann angekreuzt,
// wenn der Fall es BELEGT — „nicht erfasst" ist kein „Nein".
//
// ── FELDBINDUNG DES VORDRUCKS (aus dem XFA-template) ────────────────────────
//   OBJEKT, KIZEILE21 (Eigentümer), KONTONR, IBAN1 (Mietkonto, nicht Naspa),
//   SummemtlNettomiete, davonGewerblMieten, MIETEN, BAUKOSTENZUSCHUESSE,
//   ORTDATUM, UNTERSCHRIFTKLAR1, NameKind2 (Erläuterungen, Seite 2)
//   Tabelle: Teilbaum `Mieter` bindet an PMSDATA.Mieter[*], seine Felder
//   ABSOLUT an PMSDATA.LfdNr[*], MieterName[*], BezeichWohn[*], Stockwerk[*],
//   Groesse[*], Mietverh[*], mtlUmlage[*], mtlNettomiete[*] sowie die
//   Ankreuzfelder KRVermMoeb[*], KRVermaufZeit[*], KRStellplatz[*] (an = 1,
//   aus = 0) → flache Parallelliste, siehe setzeParallelListe().
//
// ── VORLAGENFALLE Schlussfragen ─────────────────────────────────────────────
// In beiden Ja/Nein-Gruppen sind die Werte im Vordruck VERTAUSCHT: das
// Kästchen mit der Beschriftung „Ja (Erläuterungen …)" hat den Wert `NEIN`,
// das Kästchen „Nein" den Wert `JA`. Wer `JA` schreibt, kreuzt sichtbar „Nein"
// an. Deshalb läuft jedes Kreuz über KREUZ_SICHTBAR.
// ─────────────────────────────────────────────────────────────────────────────
import { liesPfad } from '../../feldWerkzeuge';
import { datumDe } from '../dokumente-abschluss/selbstauskunftDaten';
import { objektAnschrift } from './sparkassenAnlagen';
import { bestandsImmobilien, objektEigentuemer } from './sparkassenFormular';

const txt = (v) => (v === undefined || v === null ? '' : String(v).trim());

/** Erster belegter Wert aus mehreren möglichen Feldnamen. */
const ausFeldern = (obj, felder) => {
  for (const f of felder) {
    const w = obj?.[f];
    if (w !== undefined && w !== null && String(w).trim() !== '') return w;
  }

  return '';
};

/** Datenwert der Schlussfragen für das SICHTBARE Kreuz (siehe Kopf). */
export const KREUZ_SICHTBAR = { ja: 'NEIN', nein: 'JA' };

/** Ablage der Vorlage in public/formulare. */
export const NASPA_VORLAGE = 'mietenverzeichnis-naspa.pdf';

/**
 * Knotenpräfixe dieses Exports, die Personen-/Archivdaten der Naspa-Sitzung
 * tragen (Sachbearbeiter, Legitimationsprüfer, Geschäftszeichen, Ort/Datum der
 * Filiale). Die allgemeinen Fremddaten (Erfasser, Archivschlüssel, Barcodes,
 * IBAN …) leert xfaBefuellung.js ohnehin. Die INSTITUTSdaten der Naspa bleiben
 * stehen — es ist ihr Vordruck.
 */
export const NASPA_ZU_LEEREN = [
  'BERATER',
  'MANBERATER',
  'SACHBEARBEITER',
  'LEGI',
  'LEGG',
  'DEBUG_VAR_ROLLE',
  'VORNAMEDB',
  'NACHNAMEDB',
  'PERSONNR',
  'GESCHAEFTSZEICH',
  'DIKTATGESCHAEFTSZEICHEN',
  'OENAME',
  'OENUMMER',
  'OEGS',
  'OEORT',
  'OEPLZORT',
  'OESTRASSE',
  'GESCHAEFTSSTELLE',
  'ORTDATUM',
  'SPKDATUM',
  'AKTUELLESDATUM',
  'UHRZEIT'
];

/** Volle Euro (Spaltenkopf „volle EUR"); 0 und Unbrauchbares bleiben leer. */
export function volleEuro(v) {
  const n = Number(v);
  if (!Number.isFinite(n) || n === 0) return '';

  return String(Math.round(n));
}

/** Fläche mit deutschem Komma, ohne Einheit (Spaltenkopf „in qm"). */
export function qm(v) {
  const n = Number(String(v ?? '').replace(',', '.'));
  if (!Number.isFinite(n) || n === 0) return '';

  return String(Math.round(n * 100) / 100).replace('.', ',');
}

const istJa = (v) => v === true || ['ja', 'true', '1', 'j'].includes(txt(v).toLowerCase());

const GEWERBLICH = /gewerb|büro|buero|laden|praxis|lager|halle|gastro/i;

/**
 * Einheiten eines Objekts in Vordruckform. Liest BEIDE Namensschemata: das
 * Einheiten-Modul der Pro-Bilanz (einheitNr/lage/wohnflaeche/sollMieteMonat/
 * mieterName/leerstand) und die ältere Form (nr/mieter/kaltmiete/nebenkosten).
 * Ohne Einheitenliste entsteht EINE Zeile mit der Gesamtmiete des Objekts —
 * eine Aufteilung auf Wohnungen wird nicht erfunden.
 */
export function mieterZeilen(objekt) {
  const erfasst = Array.isArray(objekt?.einheiten) ? objekt.einheiten : [];

  if (erfasst.length) {
    return erfasst.map((e, i) => {
      const leer = istJa(e?.leerstand) || txt(e?.status) === 'leer';
      const nr = txt(ausFeldern(e, ['einheitNr', 'nr', 'nummer', 'einheit']));
      const nutzung = txt(ausFeldern(e, ['bezeichnung', 'nutzung', 'nutzungsart', 'art']));
      const seit = datumDe(ausFeldern(e, ['mietbeginn', 'seit', 'beginn']));
      const bis = datumDe(ausFeldern(e, ['befristetBis', 'mietendeBefristet', 'zeitmieteBis']));

      return {
        quelle: 'einheit',
        gewerblich: GEWERBLICH.test(nutzung),
        leer,
        miete: leer
          ? 0
          : Number(ausFeldern(e, ['sollMieteMonat', 'kaltmiete', 'nettokaltmiete', 'miete'])) || 0,
        zeile: {
          LfdNr: String(i + 1),
          MieterName: leer ? 'Leerstand' : txt(ausFeldern(e, ['mieterName', 'mieter', 'name'])),
          BezeichWohn: nutzung || (nr ? `Einheit ${nr}` : ''),
          Stockwerk: txt(ausFeldern(e, ['lage', 'geschoss', 'etage', 'stockwerk'])),
          Groesse: qm(ausFeldern(e, ['wohnflaeche', 'flaeche', 'mietflaeche'])),
          Mietverh: [seit && `seit ${seit}`, bis && `bis ${bis}`].filter(Boolean).join('\n'),
          mtlUmlage: leer
            ? ''
            : volleEuro(
                ausFeldern(e, ['sollNkVorauszahlungMonat', 'nk', 'nebenkosten', 'vorauszahlung'])
              ),
          mtlNettomiete: leer
            ? ''
            : volleEuro(ausFeldern(e, ['sollMieteMonat', 'kaltmiete', 'nettokaltmiete', 'miete'])),
          KRVermMoeb: istJa(e?.moebliert) ? '1' : '0',
          KRVermaufZeit: istJa(e?.befristet) || bis ? '1' : '0',
          KRStellplatz: istJa(e?.stellplatz) ? '1' : '0'
        }
      };
    });
  }

  const miete = Number(objekt?.mieteinnahmen) || 0;
  if (!miete) return [];

  return [
    {
      quelle: 'objekt',
      gewerblich: false,
      leer: false,
      miete,
      zeile: {
        LfdNr: '1',
        MieterName: '',
        BezeichWohn: txt(ausFeldern(objekt, ['objektart', 'art', 'typBezeichnung'])),
        Stockwerk: '',
        Groesse: qm(objekt?.wohnflaeche),
        Mietverh: '',
        mtlUmlage: '',
        mtlNettomiete: volleEuro(miete),
        KRVermMoeb: '0',
        KRVermaufZeit: '0',
        KRStellplatz: '0'
      }
    }
  ];
}

/** Mietabtretungen eines Objekts (proAnalyse.mietAbtretungen, Zuordnung über immoId). */
function abtretungenZuObjekt(daten, objekt) {
  const liste = liesPfad(daten, 'proAnalyse.mietAbtretungen');

  return Array.isArray(liste) && objekt?.id
    ? liste.filter((a) => a?.immoId && a.immoId === objekt.id)
    : [];
}

/** Erläuterungssatz zu einer belegten Mietabtretung (Seite 2 des Vordrucks). */
function abtretungText(a) {
  const teile = [
    txt(a?.glaeubigerName) || 'Gläubiger nicht erfasst',
    a?.typ === 'offen' ? 'offene Abtretung' : a?.typ === 'still' ? 'stille Abtretung' : '',
    a?.einheitNr ? `Einheit ${txt(a.einheitNr)}` : '',
    volleEuro(a?.monatsbetrag) ? `${volleEuro(a.monatsbetrag)} EUR mtl.` : '',
    datumDe(a?.bestelltAm) ? `bestellt am ${datumDe(a.bestelltAm)}` : ''
  ].filter(Boolean);

  return `Mietabtretung: ${teile.join(', ')}`;
}

/**
 * Ein Mietenverzeichnis je vermietetem Bestandsobjekt.
 *
 * @param {object} daten applicantData inkl. proAnalyse
 * @returns {{objekte: object[], luecken: string[], anzahl: object}}
 */
export function mietenverzeichnisse(daten) {
  const luecken = [];
  const objekte = bestandsImmobilien(daten).filter(
    (o) => Number(o.mieteinnahmen) > 0 || (Array.isArray(o.einheiten) && o.einheiten.length)
  );
  if (!objekte.length) luecken.push('Keine vermietete Bestandsimmobilie erfasst');

  const saetze = objekte.map((objekt) => {
    const anschrift = objektAnschrift(objekt);
    const titel = anschrift || 'Objekt';
    if (!anschrift) luecken.push('Objektanschrift fehlt');

    const zeilen = mieterZeilen(objekt);
    if (zeilen.some((z) => z.quelle === 'objekt')) {
      luecken.push(`${titel}: Mieter je Wohnung nicht erfasst — nur Gesamtmiete übernommen`);
    }
    if (zeilen.some((z) => !z.leer && !z.zeile.MieterName && z.quelle === 'einheit')) {
      luecken.push(`${titel}: Mietername fehlt bei mindestens einer Einheit`);
    }

    const summe = zeilen.reduce((s, z) => s + z.miete, 0);
    const gewerblich = zeilen.filter((z) => z.gewerblich).reduce((s, z) => s + z.miete, 0);
    const eigentuemer = objektEigentuemer(daten, objekt);
    const objektart = txt(ausFeldern(objekt, ['objektart', 'art', 'typBezeichnung']));

    // Schlussfrage 1: nur ein BELEGTES „Ja" wird angekreuzt.
    const abtretungen = abtretungenZuObjekt(daten, objekt);
    if (!abtretungen.length) {
      luecken.push(`${titel}: Mietabtretung/-verpfändung — vom Eigentümer anzukreuzen`);
    }
    luecken.push(`${titel}: Baukostenzuschüsse/Mietvorauszahlungen — vom Eigentümer anzukreuzen`);

    return {
      titel,
      werte: {
        OBJEKT: [anschrift, objektart && `(${objektart})`].filter(Boolean).join(' '),
        KIZEILE21: eigentuemer,
        UNTERSCHRIFTKLAR1: eigentuemer,
        SummemtlNettomiete: volleEuro(summe),
        davonGewerblMieten: volleEuro(gewerblich),
        MIETEN: abtretungen.length ? KREUZ_SICHTBAR.ja : '',
        NameKind2: abtretungen.map(abtretungText).join('\n')
      },
      mieter: zeilen.map((z) => z.zeile),
      summe
    };
  });

  return {
    objekte: saetze,
    luecken: [...new Set(luecken)],
    anzahl: {
      objekte: saetze.length,
      mieter: saetze.reduce((s, o) => s + o.mieter.length, 0)
    }
  };
}
