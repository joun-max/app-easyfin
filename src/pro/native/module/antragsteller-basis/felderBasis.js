// ─────────────────────────────────────────────────────────────────────────────
// Feldkataloge der Pro-Antragstellerspalte (Ergänzung zu ../../antragstellerFelder.js).
// Original: easybaufi-workflow.html — atColHtml() Z. 3081–3503.
// Alles, was die native Feldliste NICHT kennt, liegt hier: Titel Prof./Dr.,
// Familienstand „Getrennt lebend", In-Deutschland-seit, Voranschrift-Felder,
// Firmenfelder, Selbstständigen-Angaben.
//
// PFAD-REGEL: was in der EP2-Struktur belegt ist, bleibt auf dem EP2-Pfad;
// alles Übrige liegt unter proAnalyse.antragsteller.at<n>.* (Pro-Zusatzdaten).
// ─────────────────────────────────────────────────────────────────────────────

// Anrede/Familienstand: seit 31.07.2026 EIN Vokabular mit Klassik
// (personKataloge.js, Kanon = EP2-deutsch: HERR/LEDIG/GETRENNT_LEBEND …).
// Vorher schrieb Pro 'MALE'/'SINGLE'/'SEPARATED' auf dieselben Pfade, auf
// denen Klassik 'HERR'/'LEDIG'/'GETRENNT_LEBEND' erwartet — die Werte waren
// gegenseitig unsichtbar. Alt-Werte bleiben über die Kanon-Normalisierer
// lesbar (AntragstellerSpalte liest über anredeKanon/familienstandKanon).
import { ANREDE_OPTIONEN, FAMILIENSTAND_OPTIONEN } from '@/utils/personKataloge';

export const FAMILIENSTAND_PRO = FAMILIENSTAND_OPTIONEN;

export const ANREDE_PRO = ANREDE_OPTIONEN;

export const ARBEITSERLAUBNIS_OPTIONEN = [
  { wert: 'keine', label: 'keine' },
  { wert: 'vorhanden', label: 'vorhanden' }
];

export const PEP_OPTIONEN_PRO = [
  { wert: 'KEIN_BEZUG', label: 'Kein Bezug zu PEP' },
  { wert: 'ANTRAGSTELLER_IST_PEP', label: 'Antragsteller ist PEP' },
  { wert: 'NAHESTEHENDE_PERSON_IST_PEP', label: 'Nahestehende Person ist PEP' }
];

export const PEP_INFO =
  'Politisch exponierte Person (§ 1 Abs. 12 GwG) — Pflichtangabe für KYC/AML. ' +
  'Auch nahestehende Personen (Familie, bekanntermaßen nahestehende Personen) sind anzugeben.';

// Adressfelder einer (Vor-)Anschrift — Basis für PositionsListe.
export const ANSCHRIFT_FELDER = [
  {
    pfad: 'strasse',
    eFinFad: 'street',
    label: 'Straße',
    typ: 'text',
    spalten: { xs: 12, sm: 6, md: 4 }
  },
  {
    pfad: 'hausnummer',
    eFinFad: 'houseNo',
    label: 'Nr.',
    typ: 'text',
    spalten: { xs: 6, sm: 3, md: 2 }
  },
  { pfad: 'plz', eFinFad: 'plz', label: 'PLZ', typ: 'text', spalten: { xs: 6, sm: 3, md: 2 } },
  { pfad: 'ort', eFinFad: 'ort', label: 'Ort', typ: 'text', spalten: { xs: 12, sm: 6, md: 4 } },
  {
    pfad: 'von',
    eFinFad: 'periodOf',
    label: 'Zeitraum von',
    typ: 'datum',
    spalten: { xs: 12, sm: 6, md: 6 }
  },
  {
    pfad: 'bis',
    eFinFad: 'periodUntil',
    label: 'Zeitraum bis',
    typ: 'datum',
    spalten: { xs: 12, sm: 6, md: 6 }
  }
];

// Pflicht-Voranschrift (< 24 Monate wohnhaft) — ohne Zeitraum-von/bis, weil sie
// im Original direkt als „vorherige Anschrift" erfasst wird.
export const VORANSCHRIFT_FELDER = ANSCHRIFT_FELDER.slice(0, 4);

// Firmenfelder des Firmenblocks (Z. 3291–3295).
export function firmenFelder(basis) {
  const p = (rest) => `${basis}.firma.${rest}`;

  return [
    { pfad: p('name'), label: 'Firmenname', typ: 'text', spalten: { xs: 12 } },
    { pfad: p('rechtsform'), label: 'Rechtsform', typ: 'text', spalten: { xs: 12, sm: 6 } },
    {
      pfad: p('handelsregister'),
      label: 'Handelsregister',
      typ: 'text',
      spalten: { xs: 12, sm: 6 }
    },
    {
      pfad: p('ustId'),
      label: 'USt-IdNr.',
      typ: 'text',
      spalten: { xs: 12, sm: 6 },
      // Auftrag Martin 11.08.2026 („bitte automatisch hinterlegen") — mit der
      // ausdrücklichen Gegenregel: NICHTS RATEN. Die USt-IdNr. ist ein
      // Steuermerkmal und steht in KEINER unserer Quellen: weder im
      // S3-Artefakt (schlankerSatz() kennt acht Felder, keines davon steuerlich)
      // noch im Modell EasyRegisterFirma noch in der normalisierten
      // openregister-Antwort. Sie ist auch nicht aus HR-Nummer, Rechtsform oder
      // Sitz ableitbar. Der Tipp sagt das dem Vermittler, statt ihn auf eine
      // automatische Befüllung warten zu lassen, die nie kommt.
      tipp:
        'Der Firmen-Check befüllt dieses Feld nicht: das Handelsregister führt keine ' +
        'Steuermerkmale. Bitte manuell aus Rechnung, Steuerbescheid oder ' +
        'Bestätigungsverfahren des BZSt erfassen.'
    },
    {
      pfad: p('vertreterName'),
      label: 'Gesetzl. Vertreter / GF',
      typ: 'text',
      spalten: { xs: 12, sm: 6 }
    }
  ];
}

// Selbstständigen-Block: Rechtsform steuert die HR-Zeile (atRechtsformChange).
export function selbstaendigFelder(basis) {
  const p = (rest) => `${basis}.selbstaendig.${rest}`;

  return {
    rechtsformPfad: p('rechtsform'),
    seitPfad: p('seit'),
    hrNummerPfad: p('hrNummer'),
    amtsgerichtPfad: p('amtsgericht')
  };
}

// Beteiligten-Felder (Personen hinter der Firma) — Reihenfolge wie die
// Beteiligten-Karte des Originals.
export const BETEILIGTER_VORLAGE = {
  rolle: '',
  vorname: '',
  nachname: '',
  geburtsdatum: '',
  anteil: '',
  wb: false,
  buergschaft: false,
  saOffen: false,
  beschaeftigung: '',
  netto: '',
  vermoegen: '',
  verbindlichkeiten: '',
  atSlot: null,
  haushalt: ''
};

// Nur die Felder anzeigen, deren sichtbarWenn() zutrifft — Ersatz für die
// imperative Sichtbarkeitssteuerung (atArtChange/checkStaatsangehoerig/…).
// FeldKatalog.jsx bleibt dadurch unverändert.
export function sichtbareFelder(felder, daten) {
  return felder.filter((f) => typeof f.sichtbarWenn !== 'function' || f.sichtbarWenn(daten));
}
